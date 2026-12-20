import { suspendMain } from "@/lib/audio/mainTrack";

// The first two bars of tools/last_light.py, with a softer bell timbre
// and a D pedal under the answer. Each star carries one melody note.
const melody = [
  // Eighth note, MIDI pitch, accent
  [0, 69, 1], [1.92, 78, 1.1], [3.12, 76, .87], [4.86, 74, .78],
  [6, 69, .9], [10.52, 66, .52],
] as const;

export const noteDelays = melody.map(([beat]) =>
  beat < 6 ? beat * 3.34 / 6 : 3.34 + (beat - 6) * 3.2 / 6
);

export function playVariation(onEnd: (failed: boolean) => void) {
  const context = new AudioContext();
  const restore = suspendMain(() => finish(false));
  let stopped = false;
  // An interrupted audio context can stall without firing the last note's
  // ended event. Don't keep the main score suspended indefinitely.
  const timeout = window.setTimeout(() => finish(true), 11000);

  function stop() {
    if (stopped) return;
    stopped = true;
    window.clearTimeout(timeout);
    void context.close().catch(() => {});
    restore();
  }

  function finish(failed: boolean) {
    if (stopped) return;
    stop();
    onEnd(failed);
  }

  const start = context.currentTime + .04;
  function tone(at: number, hz: number, volume: number, decay: number, attack = .025) {
    const source = context.createOscillator();
    const envelope = context.createGain();
    const time = start + at;
    source.frequency.value = hz;
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(volume, time + attack);
    envelope.gain.exponentialRampToValueAtTime(.0001, time + decay);
    source.connect(envelope).connect(context.destination);
    source.start(time);
    source.stop(time + decay);
    return source;
  }

  try {
    void context.resume().catch(() => finish(true));
    tone(.52, 98, .054, 3.6, .32);
    tone(1.58, 146.83, .04, 2.8, .24);
    tone(3.34, 146.83, .06, 4.5, .35);
    tone(3.92, 220, .032, 3.4, .24);
    melody.forEach(([, pitch, accent], index) => {
      const at = noteDelays[index];
      const hz = 440 * 2 ** ((pitch - 69) / 12);
      const bell = tone(at, hz, .1 * accent, 2.65);
      tone(at, hz * 2.003, .021 * accent, 1.25, .012);
      tone(at, hz * 3.012, .007 * accent, .65, .008);
      if (index === melody.length - 1) bell.onended = () => finish(false);
    });
  } catch (error) {
    stop();
    throw error;
  }

  return { stop };
}
