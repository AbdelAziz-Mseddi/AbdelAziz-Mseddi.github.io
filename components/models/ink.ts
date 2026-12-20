import * as THREE from "three";

export type Point = [number, number, number];

// Collect the engraving by ink, then submit all the strokes of a given
// weight/colour on each object to the GPU in a single draw call.
const strokes = new WeakMap<THREE.Object3D, Map<string, { points: number[]; color: string; opacity: number }>>();

function pen(parent: THREE.Object3D, color: string, opacity: number) {
  let inks = strokes.get(parent);
  if (!inks) strokes.set(parent, inks = new Map());
  const key = color + "/" + opacity;
  let ink = inks.get(key);
  if (!ink) inks.set(key, ink = { points: [], color, opacity });
  return ink.points;
}

export function line(parent: THREE.Object3D, points: Point[], color: string, opacity = 1) {
  const positions = pen(parent, color, opacity);
  for (let i = 1; i < points.length; i++) positions.push(...points[i - 1], ...points[i]);
}

export function segments(parent: THREE.Object3D, pairs: Point[], color: string, opacity = 1) {
  const positions = pen(parent, color, opacity);
  for (const point of pairs) positions.push(...point);
}

export function finishStrokes(root: THREE.Object3D) {
  root.traverse(parent => {
    const inks = strokes.get(parent);
    if (!inks) return;
    for (const { points, color, opacity } of inks.values()) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
      const stroke = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
        color, opacity, transparent: opacity < 1, depthWrite: opacity === 1,
      }));
      parent.add(stroke);
    }
    strokes.delete(parent);
  });
}

export function circle(radius: number, n = 128): Point[] {
  return Array.from({length: n + 1}, (_, i) => {
    const theta = Math.PI * 2 * i / n;
    return [radius * Math.cos(theta), radius * Math.sin(theta), 0];
  });
}

export function metal(color: string, shine = .35) {
  return new THREE.MeshStandardMaterial({
    color, metalness: shine, roughness: .33, emissive: color, emissiveIntensity: .16,
  });
}

// Share two small procedural sprite maps across all the flares of one model.
const maps = new WeakMap<THREE.Object3D, THREE.CanvasTexture[]>();
function sprite(parent: THREE.Object3D, center: Point, color: string, size: number, opacity: number, star: boolean) {
  let root = parent;
  while (root.parent) root = root.parent;
  let textures = maps.get(root);
  if (!textures) maps.set(root, textures = []);
  const index = Number(star);
  if (!textures[index]) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, a] of [[0, 1], [.1, .72], [.28, .36], [.63, .08], [1, 0]]) {
      gradient.addColorStop(r, "rgba(255,255,255," + a + ")");
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    if (star) {
      ctx.fillStyle = "#fff";
      ctx.fill(new Path2D("M64 0C66 54 69 61 128 64C69 67 66 70 64 128C62 70 59 67 0 64C59 61 62 54 64 0"));
    }
    textures[index] = new THREE.CanvasTexture(canvas);
  }
  const light = new THREE.Sprite(new THREE.SpriteMaterial({
    map: textures[index], color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  light.position.set(...center);
  light.scale.setScalar(size);
  light.renderOrder = 5;
  parent.add(light);
}

export function halo(parent: THREE.Object3D, center: Point, color: string, size: number, opacity = .6) {
  sprite(parent, center, color, size, opacity, false);
}
export function spark(parent: THREE.Object3D, center: Point, color: string, size: number) {
  sprite(parent, center, color, size, 1, true);
}
