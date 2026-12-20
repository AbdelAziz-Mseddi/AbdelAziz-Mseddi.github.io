"use strict";

const tau = Math.PI * 2;
const columns = 3072;
const steps = 480;
const period = 1024;
const radialBins = 512;
const radialScale = 278;
const rays = new Float32Array(columns * steps);
// Leave room for cooler edges and hotter cores in the same one-byte field.
const fieldZero = 64;
const field = new Uint8ClampedArray(period * radialBins);
const colors = new Uint32Array(65536);
let surface, frame, pixels, coords, offsets, weights, bands;
let visible = true, timer, size, count, phase = 0, last = 0, speed = 1;
let flare = false;
let tracer = 246;
let lastOrbit = -1;
const hot = new Uint32Array(256);

function buildRays() {
  const step = 1.5 * tau / steps;
  for (let column = 1; column < columns; column++) {
    let slope = columns / (5 * column * Math.sqrt(27));
    let inverse = 0;
    for (let sample = 0; sample < steps; sample++) {
      rays[column * steps + sample] = inverse;
      slope += step * inverse * (3 * inverse - 1);
      inverse += step * slope;
      if (inverse <= 0 || inverse > .5) break;
    }
  }
}

function gaussian(x) {
  return Math.exp(-x * x);
}

// Shape the strands once in disk coordinates. Both images then sample the
// same knots as differential rotation stretches them and the layers crossfade.
function addStrand(band, head, width, pitch, length) {
  for (let delta = -3 * width; delta <= 3 * width; delta++) {
    const strength = gaussian(delta / width);
    const center = head - pitch * delta;
    const base = (band + delta) * period;
    for (let col = Math.floor(center - 14 * length); col < center + 7 * length; col++) {
      const arc = (col - center) / length;
      // A compact head, a longer trailing wisp and cooler lanes for contrast on white.
      const knot = 56 * gaussian(arc) + 29 * gaussian((arc + 1.5) / 3.6);
      const edge = 58 * gaussian((arc - 1.9) / 1.55) + 47 * gaussian((arc + 2.5) / 1.2);
      field[base + (col & (period - 1))] += strength * (knot - edge);
    }
  }
}

function fillPlasma() {
  let seed = 42;
  const grain = Float32Array.from({length: 65536}, () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 2147483648 - 1;
  });
  function noise(radius, turn, turns) {
    const low = Math.floor(turn);
    const across = turn - low;
    const blend = across * across * (3 - 2 * across);
    function strip(row) {
      const base = row * 197;
      const first = grain[(base + (low & (turns - 1))) & 65535];
      const next = grain[(base + ((low + 1) & (turns - 1))) & 65535];
      return first + (next - first) * blend;
    }
    const row = Math.floor(radius);
    const between = radius - row;
    return strip(row) * (1 - between) + strip(row + 1) * between;
  }
  for (let row = 0; row < radialBins; row++) {
    for (let col = 0; col < period; col++) {
      const turn = col / period + row * .002;
      const wave = noise(row * .044, turn * 8, 8);
      const drift = noise(row * .088, turn * 16, 16);
      const radius = row + 7 * wave + 3 * drift;
      const wisps = noise(radius * .32, turn * 32, 32);
      const knots = noise(radius * .85, turn * 64, 64);
      const light = wave * 1.4 + drift * .9 + wisps * .95 + knots * .6;
      field[row * period + col] = fieldZero + .5 * Math.min(255, 42 * Math.exp(light));
    }
  }

  addStrand(84, 357, 26, 4.8, 18);
  addStrand(96, 804, 24, 4.3, 16);
  addStrand(121, 531, 25, 4.3, 20);
  addStrand(138, 48, 29, 3.7, 17);
  addStrand(166, 242, 30, 3.6, 18);
  addStrand(193, 603, 36, 3.1, 20);

  for (let gain = 0; gain < 256; gain++) {
    hot[gain] = (255 << 24) | (Math.min(255,128 + gain) << 16) | (Math.min(255,128 + gain) << 8) | Math.min(255,128 + (gain >> 1));
    for (let light = 0; light < 256; light++) {
      const density = (light - fieldZero) * 2;
      const pulse = Math.tanh((density - 50) / 91) * gain / 255;
      const red = Math.round(128 + pulse * (pulse < 0 ? 58 : 109));
      const green = Math.round(128 + pulse * (pulse < 0 ? 99 : 76));
      const blue = Math.round(128 + pulse * (pulse < 0 ? 127 : 46));
      colors[gain * 256 + light] = (255 << 24) | (blue << 16) | (green << 8) | red;
    }
  }
}

