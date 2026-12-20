"""Last Light. A miniature in 6/8 for piano and pipe organ.

Optional render from the repo root, separate from the website build.
The first run downloads individual keys. Subsequent runs reuse the cache.
Requires Python 3.12 with numpy, scipy and soundfile, plus ffmpeg on PATH.
    python tools/last_light.py /tmp/last-light
Only the finished MP3 ships to the browser. Individual keys are from the
Versilian Community Sample Library (CC0), https://github.com/sgossner/VCSL.
"""

import subprocess
import sys
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

import numpy as np
import soundfile as sf
from scipy import signal

RATE = 44100
SOURCE = "https://raw.githubusercontent.com/sgossner/VCSL/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/"
STEINWAY = "Chordophones/Zithers/Grand Piano, Steinway B/Sus/JHPiano_Sus_Close_{}_vl2_rr1.wav"
KAWAI = "Chordophones/Zithers/Grand Piano, Kawai/Sustains/GPiano_sus_{}_v{}_rr1_Player.wav"
PIPES = "Aerophones/Edge-blown Aerophones/Pipe Organ/"
STOPS = {"flute": PIPES + "Quiet/NT5_Man3Quiet_{}_rr1.wav",
         "open": PIPES + "Loud/Rode_Man3Open_{}.wav"}
LOWER = "C1 F#1 A1 C2 D2 F#2"
UPPER = "A#3 C4 D4 E4 F#4 G#4 A#4 C5 D5 E5 F#5 G#5"
MANUAL = "C2 D#2 F#2 A2 C3 D#3 F#3 A3 C4 D#4 F#4 A4"

# One duration per bar. Push into the middle eight, leave time for the
# last answer to decay. The soloist can arrive just behind the left hand.
LENGTHS = np.array([
    3.34, 3.20, 3.14, 3.40, 3.18, 3.10, 3.28, 3.68,
    3.00, 2.96, 3.00, 3.08, 2.96, 2.88, 2.88, 3.18,
    2.80, 2.76, 2.72, 2.72, 2.66, 2.62, 2.60, 2.84,
    2.65, 2.62, 2.61, 2.62, 2.68, 2.74, 2.93, 3.40,
    3.12, 3.21, 3.28, 3.56, 3.25, 3.40, 3.60, 4.25,
])
LENGTHS *= 120 / LENGTHS.sum()
BARS = np.r_[0., LENGTHS.cumsum()]
FRAMES = 120 * RATE


def midi(name):
    return 12 * (int(name[-1]) + 1) + "C D EF G A B".index(name[0]) + ("#" in name)


def filter_audio(sound, cutoff, kind="lowpass"):
    sos = signal.butter(2, cutoff, kind, fs=RATE, output="sos")
    return signal.sosfilt(sos, sound, axis=0).astype("f")


