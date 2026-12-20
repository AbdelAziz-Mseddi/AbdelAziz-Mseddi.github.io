import * as THREE from "three";
import { finishStrokes, spark } from "./ink";
import { branches, dishes, prism, vinyl } from "./optics";
import { chip, atlas, capsule } from "./instruments";
import { audito, qrail, insativity } from "./architecture";
import { drive, logz, campus } from "./landscapes";
import type { PlateId } from "../folios/Plate";
import type { studies } from "../Studies";

const models = {
  audito, qrail, insativity, "cr3m3-brul33": chip, "tutoring-manager": atlas,
  "pharmacy-management": capsule, "sockets-tp": dishes, lumen: prism, devify: branches,
  drose: vinyl, "driveguard-ai": drive, "logz-fraudec": logz, "campus-connect": campus,
} satisfies Record<PlateId | keyof typeof studies, () => THREE.Group>;

export type ModelId = keyof typeof models;

function release(scene: THREE.Scene) {
  const objects = new Set<THREE.Material | THREE.Texture | THREE.BufferGeometry>();
  scene.traverse(item => {
    if (!(item instanceof THREE.Mesh || item instanceof THREE.Line ||
      item instanceof THREE.Points || item instanceof THREE.Sprite)) return;
    if (!(item instanceof THREE.Sprite)) objects.add(item.geometry);
    if (item instanceof THREE.InstancedMesh) item.dispose();
    for (const material of [item.material].flat()) {
      objects.add(material);
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) objects.add(value);
      }
    }
  });
  objects.forEach(item => item.dispose());
}

// A stationary field behind the rotating object, in screen coordinates.
function starField() {
  const sky = new THREE.Group();
  let seed = 2718;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 3; i++) {
    const dots = new THREE.BufferGeometry();
    const vertices = Array.from({length: [1750, 250, 38][i]}, () =>
      new THREE.Vector3(random() * 2 - 1, random() * 2 - 1, 0));
    dots.setFromPoints(vertices);
    sky.add(new THREE.Points(dots, new THREE.PointsMaterial({
      size: [.9, 1.25, 1.85][i], color: i === 1 ? 0xb4d8ff : 0xffebcd,
      transparent: true, opacity: [.26, .43, .7][i], depthWrite: false,
    })));
  }
  for (let i = 0; i < 14; i++) {
    const x = random() * 1.94 - .97, y = random() * 1.92 - .96;
    if (Math.abs(x) + Math.abs(y) > .69) spark(sky, [x, y, 0], "#d8c7a0", .014 + random() * .018);
  }
  sky.position.z = -870;
  return sky;
}

export function makeScene(canvas: HTMLCanvasElement, id: ModelId) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-400, 400, 320, -320, 1, 3400);
  camera.position.z = 1700;
  const sky = starField();
  scene.add(sky);
  const mount = new THREE.Group();
  mount.add(models[id]());
  finishStrokes(mount);
  scene.add(mount);
  scene.add(new THREE.HemisphereLight(0xfffaff, 0x3c4865, 1.7));
  const light = (color: number, strength: number, x: number, y: number, z: number) => {
    const source = new THREE.DirectionalLight(color, strength);
    source.position.set(x, y, z);
    scene.add(source);
  };
  light(0xffecd5, 2.1, -4, 5, 4);
  light(0xaadfff, 2.6, 4, 2, -3);
  light(0xa7c5ff, .74, 2, -2, 3);

  let width = 0, height = 0;
  return {
    render(w: number, h: number, yaw: number, pitch: number, scale: number, dx: number, dy: number) {
      if (width !== w || height !== h) {
        width = w;
        height = h;
        // Cap the backing store on high-density phones and 4K screens.
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(3000000 / (w*h))));
        renderer.setSize(w, h, false);
      }
      const unit = Math.max(812 / w, 666 / h) / scale;
      camera.left = -w * unit / 2;
      camera.right = -camera.left;
      camera.top = h * unit / 2;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      sky.scale.set(camera.right, camera.top, 1);
      for (const item of sky.children) {
        if (item instanceof THREE.Sprite) item.scale.y = item.scale.x * w / h;
      }
      mount.rotation.set(pitch, yaw, 0, "XYZ");
      mount.position.set(dx * unit, -dy * unit, 0);
      renderer.render(scene, camera);
    },
    dispose() {
      release(scene);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
