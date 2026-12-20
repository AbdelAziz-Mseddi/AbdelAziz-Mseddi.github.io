/*
 * Afterglow  |  Observatory
 * An original circular score for felt keys, glass, bowed chords and bass.
 * No samples, sound fonts, input files or network. All times are in beats
 * within a bar of 4/4 unless explicitly in seconds. One turn is 120 seconds.
 *
 * Render from the project root with g++ and FFmpeg (libmp3lame).
 * First export TMPDIR pointing to a writable scratch directory.
 *
 *   : "${TMPDIR:?Set TMPDIR to a scratch directory}"
 *   g++ -std=c++17 -O3 -ffp-contract=off tools/score.cpp -o "$TMPDIR/score"
 *   "$TMPDIR/score" | ffmpeg -v error -f f32le -ar 48000 -ac 2 -i pipe:0 \
 *     -c:a libmp3lame -q:a 2 -write_xing 1 -metadata title=Afterglow \
 *     -y public/audio/afterglow.mp3
 *   ffmpeg -hide_banner -i public/audio/afterglow.mp3 -af ebur128=peak=true -f null -
 *
 * The MP3 needs a seekable file so the encoder can record delay and padding.
 */
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstdint>
#include <cstdlib>
#include <initializer_list>
#include <iterator>
#include <vector>

