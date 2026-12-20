import * as THREE from "three";
import { circle, halo, line, metal, segments, spark, type Point } from "./ink";

const { cos, sin, PI, sqrt } = Math;
const tau = PI * 2;
const milk = "#fff1cd";
const ice = "#b9fcff";
const aqua = "#55e9cf";
const gold = "#f6b558";
const mint = "#87f6d6";

function dice(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

function sample(steps: number, vertex: (t: number) => Point): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => vertex(i / steps));
}

function enamel(color: string) {
  return new THREE.MeshBasicMaterial({ color });
}

function solid(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material,
               at: Point = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

type Part = { at: Point; scale?: Point; tint?: string };
type ScaledPart = Part & { scale: Point };

function repeat(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, parts: Part[]) {
  const batch = new THREE.InstancedMesh(geometry, material, parts.length);
  const matrix = new THREE.Matrix4();
  parts.forEach(({ at, scale = [1, 1, 1], tint }, i) => {
    batch.setMatrixAt(i, matrix.makeScale(...scale).setPosition(...at));
    if (tint) batch.setColorAt(i, new THREE.Color(tint));
  });
  parent.add(batch);
}

// Keep the local XZ plane in the board coordinates of the engraving.
function border(board: THREE.Group, r: number, y: number, color: string, opacity = 1) {
  line(board, [[-r, y, -r], [r, y, -r], [r, y, r], [-r, y, r], [-r, y, -r]], color, opacity);
}

function circuitry(board: THREE.Group, random: () => number) {
  const pins: Part[] = [], leads: Part[] = [], pads: Part[] = [], nodes: Part[] = [];
  for (let side = 0; side < 4; side++) {
    const sign = side < 2 ? 1 : -1;
    const point = (x: number, y: number, z: number): Point =>
      side % 2 ? [sign * z, y, -sign * x] : [sign * x, y, sign * z];
    const bar = (w: number, h: number, d: number): Point => side % 2 ? [d, h, w] : [w, h, d];

    // The bottom pads fan out below the socket. The two banks on the far
    // edge of the die rise above it, so their vias clear the package.
    const trace = (x: number, high: boolean, lit: boolean) => {
      const y = high ? 74 : -57;
      const start = high ? 142 : 169;
      const offset = x * (high ? .29 : .15);
      const elbow = start + Math.abs(offset);
      const end = Math.max(elbow + 9, sqrt((212 + random() * 23) ** 2 - (x + offset) ** 2));
      const level = high ? 99 + random() * 21 : -102 + random() * 24;
      const wire: Point[] = [
        point(x, y, high ? 133 : 166), point(x, y, start),
        point(x + offset, level, elbow), point(x + offset, level, end - 4),
      ];
      line(board, wire, lit ? milk : aqua, lit ? 1 : .72);
      line(board, sample(16, t => point(x + offset + 4 * cos(tau * t), level, end + 4 * sin(tau * t))), aqua);
      if (lit) {
        nodes.push({ at: wire[2], scale: [3.5, 1.5, 3.5] });
        line(board, wire.map(([a, b, c]) => [a, b + 1.2, c]), aqua, .72);
        halo(board, wire[2], aqua, 43, .42);
      }
    };
    for (let i = -9; i <= 9; i++) {
      pins.push({ at: point(i * 12, -2, 105), scale: bar(5, 3, 23), tint: "#ffad63" });
      pads.push({ at: point(i * 12, 0, 116), scale: [3.6, 1.5, 3.6] });
      const x = i * 9;
      line(board, [point(x, 59.5, 116), point(x, 59.5, 94), point(.7 * x, 59.5, 64)], aqua, .72);
      line(board, [point(x, -33.5, 95), point(x, -33.5, 80), point(.7 * x, -33.5, 48)], aqua, .48);
    }
    for (let i = 0; i < 18; i++) {
      const x = i * 14 - 119;
      pins.push({ at: point(x, -40, 149), scale: bar(5.5, 3, 38), tint: i % 4 ? "#ffa956" : milk });
      pins.push({ at: point(x, -50, 166), scale: bar(5.5, 17, 4), tint: "#be6941" });
      trace(x, false, i % 6 === 3 && sign > 0);
    }
    for (let i = -11; i <= 11; i++) {
      leads.push({ at: point(i * 10, 74, 128), scale: bar(4, 2, 14) });
      leads.push({ at: point(i * 10, 67, 122), scale: bar(4, 13, 1.4), tint: "#469a99" });
      if (sign < 0) trace(i * 10, true, i % 8 === 0);
    }
    // Four guide wires and the narrow frame carrying the floating contacts.
    line(board, [point(122, -34, 122), point(122, 61, 122)], aqua, .79);
    pins.push({ at: point(0, -3, 92), scale: bar(188, 4, 4), tint: "#337775" });
  }
  const box = new THREE.BoxGeometry();
  repeat(board, box, enamel("#ffffff"), pins);
  repeat(board, box, enamel(aqua), leads);
  repeat(board, new THREE.CylinderGeometry(1, 1, 1, 12), enamel(milk), [...pads, ...nodes]);
}

function processor(board: THREE.Group, random: () => number) {
  const blocks: Part[] = [], bars: ScaledPart[] = [];
  for (let j = 0; j < 8; j++) {
    for (let i = 0; i < 8; i++) {
      if (i >= 2 && i <= 5 && j >= 2 && j <= 5) continue;
      const x = 26 * i - 91, z = 26 * j - 91;
      blocks.push({ at: [x, 79, z], scale: [22, 2, 22], tint: random() > .5 ? "#735b36" : "#366e69" });
      for (let k = -3; k <= 3; k++) {
        line(board, [[x - 9, 80.4, z + k * 3], [x - 4 + random() * 14, 80.4, z + k * 3]],
          random() > .4 ? ice : "#ffad63", .69);
      }
    }
  }
  repeat(board, new THREE.BoxGeometry(), enamel("#ffffff"), blocks);

  solid(board, new THREE.BoxGeometry(116, 5, 116), metal("#05282b"), [0, 81, 0]);
  border(board, 58, 84, aqua);
  const wave = [[-50, 0], [-34, 0], [-34, -28], [-13, -28], [-13, 21], [12, 21], [12, -28], [33, -28], [33, 0], [51, 0]];
  for (let i = 1; i < wave.length; i++) {
    const [a, b] = wave[i - 1], [x, z] = wave[i];
    bars.push({ at: [(a + x) / 2, 85, (b + z) / 2], scale: [Math.abs(x - a) + 3, 2, Math.abs(z - b) + 3] });
  }
  repeat(board, new THREE.BoxGeometry(), enamel(ice), bars);
  const glow = new THREE.MeshBasicMaterial({
    color: aqua, blending: THREE.AdditiveBlending, transparent: true, opacity: .23, depthWrite: false,
  });
  repeat(board, new THREE.BoxGeometry(), glow, bars.map(({ at: [x, , z], scale }) => ({
    at: [x, 84, z], scale: [scale[0] + 7, .5, scale[2] + 7],
  })));
  line(board, wave.map(([x, z]) => [x, 86.2, z]), "#ffffff");
  halo(board, [0, 92, 0], aqua, 155, .45);

  // The underside of the package exposes a gold land grid and registration mark.
  const lands: Part[] = [];
  for (let i = -9; i <= 9; i++) {
    for (let j = -9; j <= 9; j++) {
      if (Math.max(Math.abs(i), Math.abs(j)) < 4 || i + j < -16) continue;
      lands.push({ at: [i * 14, -79, j * 14], tint: (i + j) % 4 ? "#e99852" : milk });
    }
  }
  repeat(board, new THREE.CylinderGeometry(3.5, 4.2, 3, 10), enamel("#ffffff"), lands);
  for (const r of [46, 49, 136]) border(board, r, -78.4, aqua);
  for (const r of [20, 32, 35]) line(board, circle(r, 72).map(([x, z]) => [x, -78.5, z]), gold);
  for (let i = 0; i < 16; i++) {
    const a = i * PI / 8;
    line(board, [[0, -78.5, 0], [cos(a) * 28, -78.5, sin(a) * 28]], milk);
  }
}

export function chip(): THREE.Group {
  const root = new THREE.Group();
  const board = new THREE.Group();
  board.rotation.set(PI / 6, -PI / 4, 0);
  board.scale.set(1.18, 1, 1.18);
  root.add(board);
  const random = dice(3388);
  const layer = (r: number, low: number, high: number, shade: string) => {
    solid(board, new THREE.BoxGeometry(2 * r, high - low, 2 * r), metal(shade, .25), [0, (high + low) / 2, 0]);
    for (let y = low; y < high; y += 6) border(board, r + .3, y, aqua, .75);
    border(board, r, high + .25, aqua);
  };
  layer(146, -78, -47, "#0f645b");
  layer(132, -47, -34, "#0b3439");
  border(board, 131, -33.5, ice);
  border(board, 97, -33.5, aqua, .75);
  border(board, 48, -33.5, aqua);
  layer(122, 60, 78, "#072429");
  border(board, 64, 59.5, aqua);
  border(board, 59, 59.5, milk);
  border(board, 113, 78.5, milk);
  border(board, 119, 78.5, aqua);
  circuitry(board, random);
  processor(board, random);
  halo(board, [0, 12, 130], "#27e7c1", 330, .24);
  for (const [x, z] of [[-122, 122], [122, 122], [122, -122]]) {
    spark(board, [x, 80, z], milk, x === z ? 44 : 54);
  }
  return root;
}

// Index separate parametric surfaces together. Adjacent sheets share a material,
// but never a normal, even at the fold.
function surfaces(count: number, cols: number, rows: number,
                  vertex: (i: number, u: number, v: number) => Point,
                  pigment?: (i: number, u: number, v: number) => THREE.Color) {
  const xyz: number[] = [], colors: number[] = [], indices: number[] = [];
  for (let i = 0; i < count; i++) {
    for (let y = 0; y <= rows; y++) {
      for (let x = 0; x <= cols; x++) {
        const p = xyz.length / 3, u = x / cols, v = y / rows;
        xyz.push(...vertex(i, u, v));
        if (pigment) colors.push(...pigment(i, u, v).toArray());
        if (x && y) indices.push(p - cols - 2, p - cols - 1, p, p - cols - 2, p, p - 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(xyz, 3));
  if (pigment) geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// u runs from binding to fore edge, v from the foot to the head of the book.
// Successive leaves rise, turn in and curl more sharply towards the light.
function leaf(side: number, t: number, u: number, v: number): Point {
  const quad = (a: number, b: number, c: number) =>
    a * (1 - u) ** 2 + 2 * b * (1 - u) * u + c * u ** 2;
  const x = quad(2, 138 + 27 * t - (43 + 31 * t) * v, 256 - 45 * t - 51 * v);
  const y = quad(-186 + 46 * t + 170 * v, -66 + 104 * t + (123 + 29 * t) * v, -124 + 112 * t + 137 * v);
  return [side * x, y, 100 - 243 * v + 32 * t + 8 * sin(PI * u)];
}

function leaves(root: THREE.Group) {
  const layers = 24;
  const edge = (i: number) => i % 2 ? -1 : 1;
  const height = (i: number) => Math.floor(i / 2) / (layers - 1);
  const paper = new THREE.MeshStandardMaterial({
    vertexColors: true, side: THREE.DoubleSide, roughness: .84, emissive: "#180c04", metalness: .24,
  });
  const ochre = new THREE.Color("#874c21"), amber = new THREE.Color("#ffcf78");
  solid(root, surfaces(2 * layers, 40, 6, (i, u, v) => leaf(edge(i), height(i), u, v),
    (i, u) => {
      if (height(i) !== 1) return new THREE.Color("#2b1810");
      return new THREE.Color("#170f0d").lerp(ochre, u).lerp(amber, u ** 10);
    }), paper);

  // Gild the three cut edges of each leaf. Wider strips give the leather
  // boards a continuous gold lip, including on the reverse.
  const gilding = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const copper = new THREE.Color("#d06429"), bright = new THREE.Color(milk);
  for (let k = 0; k < 3; k++) {
    const rim = (i: number, u: number, v: number) => {
      const t = height(i) - v * (i < 2 ? .087 : .013);
      return leaf(edge(i), t, k === 2 ? 1 : u, k === 2 ? u : k);
    };
    solid(root, surfaces(2 * layers, k === 2 ? 6 : 40, 1, rim, (_, u) =>
      k === 2 ? amber : copper.clone().lerp(bright, sin(PI * u * .77))), gilding);
    for (let i = 0; i < layers * 2; i++) {
      line(root, sample(k === 2 ? 6 : 40, u => rim(i, u, 0)), gold, .81);
    }
  }
  const leather = metal("#452014", .12);
  leather.side = THREE.DoubleSide;
  solid(root, surfaces(2, 40, 6, (i, u, v) => leaf(edge(i), -.087, u, v)), leather);
}

function engrave(root: THREE.Group, side: number, random: () => number, stars: Part[]) {
  const page = (u: number, v: number) => leaf(side, 1.006, u, v);
  const cover = (u: number, v: number) => leaf(side, -.096, u, v);
  for (let i = 0; i < 38; i++) {
    const v = .09 + i * .0235;
    line(root, sample(60, u => page(.018 + u * .95, v)), i % 5 ? milk : gold, .82);
  }
  for (let i = 0; i < 85; i++) {
    const r = .45 + random() ** 2 * 1.55;
    stars.push({ at: page(.04 + random() * .91, .03 + random() * .94), scale: [r, r, r] });
  }
  for (const surface of [page, cover]) {
    for (const v of [0, 1]) line(root, sample(60, u => surface(u, v)), milk);
    line(root, sample(8, v => surface(1, v)), milk);
  }
  halo(root, page(.985, .05), gold, 94, .53);
  // A blind-tooled solar medallion, echoed on both covers.
  for (const m of [.055, .075]) {
    for (const h of [m, 1 - m]) {
      line(root, sample(40, u => cover(m + (1 - 2 * m) * u, h)), gold);
      line(root, sample(8, v => cover(h, m + (1 - 2 * m) * v)), gold);
    }
  }
  const polar = (a: number, r: number) => cover(.5 + .36 * r * cos(a), .5 + .295 * r * sin(a));
  for (const r of [.18, .22, .65, .8, .83]) line(root, sample(96, t => polar(t * tau, r)), gold);
  for (let i = 0; i < 64; i++) {
    const a = i * tau / 64;
    line(root, [polar(a, .68), polar(a, i % 4 ? .73 : .8)], gold);
    if (i % 4 === 0) {
      line(root, [polar(a - .15, .22), polar(a, i % 8 ? .55 : 1), polar(a + .15, .22)], milk);
    }
  }
}

function armillary(root: THREE.Group) {
  const globe = new THREE.Group();
  globe.position.set(0, 136, 87);
  root.add(globe);
  solid(globe, new THREE.SphereGeometry(91, 48, 32), new THREE.MeshBasicMaterial({
    color: "#1a100b", transparent: true, opacity: .64, depthWrite: false,
  }));
  const brass = metal("#ed9f46");
  brass.emissiveIntensity = .48;
  const orbit = enamel(milk);
  const meridian = new THREE.TorusGeometry(92, .56, 6, 128);
  for (let i = 0; i < 8; i++) {
    solid(globe, meridian, brass).rotation.set(Math.acos(37 / 92), 0, i * PI / 8, "ZXY");
  }
  solid(globe, new THREE.TorusGeometry(94, 1, 8, 144), enamel(gold));
  const ticks: Point[] = [];
  for (let i = 0; i < 144; i++) {
    const a = tau * i / 144;
    const r = i % 12 ? 91 : 87;
    ticks.push([r * cos(a), r * sin(a), 0], [94 * cos(a), 94 * sin(a), 0]);
  }
  segments(globe, ticks, gold, .85);
  // Tilt the steepest orbit in the opposite direction to clear the open pages.
  for (const [tilt, r, sign] of [[36, 141, -1], [-13, 145, -1], [-62, 149, 1]]) {
    const ring = new THREE.Group();
    ring.rotation.set(sign * Math.acos(46 / 146), 0, tilt * PI / 180, "ZXY");
    globe.add(ring);
    solid(ring, new THREE.TorusGeometry(r, .78, 6, 160), orbit);
    solid(ring, new THREE.SphereGeometry(3.5, 12, 8), orbit, [-r, 0, 0]);
    spark(ring, [-r, 0, 0], milk, 29);
  }
  halo(globe, [0, 0, 0], "#ffae51", 174, .72);
  spark(globe, [0, 0, 0], milk, 119);
}

export function atlas(): THREE.Group {
  const root = new THREE.Group();
  const stars: Part[] = [];
  const random = dice(1618);
  leaves(root);
  for (const side of [-1, 1]) engrave(root, side, random, stars);
  repeat(root, new THREE.IcosahedronGeometry(), enamel(gold), stars);

  const spine = new THREE.Group();
  spine.position.set(0, -55, 10.5);
  spine.rotation.x = -Math.atan2(243, 170);
  root.add(spine);
  const leather = metal("#85451e");
  const rod = new THREE.CylinderGeometry(5, 5, 298, 16);
  solid(spine, rod, leather);
  solid(spine, rod, leather, [0, 0, -61]);
  solid(spine, new THREE.CylinderGeometry(2, 2, 298, 12), enamel(milk), [0, 0, 4]);
  solid(spine, new THREE.BoxGeometry(4, 297, 61), metal("#612816"), [0, 0, -30.5]);
  repeat(spine, new THREE.CylinderGeometry(6, 6, 4, 16), enamel(gold),
    [-144, -125, -75, 0, 75, 125, 144].flatMap(y => [{ at: [0, y, 0] }, { at: [0, y, -61] }]));
  spark(spine, [0, -146, 10], milk, 65);
  halo(root, [0, 67, 10], "#f18026", 440, .26);
  armillary(root);
  return root;
}

const radius = 107;
const barrel = 119;

function shell(upper: boolean) {
  const outline = [new THREE.Vector2(radius, 0)];
  for (let i = 0; i <= 30; i++) {
    const a = PI * i / 60;
    outline.push(new THREE.Vector2(radius * cos(a), (upper ? 1 : -1) * (barrel + radius * sin(a))));
  }
  return new THREE.LatheGeometry(upper ? outline : outline.reverse(), 96);
}

function onShell(a: number, y: number, lift: number): Point {
  const h = Math.max(0, Math.abs(y) - barrel);
  const r = sqrt((radius + lift) ** 2 - h ** 2);
  return [r * sin(a), y, r * cos(a)];
}

function cap(parent: THREE.Group) {
  const dome = shell(true);
  // Paint the two long reflected bands around the barrel, letting them
  // converge to one colour at the pole of the dome.
  const stops = [0, .08, .3, .62, .72, .84, 1];
  const shades = ["#48a5a1", "#19403c", "#248277", "#4ebab5", "#9dffda", "#5abfa7", "#163437"]
    .map(c => new THREE.Color(c));
  const colors: number[] = [];
  const positions = dome.getAttribute("position");
  for (let i = 0; i < positions.count; i++) {
    const t = positions.getX(i) / (2 * radius) + .5;
    const j = stops.findIndex((s, k) => k > 0 && s >= t);
    const f = (t - stops[j - 1]) / (stops[j] - stops[j - 1]);
    colors.push(...shades[j - 1].clone().lerp(shades[j], f).toArray());
  }
  dome.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  solid(parent, dome, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: .32, metalness: .15, emissive: "#0b3a34",
  }));
  const rim = enamel(mint);
  rim.side = THREE.BackSide;
  solid(parent, dome, rim).scale.set(1.014, 1.007, 1.014);
  for (let y = 6; y < 225; y += 3) {
    line(parent, sample(96, t => onShell(t * tau, y, .35)), "#04252a", .76);
  }

  // Curve the porcelain inlay around the cylinder, with a mark on each side.
  const cross = surfaces(6, 18, 1, (i, u, v) => {
    const middle = i % 3 === 0;
    const x = (u - .5) * (middle ? 82 : 13);
    const y = 74 + (middle ? (v - .5) * 13 : (i % 3 === 1 ? 6.5 : -40) + v * 33.5);
    return onShell((i >= 3 ? PI : 0) + x / radius, y, 1.1);
  });
  solid(parent, cross, enamel(milk));
  solid(parent, new THREE.CylinderGeometry(107.5, 106, 6, 96), metal("#236b64"), [0, 1, 0]);
  for (const [r, y] of [[107.5, 3], [107, -2], [101, -3]]) {
    solid(parent, new THREE.TorusGeometry(r, 1, 8, 96), enamel(y === -2 ? ice : mint), [0, y, 0]).rotation.x = PI / 2;
  }
}

function glass(parent: THREE.Group) {
  const jar = shell(false);
  solid(parent, jar, new THREE.MeshBasicMaterial({
    color: "#103535", side: THREE.BackSide, transparent: true, opacity: .73, depthWrite: false,
  })).renderOrder = -1;
  // Orthographic view: the view-space normal gives the grazing angle without
  // an environment map or a separate transmission pass.
  solid(parent, jar, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec3 viewNormal;
      void main() {
        viewNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 viewNormal;
      void main() {
        vec3 n = normalize(viewNormal);
        float rim = pow(1. - clamp(n.z, 0., 1.), 2.);
        float gleam = smoothstep(.90, 1., dot(n, vec3(.52, -.39, .76)));
        vec3 ink = mix(vec3(.017, .24, .225), vec3(.59, 1., .94), min(1., rim * 2. + gleam));
        gl_FragColor = vec4(ink, .085 + .86 * rim + .19 * gleam);
        #include <colorspace_fragment>
      }`,
  })).renderOrder = 1;
}

function pearls(parent: THREE.Group) {
  const random = dice(24601);
  const beads: ScaledPart[] = [];
  // Rejection sample inside the offset cylinder and hemisphere. Keeping a
  // little clearance between spheres preserves dark gaps as the glass turns.
  for (let i = 0; i < 4000 && beads.length < 124; i++) {
    const r = 10 + random() * 3.5;
    const x = (random() - .5) * 190, z = (random() - .5) * 190;
    const y = -r - 6 - random() * 195;
    if (Math.hypot(x, z, Math.max(0, -y - barrel)) > radius - r - 3) continue;
    if (beads.some(({ at: [a, b, c], scale }) =>
      (a - x) ** 2 + (b - y) ** 2 + (c - z) ** 2 < (r + scale[0] + 3) ** 2)) continue;
    beads.push({ at: [x, y, z], scale: [r, r, r], tint: random() > .5 ? "#ffad50" : "#ff973f" });
  }
  // Match the radial washes of the engraved pearls. The highlights stay
  // upper-left in view space as the individual spheres roll into view.
  repeat(parent, new THREE.SphereGeometry(1, 16, 12), new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 viewNormal, amber;
      void main() {
        viewNormal = normalMatrix * normal;
        amber = instanceColor;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 viewNormal, amber;
      void main() {
        float light = dot(normalize(viewNormal), normalize(vec3(-.4, .54, .78)));
        vec3 ink = mix(vec3(.15, .016, .01), amber, smoothstep(-.6, .53, light));
        ink = mix(ink, vec3(1., 1., .87), smoothstep(.51, 1., light));
        gl_FragColor = vec4(ink, 1.);
        #include <colorspace_fragment>
      }`,
  }), beads);
}

function molecules(root: THREE.Group) {
  const joints: Part[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = side * (i % 2 ? 167 : 225);
      const y = side * (i * 68 - 110) + 26;
      const z = -58 + i * 19;
      const node: Point = [x - side * 44, y, z];
      line(root, sample(6, t => [x + 44 * cos(tau * t), y + 44 * sin(tau * t), z - 12 * sin(tau * t)]), mint, .5);
      line(root, circle(6, 24).map(([a, b]) => [node[0] + a, y + b, z]), mint);
      joints.push({ at: node });
    }
  }
  repeat(root, new THREE.IcosahedronGeometry(3, 1), enamel(milk), joints);
}

export function capsule(): THREE.Group {
  const root = new THREE.Group();
  const tube = new THREE.Group();
  tube.rotation.set(-.12, 0, -37 * PI / 180, "ZXY");
  root.add(tube);
  molecules(root);
  cap(tube);
  glass(tube);
  pearls(tube);

  // Fine, tapered glints run continuously from the cap onto the glass.
  for (const right of [false, true]) {
    const streak = (t: number, w: number) => {
      const y = right ? -102 + 289 * t : -176 + 270 * t;
      const turn = right ? .875 - .35 * t ** 10 : -1.02 + .22 * (1 - t) ** 9;
      return onShell(turn + w * (right ? .064 : .037) * sin(PI * t) ** .35, y, 1.9);
    };
    const highlight = surfaces(2, 1, 80, (i, u, v) => {
      const [x, y, z] = streak(v, u - .5);
      return i ? [-x, y, -z] : [x, y, z];
    });
    solid(tube, highlight, enamel(right ? ice : milk));
    spark(tube, streak(right ? .84 : .14, 0), milk, right ? 61 : 48);
  }
  return root;
}
