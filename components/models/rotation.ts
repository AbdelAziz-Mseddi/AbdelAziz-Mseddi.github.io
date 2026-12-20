// Angles are radians, timestamps are milliseconds. Keep the release velocity
// independent of pointer sampling frequency and the display's refresh rate.
const speed = 2 * Math.PI / 56000;
const decay = 185;
const maxSpeed = .0023; // even a fast throw travels at most another 24 degrees

export class Rotation {
  yaw = 0;
  pitch = 0;
  private vx = 0;
  private vy = 0;
  private sampled = 0;
  private direction = -1;
  private last = 0;
  private ramp = 0;
  private spinning = false;

  catch() {
    this.spinning = false;
    this.vx = this.vy = 0;
  }

  start(now: number) {
    this.catch();
    this.last = now;
    this.ramp = 0;
    this.spinning = true;
  }

  grab(time: number) {
    this.catch();
    this.sampled = time;
  }

  drag(x: number, y: number, time: number) {
    this.yaw += x;
    this.pitch += y;
    const dt = Math.max(1, time - this.sampled);
    this.sampled = time;
    const weight = 1 - Math.exp(-dt / 38);
    this.vx += (x / dt - this.vx) * weight;
    this.vy += (y / dt - this.vy) * weight;
  }

  release(time: number) {
    this.last = time;
    const velocity = Math.hypot(this.vx, this.vy);
    if (!velocity) return;
    // A deliberate hold before lifting the pointer should catch the model.
    const held = Math.max(0, time - this.sampled - 16);
    const gain = Math.max(0, 1 - held / 80) * maxSpeed * Math.tanh(velocity / maxSpeed) / velocity;
    this.vx *= gain;
    this.vy *= gain;
    if (Math.abs(this.vx) > speed * 2) this.direction = Math.sign(this.vx);
  }

  step(now: number) {
    const dt = Math.max(0, Math.min(80, now - this.last));
    this.last = now;
    if (this.spinning) {
      // Bring the turntable up to speed gently after a manual inspection.
      this.ramp = Math.min(1, this.ramp + dt / 800);
      this.yaw += this.direction * speed * dt * this.ramp * this.ramp * (3 - 2 * this.ramp);
      return true;
    }
    if (Math.hypot(this.vx, this.vy) < .000006) return false;
    // Integrate the exponential exactly so the throw covers the same arc at
    // 30 or 120 Hz, even if the release happened between frames.
    const drag = Math.exp(-dt / decay);
    this.yaw += this.vx * decay * (1 - drag);
    this.pitch += this.vy * decay * (1 - drag);
    this.vx *= drag;
    this.vy *= drag;
    return true;
  }
}
