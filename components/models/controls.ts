import { Rotation } from "./rotation";
import type { makeScene } from "./scene";

type Scene = NonNullable<ReturnType<typeof makeScene>>;
type Contact = { x: number; y: number };
export type View = ReturnType<typeof bindControls>;

const clamp = (x: number, limit: number) => Math.max(-limit, Math.min(limit, x));

/** All input methods change the same camera. Only paint when the view moves. */
export function bindControls(
  surface: HTMLElement, scene: Scene | null, report: (zoom: number) => void,
) {
  const fingers = new Map<number, Contact>();
  const print = surface.querySelector("img");
  const rotation = new Rotation();
  let zoom = 1, dx = 0, dy = 0;
  let frame = 0, resume = 0, pan = false;
  let automatic = false, reduced = false;

  function stop() {
    window.clearTimeout(resume);
    rotation.catch();
  }
  function start() {
    if (!automatic || fingers.size || document.hidden) return;
    rotation.start(performance.now());
    schedule();
  }
  function rest() {
    window.clearTimeout(resume);
    if (automatic && !fingers.size) resume = window.setTimeout(start, 3000);
  }
  function setMotion(enabled: boolean, reduce: boolean) {
    automatic = Boolean(scene && enabled);
    reduced = reduce;
    stop();
    start();
  }
  function visibility() {
    if (document.hidden) {
      stop();
      cancelAnimationFrame(frame);
      frame = 0;
      fingers.clear();
      delete surface.dataset.dragging;
    } else {
      start();
      schedule();
    }
  }

  function draw(now: number) {
    frame = 0;
    const w = surface.clientWidth, h = surface.clientHeight;
    if (!w || !h) return;
    const width = Math.min(w, h * 1.25);
    dx = clamp(dx, Math.max(0, width * zoom - w) / 2);
    dy = clamp(dy, Math.max(0, width * .8 * zoom - h) / 2);
    if (scene) {
      if (!fingers.size && rotation.step(now)) schedule();
      scene.render(w, h, rotation.yaw, rotation.pitch, zoom, dx, dy);
    } else if (print) {
      print.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + zoom + ")";
    }
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function reset() {
    stop();
    rest();
    rotation.yaw = rotation.pitch = dx = dy = 0;
    report(zoom = 1);
    schedule();
  }
  function magnify(factor: number, point?: Contact) {
    stop();
    rest();
    const next = Math.max(scene ? .6 : 1, Math.min(4, zoom * factor));
    if (point) {
      const rect = surface.getBoundingClientRect();
      const x = point.x - rect.left - rect.width / 2, y = point.y - rect.top - rect.height / 2;
      dx = x - (x - dx) * next / zoom;
      dy = y - (y - dy) * next / zoom;
    }
    report(zoom = next);
    schedule();
  }
  function turn(x: number, y: number, move = false) {
    stop();
    rest();
    if (scene && !move) {
      rotation.yaw += x; rotation.pitch += y;
    } else {
      dx += x; dy += y;
    }
    schedule();
  }
  function down(e: PointerEvent) {
    if (e.button !== 0 || fingers.size >= 2) return;
    surface.setPointerCapture(e.pointerId);
    surface.dataset.dragging = "true";
    stop();
    rotation.grab(e.timeStamp);
    // A pinch stays a pan until both fingers leave. Lifting one first
    // should never turn the end of a pinch into a throw.
    pan = fingers.size > 0 || e.shiftKey;
    fingers.set(e.pointerId, {x:e.clientX, y:e.clientY});
  }
  function move(e: PointerEvent) {
    const previous = fingers.get(e.pointerId);
    if (!previous) return;
    const current = {x:e.clientX, y:e.clientY};
    fingers.set(e.pointerId, current);
    const x = current.x - previous.x, y = current.y - previous.y;
    if (fingers.size === 2) {
      const other = Array.from(fingers.values()).find(p => p !== current)!;
      const distance = (p: Contact) => Math.max(1, Math.hypot(other.x - p.x, other.y - p.y));
      magnify(distance(current) / distance(previous), {x:(other.x+previous.x)/2, y:(other.y+previous.y)/2});
      turn(x/2, y/2, true);
    } else {
      const speed = Math.PI / Math.max(160, Math.min(surface.clientWidth, surface.clientHeight) * .74);
      if (!scene || pan || e.shiftKey) turn(x, y, true);
      else {
        rotation.drag(x * speed, y * speed, e.timeStamp);
        schedule();
      }
    }
  }
  function up(e: PointerEvent) {
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    delete surface.dataset.dragging;
    if (scene && !pan && !reduced && e.type === "pointerup") rotation.release(e.timeStamp);
    else rotation.catch();
    rest();
    schedule();
  }
  function wheel(e: WheelEvent) {
    e.preventDefault();
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? surface.clientHeight : 1);
    magnify(Math.exp(-clamp(delta * (e.ctrlKey ? .009 : .0016), .44)), {x:e.clientX, y:e.clientY});
  }
  function double(e: MouseEvent) {
    if (zoom > 1.02) magnify(1/zoom);
    else magnify(2.25/zoom, {x:e.clientX, y:e.clientY});
  }
  function key(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Home" || e.key === "0") reset();
    else if (e.key === "+" || e.key === "=") magnify(1.25);
    else if (e.key === "-" || e.key === "_") magnify(.8);
    else {
      const x = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      const y = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
      if (!x && !y) return;
      const step = scene && !e.shiftKey ? Math.PI / 12 : -42;
      turn(x * step, y * step, e.shiftKey);
    }
    e.preventDefault();
  }

  const controller = new AbortController();
  const {signal} = controller;
  surface.addEventListener("pointerdown", down, {signal});
  surface.addEventListener("pointermove", move, {signal});
  surface.addEventListener("pointerup", up, {signal});
  surface.addEventListener("pointercancel", up, {signal});
  surface.addEventListener("lostpointercapture", up, {signal});
  document.addEventListener("visibilitychange", visibility, {signal});
  surface.addEventListener("dblclick", double, {signal});
  surface.addEventListener("wheel", wheel, {signal, passive:false});
  surface.closest("dialog")!.addEventListener("keydown", key, {signal});
  const resize = new ResizeObserver(schedule);
  resize.observe(surface);
  draw(performance.now());
  return {
    magnify, reset, turn, setMotion,
    dispose() {
      stop();
      cancelAnimationFrame(frame);
      resize.disconnect();
      controller.abort();
    }
  };
}