function project(degrees) {
  const elevation = degrees * Math.PI / 180;
  const tangent = Math.tan(elevation);
  const cosine = Math.cos(elevation);
  const height = size * .75;
  count = 0;
  pixels.fill(0xff808080);
  for (let row = 0; row < height; row++) {
    const vertical = (height / 2 - row - .5) * 7.6 / size;
    for (let column = 0; column < size; column++) {
      const horizontal = (column + .5 - size / 2) * 7.6 / size;
      const radius = Math.sqrt(horizontal * horizontal + vertical * vertical);
      if (radius > 3.78) continue;
      const impact = radius * columns / 5;
      const base = Math.floor(impact) * steps;
      const start = Math.atan2(tangent, -vertical / radius);
      let best = .012;
      let band = 0;
      let longitude = 0;
      for (let pass = 0; pass < 3; pass++) {
        const theta = start + Math.PI * pass;
        const sample = theta * steps / (1.5 * tau);
        const fraction = sample % 1;
        const position = base + Math.floor(sample);
        if (!rays[position + 1] || !rays[position + steps + 1]) break;
        const near = rays[position] * (1 - fraction) + rays[position + 1] * fraction;
        const far = rays[position + steps] * (1 - fraction) + rays[position + steps + 1] * fraction;
        const inverse = near + (far - near) * (impact % 1);
        if (inverse < .033 || inverse > .206) continue;
        const distance = 1 / inverse;
        const fade = Math.min(1, (distance - 4.85) / 1.7);
        const velocity = 1 - .28 * horizontal / radius * Math.sqrt(5 * inverse);
        const flux = fade * fade * velocity ** 2 * (6.5 * inverse) ** 2.7 / (1 + pass * .85);
        if (flux > best) {
          best = flux;
          band = Math.min(radialBins - 1, Math.floor(Math.log(distance / 4.85) * radialScale));
          longitude = Math.atan2(Math.sin(theta) * horizontal / radius, Math.cos(theta) / cosine);
        }
      }
      if (best <= .012) continue;
      coords[count] = row * size + column;
      weights[count] = Math.min(255, 264 * best ** .58) << 8;
      offsets[count] = (longitude / tau + 1) * period;
      bands[count] = band;
      count++;
    }
  }
}

const shifts = new Float32Array(radialBins);
const alternate = new Float32Array(radialBins);
const ripple = new Float32Array(radialBins);
const rippleDuration = 1.8;
let capturePhase = -Infinity;
function filament(row, column) {
  const left = column | 0;
  const low = field[row * period + (left & 1023)];
  const high = field[row * period + ((left + 1) & 1023)];
  return low + (high - low) * (column - left);
}
function paint() {
  const cycle = phase % 14;
  const blend = .5 - .5 * Math.cos(tau * cycle / 14);
  // Travel in the same logarithmic radius as project(). The direct and
  // lensed images then share a crest, while the shadow stays untouched.
  const age = (phase - capturePhase) / rippleDuration;
  const reacting = age >= 0 && age < 1 && !flare;
  const front = reacting ? radialScale * Math.log1p(2.45 * age) : 0;
  const strength = reacting ? (1 - Math.exp(-age * 32)) * (1 - age * age) ** 1.6 : 0;
  for (let row = 0; row < shifts.length; row++) {
    const radius = row / radialScale;
    const velocity = 131 * Math.exp(-1.5 * radius);
    shifts[row] = (14 - cycle) * velocity;
    alternate[row] = (14 - ((cycle + 7) % 14)) * velocity + 377;
    if (reacting) {
      const distance = (row - front) / (21 + 12 * age);
      const crest = strength * gaussian(distance);
      const wake = strength * gaussian((distance + 1.75) / 1.45);
      ripple[row] = 45 * crest - 24 * wake;
      // Briefly sweep the strands forward, then let them settle back.
      const drift = 8 * (crest - .45 * wake);
      shifts[row] -= drift;
      alternate[row] -= drift;
    }
  }
  for (let index = 0; index < count; index++) {
    const row = bands[index];
    if (flare) {
      const distance = Math.abs((offsets[index] % period) - tracer);
      const arc = Math.min(distance, period - distance);
      const falloff = (row - 110) ** 2 / 240 + arc ** 2 / 1440;
      pixels[coords[index]] = falloff < 5 ? hot[Math.floor(255 * Math.exp(-falloff))] : 0xff808080;
      continue;
    }
    const first = filament(row, offsets[index] + shifts[row]);
    const second = filament(row, offsets[index] + alternate[row]);
    let value = second + (first - second) * blend;
    if (reacting) {
      value += ripple[row];
      value = value < 0 ? 0 : value > 255 ? 255 : value;
    }
    pixels[coords[index]] = colors[weights[index] + (value | 0)];
  }
  surface.putImageData(frame, 0, 0);
}

function advance() {
  const start = performance.now();
  if (last) {
    const dt = Math.min(.1, (start - last) / 1000) * speed;
    phase += dt;
    if (flare) tracer = (tracer + dt * 79) % period;
  }
  last = start;
  paint();
  const orbit = Math.round(tracer * 360 / period) % 360;
  if (flare && orbit !== lastOrbit) {
    self.postMessage({orbit});
    lastOrbit = orbit;
  }
  const elapsed = performance.now() - start;
  if (visible) timer = setTimeout(advance, Math.max(elapsed, 33 - elapsed));
}

self.onmessage = ({data}) => {
  if (data.capture) {
    // Use the disk clock so pause, visibility and the lens dialog freeze
    // the response without restarting the worker or its frame timer.
    capturePhase = phase;
    return;
  }
  clearTimeout(timer);
  if (data.canvas) {
    size = data.canvas.width;
    surface = data.canvas.getContext("2d", {alpha: false});
    frame = surface.createImageData(size, data.canvas.height);
    pixels = new Uint32Array(frame.data.buffer);
    coords = new Uint32Array(pixels.length);
    bands = new Uint16Array(pixels.length);
    offsets = new Float32Array(pixels.length);
    weights = new Uint16Array(pixels.length);
    buildRays();
    fillPlasma();
  }
  if (data.angle) project(data.angle);
  if (data.seek !== undefined) tracer = data.seek * period / 360;
  if (data.phase !== undefined) phase = data.phase;
  speed = data.speed ?? speed;
  flare = data.flare ?? flare;
  if (!flare) lastOrbit = -1;
  visible = data.playing ?? visible;
  last = 0;
  if (visible || data.angle || data.phase !== undefined || data.flare !== undefined || data.seek !== undefined) advance();
  if (data.angle) self.postMessage({ready:true, count, angle:data.angle});
};
