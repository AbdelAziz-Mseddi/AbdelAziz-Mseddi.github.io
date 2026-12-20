// Run with node --experimental-strip-types tools/rotation.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { Rotation } from "../components/models/rotation.ts";

function flick({ distance = .3, samples = 12, hold = 0, hz = 60 } = {}) {
  const view = new Rotation();
  view.grab(0);
  for (let i = 1; i <= samples; i++) {
    view.drag(distance / samples, -distance / samples / 2, 180 * i / samples);
  }
  let now = 180 + hold;
  const { yaw, pitch } = view;
  view.release(now);
  while (view.step(now += 1000 / hz)) assert.ok(now < 2000, "coast should settle");
  return [view.yaw - yaw, view.pitch - pitch];
}

test("release preserves the drag direction with a bounded travel distance", () => {
  const [x, y] = flick({ distance: -1.8 });
  assert.ok(x < 0 && y > 0);
  assert.ok(Math.abs(y / x + .5) < 1e-6);
  assert.ok(Math.hypot(x, y) < .43);
  assert.ok(Math.abs(x) > flick({ distance: .08 })[0]);
});

test("pointer and display refresh rates do not change the throw", () => {
  const [x] = flick();
  for (const hz of [30, 60, 90, 120, 144]) {
    for (const samples of [6, 12, 24]) {
      assert.ok(Math.abs(flick({hz, samples})[0] - x) < .001);
    }
  }
});

test("holding before release and grabbing a moving model both stop motion", () => {
  assert.deepEqual(flick({ hold: 150 }), [0, 0]);
  const view = new Rotation();
  view.start(0);
  for (let i = 1; i <= 100; i++) view.step(i * 16);
  assert.ok(view.yaw < 0);
  view.grab(1600);
  const angle = view.yaw;
  assert.equal(view.step(1616), false);
  assert.equal(view.yaw, angle);
});