namespace {
constexpr int rate = 48000, seconds = 120, frames = seconds * rate;
constexpr double beat = 60.0 / 64, tau = 6.283185307179586;
constexpr double master = 0.130;
int samples(double t) { return int(std::lround(t * rate)); }
int wrap(int n) { return (n + frames) % frames; }

struct Stereo {
    float l = 0, r = 0;
    Stereo operator+(Stereo b) const { return {l + b.l, r + b.r}; }
    Stereo operator*(float g) const { return {l * g, r * g}; }
};
using Track = std::vector<Stereo>;
Stereo pan(double p) { return {float(std::sqrt(1 - p)), float(std::sqrt(1 + p))}; }

double randomSigned() {
    static uint32_t state = 0xa57e2026;
    state ^= state << 13;
    state ^= state >> 17;
    state ^= state << 5;
    return state / 2147483648.0 - 1;
}

double ramp(double x) {
    x = std::clamp(x, 0., 1.);
    return x * x * (3 - 2 * x);
}

double hz(int pitch) { return 440 * std::exp2((pitch - 69) / 12.); }

// A little give at the ends of phrases. The timing map itself loops.
double timeAt(double b) {
    return b * beat + .078 * std::sin(tau * b / 16) + .055 * std::sin(tau * b / 32)
                    - .026 * std::sin(tau * b / 4);
}

// Pitches in concert D flat. A natural is the borrowed minor third of Gbm.
enum Note {
    F1=29, Gb1, Ab1=32, Bb1=34, C2=36, Db2, Eb2=39, F2=41, Gb2, Ab2=44, Bb2=46,
    C3=48, Db3, Eb3=51, F3=53, Gb3, Ab3=56, A3, Bb3,
    C4=60, Db4, Eb4=63, F4=65, Gb4, Ab4=68, Bb4=70,
    C5=72, Db5, Eb5=75, F5=77, Gb5, Ab5=80, Bb5=82, C6=84, Db6
};

struct Bar {
    int bass;
    int voices[4];       // Individually voiced, low to high
    double swell;
};

constexpr Bar harmony[] = {
    // I. The rising fourth, held over a descending bass.
    {Gb1, {Db3,Gb3,Bb3,F4},  .87}, {F1,  {Db3,Ab3,Db4,Eb4}, .78},
    {Bb1, {F3,Ab3,Db4,C5},   .86}, {C2,  {Eb3,Ab3,Bb3,Eb4}, .73},
    {Gb1, {Db3,Bb3,Db4,Ab4}, .92}, {Ab1, {F3,Ab3,Db4,Eb4},  .78},
    {Eb2, {Gb3,Bb3,Db4,F4},  .87}, {Ab1, {Eb3,Bb3,Db4,Ab4}, .91},

    // II. Shift the question to B flat minor. Lower one note in bar 16.
    {Bb1, {F3,Ab3,Db4,C5},   .98}, {Gb1, {Db3,Gb3,Bb3,F4},  .91},
    {F1,  {Db3,Ab3,C4,Eb4},  .91}, {Ab1, {Eb3,Ab3,Bb3,C5},  .93},
    {Eb2, {Gb3,Bb3,Db4,Ab4},1.06}, {Db2, {F3,Ab3,Bb3,F4},   .90},
    {Gb1, {Db3,Bb3,Eb4,Ab4}, .89}, {Gb1, {Db3,A3,Eb4,Ab4},  .76},

    // III. Thin the piano out. First a held fifth, then a staircase.
    {Ab1, {Db3,Ab3,C4,F4},   .66}, {Db2, {F3,Ab3,C4,Eb4},   .62},
    {Gb1, {Db3,Gb3,Bb3,F4},  .74}, {Gb1, {Eb3,Gb3,Bb3,Db4}, .78},
    {Eb2, {Gb3,Bb3,Db4,F4},  .80}, {F2,  {Ab3,Db4,Eb4,Ab4}, .87},
    {Gb1, {Db3,Bb3,F4,Db5},  .98}, {Ab1, {Eb3,Bb3,Eb4,C5}, 1.03},

    // IV. Return above a different bass, climbing through the tonic.
    {Bb1, {F3,Ab3,Db4,F4},  1.08}, {C2,  {Eb3,Ab3,Bb3,Eb4},1.02},
    {Db2, {F3,Ab3,C4,F4},   1.10}, {F2,  {Ab3,Db4,Eb4,C5},  .95},
    {Gb1, {Db3,Bb3,Db4,F4},  .99}, {F1,  {C3,Ab3,C4,Eb4},   .86},
    {Eb2, {Gb3,Bb3,Db4,F4},  .81}, {Ab1, {Eb3,Gb3,Bb3,Db4}, .81}
};
static_assert(std::size(harmony) * 4 * beat == seconds);

struct Key {
    double at;
    int pitch;
    int touch;
    double held = 2.7;
};

// Right hand. The little rest after the third note of the figure is
// important. Its echo answers before the player comes back in.
constexpr Key melody[32][7] = {
    {{.04,Ab4,75},{.78,Db5,83,.61},{1.52,C5,67},{2.99,Ab4,61}},
    {{.43,Bb4,71},{1.98,F4,66},{2.78,Eb4,53}},
    {{.07,F4,72},{1.48,Ab4,63},{2.25,C5,70},{3.56,Eb5,53}},
    {{.07,Bb4,71},{1.04,Ab4,61},{2.51,Eb4,55},{3.42,C4,43}},
    {{.06,Ab4,78},{.77,Db5,84,.65},{1.53,C5,69},{2.75,Ab4,66},{3.53,Bb4,53}},
    {{.51,F4,68},{1.49,Eb4,59},{2.26,Db4,63}},
    {{.04,Bb3,57},{.80,F4,67},{1.56,Gb4,65},{2.98,Ab4,70}},
    {{.05,Db5,75,1.25},{1.55,C5,66},{2.52,Ab4,57}},

    {{.02,F4,75},{.76,Bb4,80},{1.52,Ab4,69},{2.95,F4,66},{3.50,Db4,50}},
    {{.46,Bb3,61},{1.52,Db4,62},{2.27,F4,72},{3.50,Ab4,64}},
    {{.04,Db5,78},{1.48,Ab4,64},{2.28,F4,68},{3.53,Eb4,53}},
    {{.50,Bb4,75},{1.26,C5,64},{2.52,Eb5,73},{3.49,C5,56}},
    {{.04,F5,82},{.80,Eb5,69},{2.48,Bb4,65}},
    {{.01,Db5,73,.64},{.77,C5,65},{1.55,Ab4,63},{3.03,F4,54}},
    {{.51,Ab4,69},{1.99,F4,64,1.6},{2.76,Db4,52}},
    {{.03,Eb4,62},{1.52,Db4,50},{2.54,A3,46,1.2}},

    {{.07,Db4,58},{1.51,Ab3,52},{2.31,F3,47}},
    {{1.03,Eb4,55},{1.76,F4,49}},
    {{.51,Ab4,65},{1.99,Db5,68}},
    {{.04,C5,60},{1.55,Bb4,58},{3.49,Ab4,48}},
    {{.06,Gb4,64,1.21},{1.48,F4,58},{2.21,Db4,54},{3.47,Eb4,52}},
    {{.03,F4,65},{.80,Ab4,64},{1.49,Bb4,70},{3.03,Ab4,53}},
    {{.05,Db5,77},{1.52,Bb4,66},{2.26,Ab4,60},{3.01,F4,58}},
    {{.06,Eb4,62},{1.53,Ab4,68},{2.29,Bb4,71},{3.01,C5,65},{3.56,Eb5,61}},

    {{.02,Ab4,78},{.77,Db5,87,.64},{1.51,C5,75},{2.95,Ab4,67}},
    {{.44,Bb4,74},{1.50,C5,69},{2.24,Eb5,73},{3.50,F5,61}},
    {{.05,Ab5,79},{.76,F5,72},{1.56,Eb5,68},{3.04,Db5,67}},
    {{.48,C5,70},{1.49,Ab4,62},{2.27,F4,58},{3.52,Eb4,51}},
    {{.03,Ab4,76},{.80,Db5,82,.62},{1.54,C5,65},{3.03,Ab4,61}},
    {{.49,Bb4,66},{1.53,Ab4,58},{2.30,F4,60}},
    {{.08,Gb4,64,.61},{.82,F4,57},{1.60,Db4,56},{3.05,Bb3,48}},
    {{.47,Eb4,60},{1.56,Db4,57},{2.75,Ab3,46}}
};

// Left hand. The inner notes start to roll after the still middle eight.
constexpr Key accompaniment[32][6] = {
    {{0,Gb2,54},{.49,Db3,43},{1.97,Bb3,44},{2.48,F4,34}},
    {{.03,F3,51},{.76,Ab3,39},{1.49,Db4,38}},
    {{0,Bb2,52},{.51,F3,45},{1.03,Db4,42},{2.96,Ab3,34}},
    {{.02,C3,49},{.74,Ab3,41},{1.98,Eb4,33}},
    {{0,Gb2,54},{.51,Db3,44},{1.97,Bb3,43},{2.49,F4,34}},
    {{0,Ab2,50},{.72,Eb3,40},{1.03,Ab3,41},{3.03,F3,35}},
    {{0,Eb3,51},{1.04,Db4,41},{2.52,Bb3,39}},
    {{0,Ab2,55},{.50,Eb3,45},{1.05,Bb3,43},{3.48,Eb4,35}},

    {{0,Bb2,56},{.47,F3,44},{1.02,Db4,42},{2.47,C4,38}},
    {{.01,Gb2,55},{.52,Db3,46},{1.02,Gb3,40},{2.96,Bb3,42}},
    {{0,F3,53},{.47,Ab3,39},{1.03,Eb4,42},{2.94,C4,37}},
    {{0,Ab2,55},{.46,Eb3,45},{1.03,Ab3,42},{2.01,Eb4,44},{3.05,Bb3,38}},
    {{0,Eb3,54},{.48,Bb3,47},{1.02,Db4,46},{1.52,Gb4,40},{3.48,F4,38}},
    {{0,Db3,53},{.51,Ab3,45},{1.04,F4,40},{2.55,Bb3,37}},
    {{0,Gb2,49},{.47,Db3,41},{1.05,Bb3,42,1.9}},
    {{.57,Db3,39},{1.01,Gb3,33,1.1}},

    {{0,Ab2,44},{.75,Eb3,34}},
    {{.01,Db3,42},{2.48,Ab3,35}},
    {{0,Gb2,45},{.98,Db3,40},{2.98,Bb3,36}},
    {{.51,Eb3,38},{1.01,Gb3,37},{2.54,Db4,34}},
    {{.01,Eb3,50},{.49,Bb3,41},{1.03,Db4,38},{2.50,Gb3,39},{3.02,Bb3,38}},
    {{0,F3,50},{.48,Ab3,42},{1.02,Db4,44},{2.03,Eb4,38},{2.51,Ab3,40}},
    {{0,Gb2,57},{.49,Db3,46},{1.02,Bb3,45},{1.98,Db4,42},{2.51,Bb3,41},{3.50,Db4,43}},
    {{0,Ab2,57},{.47,Eb3,46},{1.03,Bb3,44},{1.99,Eb4,43},{2.52,Ab3,41},{3.47,Eb4,44}},

    {{0,Bb2,58},{.47,F3,47},{.98,Db4,45},{2.01,F4,44},{2.48,Ab3,42},{3.51,Db4,40}},
    {{0,C3,54},{.49,Ab3,44},{1.03,Eb4,42},{1.98,Bb3,41},{2.49,Eb4,40},{3.05,Ab4,39}},
    {{0,Db3,58},{.49,Ab3,47},{1.01,F4,46},{2.03,Eb4,44},{2.51,Ab3,40},{3.47,F4,38}},
    {{0,F3,53},{.50,Ab3,44},{1.02,Db4,40},{2.01,Ab3,39},{3.00,Db4,39}},
    {{0,Gb2,54},{.51,Db3,43},{1.98,Bb3,44},{2.48,F4,36}},
    {{.01,F3,48},{.80,C4,39},{1.99,Ab3,37}},
    {{.01,Eb3,47},{.47,Bb3,40},{1.06,Db4,38},{2.53,Gb3,33}},
    {{0,Ab2,48},{.77,Eb3,38},{1.99,Bb3,34}}
};

// Only a few high reflections of the tune. At 64 beats they take the lead.
constexpr Key glass[] = {
    {5.52,Ab5,42}, {6.27,F5,36}, {13.51,Eb5,39}, {15.02,Bb4,32},
    {21.53,Ab5,41}, {22.29,Db6,34}, {23.04,C6,29}, {29.49,Eb5,38},
    {38.52,F5,39}, {39.24,Ab5,35}, {42.98,Eb5,43},
    {50.76,Gb5,39}, {52.77,F5,36}, {58.47,Db5,34},
    {64.49,Ab5,53}, {65.26,Db6,51}, {66.02,C6,41}, {67.50,Ab5,37},
    {69.99,Eb5,39}, {71.53,F5,39}, {75.53,Ab5,33}, {78.24,Eb5,40},
    {84.74,Db5,38}, {85.52,F5,43}, {87.02,Ab5,34}, {91.49,Db6,31},
    {98.51,F5,42}, {99.51,Db5,33}, {102.78,Ab5,35},
    {106.27,Db6,33}, {109.51,Ab5,38}, {110.25,F5,34},
    {117.49,C5,36}, {119.48,Ab4,32}, {123.03,F5,34}, {125.48,Eb5,34}
};

// Accumulate one decaying normal mode by rotating a complex phasor.
// The phase and envelope stay in double precision even for the long tails.
void mode(Track& note, double f, double gain, double decay, double phase, double p) {
    double step = tau * f / rate, loss = std::exp(-1 / (decay * rate));
    double c = loss * std::cos(step), s = loss * std::sin(step);
    double x = gain * std::cos(phase), y = gain * std::sin(phase);
    Stereo place = pan(p);
    int end = std::min(int(note.size()), samples(10 * decay));
    for (int i = 0; i < end; ++i) {
        note[i] = note[i] + place * float(y);
        double next = x * c - y * s;
        y = y * c + x * s;
        x = next;
    }
}

void play(Track& track, double b, Key key, bool bell = false) {
    double v = key.touch / 75., f = hz(key.pitch);
    double p = bell ? .69 * randomSigned() : (key.pitch - 63) * .013 + .05 * randomSigned();
    double hold = bell ? 5 : key.held * beat;
    double release = bell ? 1.4 : .56 + 130 / f;
    int start = samples(timeAt(b) + .012 * randomSigned());
    Track note(samples(hold + release));

    if (bell) {
        // A soft mallet: a tuned flexural mode and its octave, with two
        // short non-harmonic modes which vanish before the echo comes back.
        mode(note, f, .64, 1.12, 0, p);
        mode(note, f * 1.0017, .38, 1.52, .46, p * .55);
        mode(note, f * 2.003, .26, .57, .17, p);
        mode(note, f * 2.717, .079, .30, -.42, -p);
        mode(note, f * 4.17, .041, .17, .56, p);
    } else {
        // Stiff piano strings. Neighbouring unisons speak at slightly
        // different rates. Strike position leaves a notch near partial 8.
        double stiffness = .00009 + .00019 * std::pow(f / 460, 1.7);
        double strike = .123 + .005 * std::sin(7.1 * key.pitch);
        double tone = 1200 + 1410 * v;
        for (int n = 1; n <= 18; ++n) {
            double freq = f * n * std::sqrt(1 + stiffness * (n*n - 1));
            if (freq > 8900) break;
            double excitation = std::sin(tau * .5 * n * strike);
            double level = excitation * 2.66 / std::pow(n, 1.28);
            level *= std::exp(-.084 * (n-1) - (freq-f) / tone);
            level *= 1 + .13 * std::sin(freq * .057) + .077 * randomSigned();
            if (n == 1) level *= .61 + .39 * ramp((f - 76) / 158);
            double decay = 1.38 / (.72 + .0016 * f + .12 * (n-1) + .00031 * (freq-f));
            double phase = .46 * randomSigned() + n * .23;
            double spread = .00088 + .00022 * std::sin(key.pitch * 4.);
            // A brighter, rapidly damped component at the bridge gives
            // definition to the strike without hardening the sustain.
            double flash = ramp((freq - 930) / 1250) * std::exp(-freq / 3890);
            mode(note, freq, .153 * v * flash * excitation, .061, phase + .8, p);
            mode(note, freq, level * .53, decay * .68, phase, p);
            mode(note, freq * (1 + spread), level * .27, decay * 1.33, phase + .18, p - .24);
            mode(note, freq * (1 - spread * .78), level * .22, decay, phase - .24, p + .28);
        }
        // A short wooden knock and the filtered contact of felt on wire.
        // These stop with the attack. There is no continuous noise layer.
        mode(note, 102 + f * .08, .12, .041, .26, p);
        mode(note, 243 + f * .16, .072, .024, -.78, p);
        mode(note, 486 + f * .24, .061, .013, 1.16, -p);
        double lp = 0, body = 0, air = 0;
        Stereo position = pan(p);
        for (int i = 0; i < samples(.16); ++i) {
            double t = double(i) / rate;
            air += .41 * (randomSigned() - air);
            lp += .24 * (air - lp);
            body += .071 * (lp - body);
            auto felt = .46 * (lp - body) + .54 * body + .12 * (air - lp);
            note[i] = note[i] + position * float(felt * std::exp(-t / .022));
        }
    }

    double gain = std::pow(v, 1.55) * (bell ? .62 : 1.);
    double attack = bell ? .017 : .012 - .006 * v;
    for (int i = 0; i < int(note.size()); ++i) {
        double t = double(i) / rate;
        double env = ramp(t / attack) * ramp(1 - (t - hold) / release);
        if (!bell) env *= .82 + .18 * std::exp(-t / .103);
        auto& out = track[wrap(start + i)];
        out = out + note[i] * float(gain * env);
    }
}

// Interpolate two timbres on the same oscillator, so the upper partials
// can open and recede inside a sustained note without retriggering it.
struct Wave {
    static constexpr int size = 8192;
    std::array<double,size+1> value{};
    Wave(std::initializer_list<double> amplitudes) {
        int h = 0;
        for (double a : amplitudes) {
            ++h;
            for (int i = 0; i <= size; ++i)
                value[i] += a * std::sin(tau * h * i / size);
        }
    }
    double operator()(double cycles) const {
        double u = (cycles - std::floor(cycles)) * size;
        int i = std::min(int(u), size - 1);
        return value[i] + (u - i) * (value[i+1] - value[i]);
    }
};

const Wave sine{1};
const Wave soft{1, .37, .18, -.103, -.063, .041, .018};
const Wave sheen{0, .09, .19, -.16, -.094, .15, .127, .061, -.086, -.048,
                 .045, .039, .028, -.016, -.011, .009, .006, .003};
const Wave low{1, .48, .23, .057, -.029, -.017, -.008};

void bow(Track& bus, int pitch, double from, double to, double gain,
         double place, bool solo = false) {
    double f = hz(pitch);
    for (int j = -2; j <= 2; ++j) {
        double detune = j * (solo ? .00119 : .00248) + .0006 * randomSigned();
        double volume = gain * (.43 + .047 * randomSigned());
        Stereo position = pan(place + j * (solo ? .17 : .364) + .052 * randomSigned());
        double phase = randomSigned(), motion = randomSigned(), vibrato = randomSigned();
        double drift = .18 + .084 * randomSigned(), speed = 4.34 + .48 * randomSigned();
        double rise = (solo ? 1.57 : 2.39) + .37 * randomSigned();
        double fall = (solo ? 1.82 : 2.36) + .37 * randomSigned();
        int start = samples(from + .16 * randomSigned()), end = samples(to + .19 * randomSigned());
        for (int i = start; i < end; ++i) {
            double t = double(i - start) / rate;
            double env = ramp(t / rise) * ramp((end - i) / (fall * rate));
            double sway = sine(motion + t * drift);
            double bowing = sine(vibrato + t * speed);
            double bend = .00146 * sway + (.00065 + .00125 * solo) * bowing * env;
            phase += f / rate * (1 + detune + bend);
            double colour = (.43 + .28 * sway + .25 * env) * std::min(1., 305 / f);
            double tone = soft(phase) + colour * sheen(phase);
            auto& out = bus[wrap(i)];
            out = out + position * float(volume * tone * env * (.90 + .10 * sway));
        }
    }
}

void foundation(Track& bus, int pitch, double from, double to, double gain) {
    int start = samples(from - .36), end = samples(to + .54);
    double phase = randomSigned(), f = hz(pitch);
    for (int i = start; i < end; ++i) {
        double t = double(i - start) / rate;
        double env = ramp(t / 1.12) * ramp((end - i) / (rate * 1.13));
        phase += f / rate * (1 + .00092 * sine(.27 * t));
        float x = float(gain * env * (.93 + .07 * sine(.25 * t)) * low(phase));
        auto& out = bus[wrap(i)];
        out = out + Stereo{x, x};
    }
}

void perform(Track& keys, Track& stars, Track& strings) {
    for (int i = 0; i < 32; ++i) {
        double b = 4 * i;
        for (auto k : melody[i]) if (k.pitch) play(keys, b + k.at, k);
        for (auto k : accompaniment[i]) {
            if (!k.pitch) continue;
            // Half pedal up at the harmony change.
            k.held = std::min(k.held, 3.94 - k.at);
            play(keys, b + k.at, k);
        }
        const auto& bar = harmony[i];
        // Tie common tones across the bar line in each bowed part.
        for (int part = 0; part < 4; ++part) {
            int pitch = bar.voices[part];
            if (i && harmony[i-1].voices[part] == pitch) continue;
            int end = i + 1;
            while (end < 32 && harmony[end].voices[part] == pitch) ++end;
            constexpr double seat[] = {-.12, .16, -.21, .19};
            constexpr double level[] = {.224, .214, .190, .139};
            bow(strings, pitch, timeAt(b) - 1.13, timeAt(4 * end) + 1.33,
                bar.swell * level[part], seat[part]);
        }
        if (!i || harmony[i-1].bass != bar.bass) {
            int end = i + 1;
            while (end < 32 && harmony[end].bass == bar.bass) ++end;
            foundation(strings, bar.bass, timeAt(b), timeAt(4 * end), .41 * bar.swell);
        }
    }
    for (auto k : glass) play(stars, k.at, k, true);

    // Longer bows spanning the changes, like a reply from the far side.
    constexpr Key line[] = {
        {7,Ab4,12,6}, {12,Eb4,15,4}, {16,F4,13,5}, {21,Eb4,12,5},
        {29,Eb5,10,4}, {32,Db5,14,5}, {36,Ab4,15,5}, {40,F4,14,5},
        {44,Ab4,14,4}, {47,Bb4,16,6}, {52,F4,13,5}, {56,Eb4,12,7},
        {63,C4,14,6}, {68,Db4,14,6}, {73,F4,13,4}, {76,Eb4,13,6},
        {80,Bb3,13,5}, {84,Ab3,15,5}, {88,Bb3,17,5}, {92,C4,18,5},
        {96,Db4,16,5}, {100,Eb4,15,5}, {104,Ab4,18,6}, {109,F4,14,5},
        {113,Db5,12,4}, {116,C5,11,4}, {120,Bb4,12,5}, {124,Ab4,11,6}
    };
    for (auto k : line)
        bow(strings, k.pitch, timeAt(k.at), timeAt(k.at + k.held), k.touch * .009, -.26, true);
}

// The echo is a finite set of taps around the circle. Filter each return
// a little more heavily as it crosses from one side of the room to the other.
Track echoes(const Track& keys, const Track& stars) {
    Track out(frames);
    for (int side = 0; side < 2; ++side) {
        double delay = side ? 1.01 : .746;
        for (float level : {.175f, .085f, .042f, .018f}) {
            int lag = samples(beat * delay);
            float lp = 0, dark = 0;
            float a = .38 / (delay + .54);
            for (int i = -rate; i < frames; ++i) {
                int j = wrap(i - lag);
                Stereo src = keys[j] + stars[j] * 1.7f;
                float x = side ? src.l : src.r;
                lp += a * (x - lp);
                dark += .024f * (lp - dark);
                if (i >= 0) (side ? out[i].r : out[i].l) += level * (lp - dark);
            }
            delay += 1.752;
        }
    }
    return out;
}

struct Delay {
    std::vector<float> line;
    int pos = 0;
    float lp = 0, bass = 0, loss;