@lru_cache(maxsize=64)
def key(cache, stop, pitch):
    piano = stop in (1, 2)
    # The close Steinway recording keeps the top line present even at low
    # volume. Kawai and pipe files label middle C as C3, Steinway uses C4.
    if piano and pitch >= 56:
        keys, offset, template = UPPER, 0, STEINWAY
    elif piano:
        keys, offset, template = LOWER, 12, KAWAI
    else:
        keys = ("A1 " if stop == "flute" else "") + MANUAL
        offset, template = 12, STOPS[stop]
    base = min(keys.split(), key=lambda k: abs(midi(k) + offset - pitch))
    path = template.format(base, stop)
    file = cache / Path(path).name
    if not file.exists():
        print("Fetching", file.name, flush=True)
        with urlopen(SOURCE + quote(path), timeout=45) as response:
            data = response.read()
        if data[:4] != b"RIFF":
            raise ValueError(path)
        file.write_bytes(data)
    audio, rate = sf.read(file, frames=RATE * 7, dtype="float32", always_2d=True)
    ratio = rate / RATE * 2 ** ((pitch - midi(base) - offset) / 12)
    x = signal.resample_poly(audio, 1000, round(1000 * ratio), axis=0)
    x = filter_audio(x, max(34, 190 * 2 ** ((pitch-69)/12)), "highpass")
    if piano:
        # Preserve some of the room, but anchor the hammers to the keyboard.
        # A few of the high notes have almost opposite phases on the two mics.
        primary = np.argmax(x[:RATE//2].std(axis=0))
        center = x[:, primary:primary+1]
        x = .30 * x + .70 * center
        pan = np.clip((pitch - 60) * .009, -.19, .19)
        x *= np.array([1 - pan, 1 + pan])
        x = filter_audio(x, 1750 if stop == 1 else 2900)
        level = x[:int(.34 * RATE)].std()
    else:
        x = filter_audio(x, 3200)
        level = x[RATE:2*RATE].std()
    return x / level


class Ensemble:
    def __init__(self, cache):
        self.cache = cache
        self.piano = np.zeros((FRAMES, 2), dtype="f")
        self.organ = np.zeros_like(self.piano)

    def play(self, bar, beat, note, gain, stop=2, length=None, attack=None):
        # Beat is an eighth note. Lift the dampers at the harmony change.
        unit = LENGTHS[bar] / 6
        start = round((.095 + BARS[bar] + beat * unit) * RATE)
        hold = ((6 - beat) if length is None else length) * unit
        piano = stop in (1, 2)
        pitch = midi(note)
        # Half-pedal through the fast notes so the inside voices stay clear.
        if piano and pitch >= 60 and length is None:
            hold = min(hold, unit * (2.65 if 16 <= bar < 32 else 3.55))
        release = .47 if piano else .79
        attack = attack if attack is not None else (.004 if piano else .55)
        sample = key(self.cache, stop, pitch)
        n = min(len(sample), int((hold + release) * RATE), FRAMES - start)
        t = np.arange(n, dtype="f") / RATE
        env = np.sin(np.minimum(t / attack, 1) * np.pi/2) ** 2
        env *= np.cos(np.clip((t-hold) / release, 0, 1) * np.pi/2) ** 2
        if piano:
            # Let the recorded decay speak, then tuck away the room noise.
            env *= np.exp(-np.maximum(0, t-1.1) * .55)
            gain *= np.interp(pitch, [36, 54, 69, 81], [1.08, 1, .88, .69])
        track = self.piano if piano else self.organ
        track[start:start+n] += sample[:n] * (env * gain)[:, None]


# The upward sixth is the question. Its answer arrives a bar later, back
# where it began. Keep the same breath before the leap on every return.
QUESTION = [(0, "A4", 1), (1.92, "F#5", 1.10), (3.12, "E5", .87), (4.86, "D5", .78)]
MELODY = [
    QUESTION, [(0, "A4", .90), (4.52, "F#4", .44)],
    [(0, "A4", .89), (1.91, "C#5", .75), (3.05, "D5", .93), (4.99, "F#5", .78)],
    [(0, "E5", 1), (3.15, "C#5", .68)],
    QUESTION, [(0, "A4", .90), (3.08, "B4", .74), (4, "A4", .61), (5.03, "F#4", .57)],
    [(0, "G4", .83), (2.05, "B4", .69), (3.18, "F#4", .77), (4.98, "E4", .63)],
    [(0, "D4", .77)],
]
# Harmony laid out from the bass upwards. The second voice is allowed to
# move against the static top of the organ on the last two lines.
VOICINGS = [
    "G2 D3 B3 D4 F#4", "F#2 A3 D4 F#4 A4", "B2 F#3 A3 D4 F#4", "A2 E3 A3 C#4 E4",
    "G2 D3 B3 D4 F#4", "F#2 A3 D4 F#4 A4", "E2 B2 G3 B3 D4", "D2 A2 F#3 A3 E4",
    "G2 D3 B3 D4 F#4", "F#2 A3 D4 F#4 A4", "B2 F#3 A3 D4 F#4", "A2 E3 C#4 E4 A4",
    "G2 D3 B3 D4 F#4", "F#2 A3 D4 F#4 A4", "E2 B2 G3 B3 F#4", "A2 E3 B3 D4 E4",
    "D2 A2 F#3 A3 E4", "D2 B2 G3 B3 D4", "D2 A2 F#3 A3 D4", "D2 A2 E3 A3 C#4",
    "B2 F#3 A3 D4 F#4", "A2 E3 A3 C#4 E4", "G2 D3 G3 B3 D4", "A2 E3 A3 D4 E4",
    "G2 D3 B3 D4 F#4", "F#2 A3 D4 F#4 A4", "B2 F#3 A3 D4 F#4", "A2 E3 A3 C#4 E4",
    "G2 D3 B3 D4 F#4", "G2 D3 A#3 D4 A4", "D2 A2 F#3 A3 E4", "A2 E3 A3 D4 E4",
    "G2 D3 B3 D4 F#4", "F#2 A3 D4 F#4 A4", "E2 B2 G3 B3 F#4", "D2 A2 F#3 A3 E4",
    "G2 D3 B3 D4 F#4", "G2 D3 A#3 D4 A4", "D2 A2 F#3 A3 E4", "D2 A2 F#3 A3 D4",
]


def perform(band):
    play = band.play
    # First statement. Gradually fill in the missing notes of the left hand.
    for b, line in enumerate(MELODY):
        low, fifth, third, upper, _ = VOICINGS[b].split()
        for beat, note, accent in line:
            play(b, beat + .04, note, accent, 1 if accent < .67 else 2)
        play(b, 1.06 if b == 0 else 0, low, .46, 1)
        play(b, 2.94 if b == 0 else 1.12, fifth, .31, 1)
        if b:
            play(b, 2.94 if b < 4 else 2.08, third, .34)
        if b in (4, 5, 6):
            play(b, 0, low, .063, "flute", attack=1.76)
        if b in (2, 4, 7):
            play(b, 3.97, upper, .27, 1)

    # The right hand reaches a little further the second time.
    reprise = MELODY[:3] + [
        [(0, "E5", .94), (3, "C#5", .67), (4.04, "D5", .79), (5, "E5", .83)],
        [(0, "F#5", 1.04), (2, "A5", .94), (3.08, "G5", .84), (4.90, "F#5", .75)],
        [(0, "E5", .98), (1.98, "D5", .84), (3.16, "A4", .71)],
        [(0, "B4", .94), (2, "D5", .78), (3.07, "F#5", .87), (5, "G5", .74)],
        [(0, "E5", 1.06), (3.12, "D5", .77), (4.85, "C#5", .62)],
    ]
    for b, line in enumerate(reprise, 8):
        for beat, note, accent in line:
            play(b, beat + .055, note, 1.07 * accent)
        chord = VOICINGS[b].split()
        for beat, i, level in [(0, 0, .52), (1.01, 1, .33), (2.05, 2, .38),
                               (3.02, 3, .33), (4.08, 2, .27), (4.99, 1, .26)]:
            if b != 15 or beat < 3:
                play(b, beat, chord[i], level, 1 if i == 2 else 2)
        if b >= 9:
            play(b, 0, chord[0], .028 * (b-8), "flute", attack=1.1)
            play(b, .06, chord[2], .019 * (b-8), "flute", attack=1.35)
    play(15, 3.64, "C#4", .35, 1)

    # A D pedal under four changes. The pipes take the tune in long notes.
    bridge = [
        [(0, "F#4", 6)], [(0, "G4", 3), (3, "B4", 3)],
        [(0, "A4", 6)], [(0, "E4", 3), (3, "F#4", 2.98)],
        [(0, "D5", 6)], [(0, "C#5", 3.9), (4, "A4", 2)],
        [(0, "B4", 2), (2, "D5", 2), (4, "G5", 2)],
        [(0, "E5", 3), (3, "C#5", 2.7)],
    ]
    for b, line in enumerate(bridge, 16):
        chord = VOICINGS[b].split()
        growth = (b - 16) / 7
        for beat, note, length in line:
            play(b, beat, note, .18 + .13*growth, "open", length, .26)
            play(b, beat+.04, note, .52 + .23*growth)
        for beat, i in enumerate([0, 1, 2, 4, 3, 2]):
            play(b, beat + (.026 if beat % 2 else 0), chord[i],
                 [.56, .33, .35, .47, .39, .28][beat] * (1 + .37*growth))
        if b >= 20:
            for beat, i in enumerate([2, 3, 4, 3, 2, 1]):
                play(b, beat + .52, chord[i], .20 + .11*growth, 1, 1.6)
        for i, gain in [(0, .24), (2, .14), (3, .11)]:
            play(b, 0, chord[i], gain * (1 + .38*growth), "flute")
        if b > 19:
            play(b, 0, chord[2], .10*growth, "open", attack=1)
            play(b, 0, chord[0][:-1]+"1", .17*growth, "flute", attack=.78)

    # Full registration. The borrowed minor fourth at bar 30 is the hinge.
    high = MELODY[:4] + [
        [(0, "A4", 1), (1.92, "F#5", 1.1), (3.08, "E5", .87), (4.88, "D5", .85)],
        [(0, "A5", 1.06), (2.96, "G5", .88), (5.03, "D5", .74)],
        [(0, "F#5", .97), (2.03, "E5", .82), (3.14, "D5", .94), (5, "A4", .73)],
        [(0, "E5", .95), (3.12, "D5", .75), (4.91, "C#5", .56)],
    ]
    for b, line in enumerate(high, 24):
        chord = VOICINGS[b].split()
        swell = [1., .95, 1.04, 1., 1.10, 1.06, .80, .51][b-24]
        for j, (beat, note, accent) in enumerate(line):
            duration = (line[j+1][0] if j+1 < len(line) else 6) - beat
            play(b, beat+.032, note, 1.29 * accent * swell)
            if accent > .54:
                play(b, beat, note, .28 * accent * swell, "open", duration, .14)
        for i, gain in [(0, .38), (2, .16), (3, .13)]:
            play(b, 0, chord[i], gain*swell, "flute", attack=.38)
        play(b, 0, chord[0][:-1]+"1", .25*swell, "flute", attack=.48)
        for i in [1, 2, 3]:
            play(b, 0, chord[i], .137*swell, "open", attack=.47)
        for j, i in enumerate([0, 1, 2, 3, 4, 3, 1, 2, 3, 4, 3, 2]):
            if (b == 31 and j > 4) or (b >= 29 and j % 2):
                continue
            play(b, .5*j + (.028 if j % 2 else 0), chord[i],
                 (.73 if j == 0 else .32 if j % 2 else .47) * swell, 2 if j%2 == 0 else 1, 3.4)

    # Leave the pipes behind. The last echo falls a whole octave closer.
    coda = MELODY[:2] + [
        [(0, "B4", .88), (2.02, "D5", .67), (3.07, "F#4", .74), (4.96, "E4", .61)],
        [(0, "D4", .82)],
        [(0, "A3", .74), (2.05, "F#4", .81), (3.23, "E4", .62), (4.99, "D4", .54)],
        [(0, "A3", .67), (3.12, "A#3", .51)],
        [(0, "A3", .56), (2.09, "E4", .44), (3.27, "D4", .54)],
    ]
    for b, line in enumerate(coda, 32):
        for beat, note, accent in line:
            play(b, beat+.06, note, accent*.92, 1 if b > 34 or accent < .66 else 2,
                 length=2.6 if b == 37 and beat == 0 else None)
        chord = VOICINGS[b].split()
        play(b, 0, chord[0], .42 if b < 36 else .32, 1)
        play(b, 1.09, chord[1], .28 if b < 36 else .20, 1)
        if b < 36 or b == 38:
            play(b, 2.93, chord[2], .26, 1)
    play(39, .04, "D5", .30, 1)


def hall(track, seconds, seed):
    # A stereo diffuse tail, with a longer decay in the low midrange.
    rng = np.random.default_rng(seed)
    t = np.arange(int(seconds * RATE), dtype="f") / RATE
    result = np.zeros_like(track)
    for side in range(2):
        noise = rng.standard_normal(len(t), dtype="f")
        ir = filter_audio(noise, 1800) * np.exp(-6.9*t/seconds)
        ir += .24 * filter_audio(noise, 5500) * np.exp(-13*t/seconds)
        ir *= np.clip((t-.033)*22, 0, 1)
        ir = filter_audio(ir, 165, "highpass")
        ir *= .215 / np.linalg.norm(ir)
        for delay, strength in [(.024, .18), (.047, .13), (.071, .11)]:
            ir[round((delay + side*.005) * RATE)] += strength
        mono = track[:, side] * .72 + track[:, 1-side] * .28
        wet = signal.oaconvolve(mono, ir)
        result[:, side] = wet[:FRAMES]
        result[:len(ir)-1, side] += wet[FRAMES:]
    return result


def render(cache):
    cache.mkdir(parents=True, exist_ok=True)
    band = Ensemble(cache)
    perform(band)
    band.organ *= 1.27
    mix = band.piano + band.organ
    mix += .85 * hall(band.piano, 4.7, 74)
    mix += 1.12 * hall(band.organ, 6.2, 86)
    mix = filter_audio(mix, 33, "highpass")
    # A soft knee for hammer attacks. Leave headroom for the MP3 encoder.
    audio = .82 * np.tanh(mix * .105)
    master = cache.parent / "last-light.wav"
    sf.write(master, audio, RATE, subtype="PCM_24")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(master),
                    "-c:a", "libmp3lame", "-q:a", "2", "-write_xing", "1",
                    "-metadata", "title=Last Light", "-metadata", "album=Observatory",
                    "public/audio/last-light.mp3"], check=True)


if __name__ == "__main__":
    render(Path(sys.argv[1]).resolve() / "samples")