    explicit Delay(int size) : line(size), loss(std::pow(.001, size / (rate * 6.8))) {}

    void push(float x) {
        line[pos] = x;
        if (++pos == int(line.size())) pos = 0;
    }

    float diffuse(float x) {
        float y = line[pos] - .61f * x;
        push(x + .61f * y);
        return y;
    }

    float read(double offset) {
        int index = pos + int(offset);
        if (index >= int(line.size())) index -= int(line.size());
        int next = index + 1 == int(line.size()) ? 0 : index + 1;
        float v = line[index] + float(offset - int(offset)) * (line[next] - line[index]);
        lp += .41f * (v - lp);
        bass += .016f * (lp - bass);
        return loss * (lp - .093f * bass);
    }
};

struct Room {
    Delay earlyL[4] = {Delay(179),Delay(431),Delay(631),Delay(983)};
    Delay earlyR[4] = {Delay(223),Delay(349),Delay(757),Delay(887)};
    Delay tail[8] = {Delay(2381),Delay(2797),Delay(3167),Delay(3761),
                     Delay(4049),Delay(4769),Delay(5347),Delay(5923)};
    Stereo bass;

    Stereo process(Stereo x, int i) {
        bass = bass + (x + bass * -1) * .022f;
        x = x + bass * -.88f;
        for (auto& d : earlyL) x.l = d.diffuse(x.l);
        for (auto& d : earlyR) x.r = d.diffuse(x.r);
        // An orthogonal feedback matrix spreads each reflection into
        // eight paths. The delay modulation closes after exactly one turn.
        float a[8];
        for (int j = 0; j < 8; ++j)
            a[j] = tail[j].read(16 + 14 * sine(double(i) / frames * (11 + 3*j) + j * .37));

        Stereo wet{a[0] - a[1] + a[5] - a[7], a[2] + a[3] - a[4] - a[6]};
        for (int h = 1; h <= 4; h *= 2) {
            for (int j = 0; j < 8; ++j) {
                if (j & h) continue;
                float u = a[j], v = a[j+h];
                a[j] = u + v;
                a[j+h] = u - v;
            }
        }
        for (int j = 0; j < 8; ++j) {
            float input = (j & 1) ? x.l : x.r;
            tail[j].push(.35355339f * a[j] + ((j & 4) ? -.5f : .5f) * input);
        }
        return x * .24f + wet * .40f;
    }
};

Track mix() {
    Track keys(frames), stars(frames), strings(frames);
    perform(keys, stars, strings);
    Track out = echoes(keys, stars);
    for (int i = 0; i < frames; ++i) {
        out[i] = out[i] + keys[i] + stars[i];
        keys[i] = out[i] * .62f + strings[i] * .48f + stars[i] * .39f;
        out[i] = out[i] + strings[i];
    }
    Room hall;
    // Play the end through the room first, for more than three decay times.
    for (int i = -rate * 22; i < frames; ++i) {
        Stereo wet = hall.process(keys[wrap(i - samples(.027))], i);
        if (i >= 0) out[i] = (out[i] + wet) * master;
    }
    return out;
}

// Rotate the intact mix to a near-zero stereo crossing just before bar 1.
// Minimising the slope here also helps the MP3 encoder at its padded edges.
int seam(const Track& out) {
    int cut = 0;
    double best = 1e9;
    for (int i = frames - samples(.32); i < frames - samples(.07); ++i) {
        double cost = 0;
        for (int k : {-10, -3, -1, 0, 2, 9}) {
            auto x = out[i+k];
            cost += (x.l*x.l + x.r*x.r) / (1 + k*k);
        }
        if (cost < best) {
            cut = i;
            best = cost;
        }
    }
    return cut;
}
} // namespace

int main() {
    static_assert(sizeof(Stereo) == 8);
    Track out = mix();
    int cut = seam(out);
    std::rotate(out.begin(), out.begin() + cut, out.end());
    if (std::fwrite(out.data(), sizeof(Stereo), frames, stdout) != frames) return EXIT_FAILURE;
    return std::fflush(stdout) == 0 ? EXIT_SUCCESS : EXIT_FAILURE;
}
