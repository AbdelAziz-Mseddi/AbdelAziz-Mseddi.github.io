import * as THREE from "three";
import audit from "../../content/audit.json";
import rail from "../../content/rail.json";
import { circle, halo, line, metal, type Point, segments, spark } from "./ink";

const { PI, cos, sin, sqrt } = Math;
const tau = 2 * PI;
const ivory = "#fff4ca";
const gold = "#ffbc7c";
const ice = "#8be1ff";
const teal = "#83c4b4";

function trace(steps: number, at: (t: number) => Point): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => at(i / steps));
}

// Indexed patches share one draw per material. RGBA lets the etched marks
// and their glass travel through the transparent draw queue as one pane.
type Sample = [Point, THREE.Color | string, number?];

class Surface {
  private positions: number[] = [];
  private colors: number[] = [];
  private indices: number[] = [];

  patch(columns: number, rows: number, sample: (u: number, v: number) => Sample) {
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= columns; i++) {
        const [p, tint, opacity = 1] = sample(i / columns, j / rows);
        const c = typeof tint === "string" ? new THREE.Color(tint) : tint;
        const last = this.positions.length / 3;
        this.positions.push(...p);
        this.colors.push(c.r, c.g, c.b, opacity);
        if (i && j) {
          const first = last - columns - 2;
          this.indices.push(first, first + 1, last, first, last, last - 1);
        }
      }
    }
  }

  mount(parent: THREE.Group, material: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 4));
    geometry.setIndex(this.indices);
    if (material instanceof THREE.MeshStandardMaterial) geometry.computeVertexNormals();
    material.vertexColors = true;
    material.side = THREE.DoubleSide;
    material.forceSinglePass = true;
    const mesh = new THREE.Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  }
}

function glassPane(cells: number[], index: number) {
  const pane = new Surface();
  const flag = cells.includes(-1);
  let seed = 706 + index;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

  // Smoked amber with two oblique reflections across opposite corners.
  const base = new THREE.Color(flag ? "#720e08" : "#170e13");
  const copper = new THREE.Color(flag ? "#ff3612" : "#e26e33");
  const gleam = new THREE.Color(ivory);
  pane.patch(42, 28, (u, v) => {
    const t = .9 * u + .44 * v - .17;
    const warm = Math.exp(-((t - .045) ** 2) * 82) + Math.exp(-((t - 1.06) ** 2) * 120);
    const white = Math.exp(-((t + .01) ** 2) * 620);
    const color = base.clone().lerp(copper, warm * (flag ? .24 : .66)).lerp(gleam, white * (flag ? .08 : .67));
    return [[254 * u - 127, 260 * v - 130, 0], color, flag ? .73 : .31 + .19 * t + white * .43];
  });

  const rule = (x: number, y: number, w: number, h: number, tint: string, opacity: number) =>
    pane.patch(1, 1, (u, v) => [[x + w * u, y + h * v, 0], tint, opacity]);

  for (let j = 0; j < 36; j++) {
    rule(-110, 103 - j * 5.8, 22 + random() * 164, .72, "#ffd39d", .12 + random() * .24);
  }
  const spectrum = ["#ffe4b5", "#ff994e", "#f47129"];
  cells.forEach((val, i) => {
    const x = (i - 2.5) * 30;
    const tone = val < 0 ? "#ff3419" : spectrum[i % 3];
    rule(x, -103, 1.1, 206, gold, .47);
    for (let j = 0; j < 36; j++) {
      const h = 5 + random() ** 3 * 85;
      rule(x + (random() - .5) * 17, -h, .85, h * 2, tone, val ? .19 : .025);
    }
    const r = val ? 4.9 : 1.9;
    pane.patch(16, 1, (u, v) => [
      [x + r * 1.35 * cos(u * tau) * v, r * sin(u * tau) * v, 0], val < 0 ? "#ff2306" : ivory,
    ]);
  });

  // A burnished bevel, two nested hairlines and a graduated left edge.
  for (const side of [-1, 1]) {
    for (const vertical of [false, true]) {
      const edge = (u: number, inset: number, z: number): Point => {
        const t = 2 * u - 1;
        return [(vertical ? side : t) * (127 - inset), (vertical ? t : side) * (130 - inset), z];
      };
      pane.patch(14, 1, (u, v) => [
        edge(u, 0, (v - .5) * 2.8), flag ? "#ff3210" : v ? "#ffbf86" : "#b3562a", flag ? .98 : .62,
      ]);
      for (const [inset, width, alpha] of [[0, flag ? 3.4 : 1.8, 1], [4, 1, .79], [10, 1, .63]]) {
        pane.patch(20, 1, (u, v) => {
          const sheen = .5 + .45 * sin(9 * u + side);
          const tint = flag ? "#ff4a1c" : copper.clone().lerp(gleam, sheen);
          return [edge(u, inset + width * v, 0), tint, alpha];
        });
      }
    }
  }
  for (let j = 0; j < 92; j++) {
    rule(-133, 127 - j * 2.79, j % 8 ? 6 : 15, .84, gold, .8);
  }
  return pane;
}

export function audito(): THREE.Group {
  const root = new THREE.Group();
  // Stagger the panes along the beam. This projects to the plate's
  // 28° shear and 32 : 13.1 spacing before the final fit to the dial.
  root.rotation.set(.485, -.851, 0);
  root.scale.setScalar(.91);
  const step = new THREE.Vector3(-8.65, -6.06, 34.97);
  const onAxis = (n: number): Point => [step.x * n, step.y * n, step.z * n];
  const glass = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
  audit.repositories.forEach(({ name, cells }, i) => {
    const [x, y, z] = onAxis(6.5 - i);
    const mesh = glassPane(cells, i).mount(root, glass);
    mesh.position.set(x, y, z);
    mesh.name = name;
    const tip: Point = [x - 127, y + 130, z];
    const flag = cells.includes(-1);
    halo(root, tip, flag ? "#ff2505" : "#ff7425", flag ? 165 : 86, flag ? .92 : .55);
    if (i % 3 === 1) spark(root, tip, ivory, 45);
    if (flag) halo(root, [x - 127, y + 64, z], "#ff2307", 128, .54);
  });

  for (const [radius, color, opacity] of [
    [6, "#ff6515", .14], [2.1, "#ff7721", .44], [.75, "#fff4bd", .98],
  ] as const) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 680, 12),
      new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), step.clone().normalize());
    beam.renderOrder = 2;
    root.add(beam);
  }
  halo(root, onAxis(6.5), "#ff8525", 183, .76);
  spark(root, onAxis(6.5), "#ffedbd", 104);
  spark(root, onAxis(-2.55), "#ffbb65", 39);
  return root;
}

// Schematic positions from tools/exhibits.cjs, in rail.points order.
// Coordinates in the data file use a different layout from the plate.
const chart = [
  [388,236],[304,148],[205,210],[205,274],[324,274],
  [513,201],[100,273],[112,161],[235,330],[223,95],
  [412,145],[380,185],[493,94],[112,92],[329,83],
  [452,289],[131,217],[178,155],[160,296],[389,53],
  [420,17],[516,284],[576,87],[34,274],[42,120],
  [40,312],[37,85],[527,318],[546,39],[65,220],
  [482,359],[450,352],[60,46],[414,348],[606,202],
  [31,163],[498,20],[94,21],[131,19],[380,333],
  [89,347],[172,37],[592,151],[374,298],[80,189],
  [56,184],[185,75],[140,333],[592,248],[171,119],
];

function elevation(x: number, z: number) {
  const u = (400 + x / .77) / 75;
  const v = (140 + z * .61) / 50;
  const basin = 52 * Math.exp(-((75 * u - 140) ** 2 + (50 * v - 120) ** 2) / 16000);
  return -27 - .72 * (
    10 * sin(.8 * u + .51 * v) + 16 * cos(1.4 * u - .45 * v) +
    4 * sin(2.3 * v + .5 * u) + 2 * sin(3 * u + v) + basin
  );
}

function relief(root: THREE.Group) {
  const terrain = new Surface();
  const rows = 132;
  const cols = 112;
  const at = (u: number, v: number): Point => {
    const z = (v * 2 - 1) * 228;
    const x = (u * 2 - 1) * 270 * (1 - (z / 229) ** 4) ** .25;
    return [x, elevation(x, z), z];
  };
  const navy = new THREE.Color("#020818");
  const ridge = new THREE.Color("#0c3050");
  terrain.patch(cols, rows, (u, v) => {
    const p = at(u, v);
    return [p, navy.clone().lerp(ridge, Math.exp(p[1] / 22))];
  });
  const material = new THREE.MeshBasicMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  terrain.mount(root, material);
  for (let j = 0; j <= rows; j++) {
    line(root, trace(cols, u => at(u, j / rows)), "#6dc2fc", j % 12 ? .28 : .44);
  }
  for (const side of [0, 1]) {
    line(root, trace(rows, v => at(side, v)), ice, .52);
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      const [x, y, z] = at(side, v);
      segments(root, [[x, y, z], [x + (2 * side - 1) * (j % 12 ? 2 : 6), y, z]], ice, .52);
    }
  }
}

type Instance = { matrix: THREE.Matrix4; color: string };

function instances(root: THREE.Group, geometry: THREE.BufferGeometry, items: Instance[], glow = false) {
  const material = new THREE.MeshBasicMaterial(glow ? {
    transparent: true, depthWrite: false, opacity: .14, blending: THREE.AdditiveBlending,
  } : {});
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  items.forEach(({ matrix, color }, i) => {
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, new THREE.Color(color));
  });
  root.add(mesh);
}

function shaft(a: Point, b: Point, radius: number, color: string): Instance {
  const delta = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  const middle = new THREE.Vector3(...a).addScaledVector(delta, .5);
  const size = new THREE.Vector3(radius, delta.length(), radius);
  const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return { matrix: new THREE.Matrix4().compose(middle, rotation, size), color };
}

export function qrail(): THREE.Group {
  const root = new THREE.Group();
  const pitch = .65;
  const yaw = .21;
  root.rotation.set(pitch, yaw, 0);
  relief(root);

  // Invert the drawing's projection onto a level plane over the relief.
  const stations = chart.map(([x, y]): Point => {
    const u = .77 * ((x - 318) * 1.04 + (y - 185) * .37);
    const v = .77 * ((y - 185) * .8 - (x - 318) * .21) / sin(pitch);
    return [u * cos(yaw) - v * sin(yaw), 18, u * sin(yaw) + v * cos(yaw)];
  });
  const forest = rail.points.findIndex(([name]) => name === "Forest Station");
  const degree = stations.map(() => 0);
  const rails: Instance[] = [];
  const beads: Instance[] = [];
  const glows: Instance[] = [];
  const raised = ([x, y, z]: Point): Point => [x, y + 1.2, z];
  for (const [a, b] of rail.edges) {
    degree[a]++;
    degree[b]++;
    const focus = a === forest || b === forest;
    const start = stations[a], end = stations[b];
    const tint = focus ? "#ffab60" : "#86d9ff";
    rails.push(shaft(start, end, focus ? 1.28 : 1.02, tint));
    glows.push(shaft(start, end, 3.8, focus ? "#ff731c" : "#389bff"));
    segments(root, [raised(start), raised(end)], focus ? ivory : "#edffff", .78);

    // Trace the network on the reverse of the relief as well.
    line(root, trace(32, t => {
      const x = start[0] + (end[0] - start[0]) * t;
      const z = start[2] + (end[2] - start[2]) * t;
      return [x, elevation(x, z) - 1.2, z];
    }), tint, .86);
  }

  function bead(center: Point, r: number, color: string) {
    beads.push({ matrix: new THREE.Matrix4().makeScale(r, r, r).setPosition(...center), color });
  }
  stations.forEach((center, i) => {
    const [x, y, z] = center;
    const n = degree[i], focus = i === forest;
    const color = focus ? "#ffae67" : ice;
    const radius = focus ? 6.8 : 1.35 + .65 * n;
    const top: Point = [x, y + (focus ? 83 : 12 + n * 5), z];
    const foot: Point = [x, elevation(x, z), z];
    const ring = (r: number) => circle(r, 36).map(([u, v]): Point => [x + u, y, z + v]);
    line(root, ring(radius * 2.47), color, .96);
    if (n > 4) line(root, ring(radius * 2.9), color, .46);
    segments(root, [foot, center], color, .19);
    rails.push(shaft(center, top, focus ? .98 : .54, color));
    bead(foot, .92, color);
    bead(center, radius, color);
    bead(top, Math.max(1.38, radius * .69), focus ? ivory : "#f7feff");
    halo(root, center, "#138fff", 66 + radius * 4, .6);
    if (n > 4) spark(root, top, focus ? "#ffb76e" : "#68c1fa", focus ? 61 : 35);
    if (n > 1) halo(root, top, focus ? "#ff7e24" : "#219efe", radius * 10, .54);
  });
  instances(root, new THREE.CylinderGeometry(1, 1, 1, 8, 1, true), rails);
  instances(root, new THREE.CylinderGeometry(1, 1, 1, 8, 1, true), glows, true);
  instances(root, new THREE.SphereGeometry(1, 12, 8), beads);
  return root;
}

// The arcade narrows in depth as well as in elevation. With an orthographic
// lens this preserves the vanishing point of the original courtyard.
const courtyardY = -142;
const tilt = .47;
const sun: Point = [19, -42, -191];

function arcades(root: THREE.Group) {
  const masonry = new Surface();
  const lining = new Surface();
  const stone = new THREE.Color("#659e92");
  const shade = new THREE.Color("#06191f");
  const reveal = new THREE.Color("#235560");
  const amber = new THREE.Color("#ffad69");
  const spring = 217, height = 323, depth = 11;
  const archX = (t: number, r: number) => -r * cos(t * PI);
  const archY = (t: number, r: number) => spring + r * 1.4 * sin(t * PI);

  for (const hand of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const s = 1 / (1 + k * .45);
      const at = (x: number, y: number, z: number): Point => [
        hand * s * (190 + .8 * x + .6 * z),
        courtyardY + s * y,
        -154 + s * (220 - .6 * x + .8 * z),
      ];
      const stoneAt = (y: number) => shade.clone().lerp(stone, (1 - y / height) ** 2.3);
      const inner = (x: number, y: number, z: number): Sample => [
        at(x, y, z), reveal.clone().lerp(amber, (.55 - z / 28) * (1 - y / 415)),
      ];

      // Vault, two jambs and the exposed ends of the lintel.
      lining.patch(44, 3, (u, v) => inner(archX(u, 42), archY(u, 42), depth * (2 * v - 1)));
      for (const side of [-1, 1]) {
        lining.patch(3, 4, (u, v) => inner(side * 42, spring * v, depth * (2 * u - 1)));
        masonry.patch(1, 8, (u, v) => [
          at(side * 62, height * v, depth * (2 * u - 1)), stoneAt(height * v).multiplyScalar(.52),
        ]);
        for (let j = -2; j <= 2; j++) {
          line(root, [at(side * 62.2, 1, 3.8 * j), at(side * 62.2, height, 3.8 * j)], teal, .45);
        }
      }
      masonry.patch(1, 1, (u, v) => [at(124 * u - 62, height, depth * (2 * v - 1)), "#14454b"]);
      for (let j = -15; j <= 15; j++) {
        const h = height + .32;
        segments(root, [at(j * 4, h, -10), at(j * 4, h, j % 5 ? -3 : 10)], teal, .45);
      }

      for (const face of [-1, 1]) {
        const z = face * depth;
        const detail = (x: number, y: number) => at(x, y, z + face * .46);
        for (const side of [-1, 1]) {
          masonry.patch(1, 12, (u, v) => [at(side * (42 + u * 20), height * v, z), stoneAt(height * v)]);
          for (const h of [3, 8, spring - 3, spring, spring + 3]) {
            line(root, [detail(side * 42, h), detail(side * 62, h)], gold, .46);
          }
        }
        masonry.patch(44, 4, (u, v) => {
          const y = height - (1 - v) * (height - archY(u, 42));
          return [at(archX(u, 42), y, z), stoneAt(y)];
        });

        // Gilt leading edge, chased archivolt and cut marks on the voussoirs.
        lining.patch(1, 1, (u, v) => [detail(-62 + 1.8 * u, height * v), "#ffcc8e"]);
        lining.patch(1, 1, (u, v) => [detail(124 * u - 62, height - 1.65 * v), "#ffd292"]);
        line(root, [detail(-62, 0), detail(-62, height), detail(62, height)], "#ffd292", .97);
        line(root, [detail(62, height), detail(62, 0)], teal, .73);
        for (let j = 0; j < 6; j++) {
          const r = 42 + j * 2.5;
          const arc = trace(44, t => detail(archX(t, r), archY(t, r)));
          line(root, [detail(-r, 0), ...arc, detail(r, 0)], "#edc590", j === 0 ? .94 : .57);
        }
        for (let j = 0; j <= 40; j++) {
          const t = j / 40;
          const edge = (r: number) => at(archX(t, r), archY(t, r), z + face * .68);
          segments(root, [edge(42), edge(56)], "#05141b", .92);
        }
        for (let j = 0; j < 19; j++) {
          const y = height - 4 - j * 2;
          line(root, [detail(-61, y), detail(61, y)], "#6caaa7", .57);
        }
      }
    }
  }
  const material = metal("#ffffff", .12);
  material.emissive.set("#071d23");
  material.emissiveIntensity = .72;
  material.roughness = .7;
  masonry.mount(root, material);
  lining.mount(root, new THREE.MeshBasicMaterial());
}

function courtyard(root: THREE.Group) {
  const floor = new Surface();
  const radius = 256;
  const y = courtyardY;
  const near = new THREE.Color("#031018");
  const middle = new THREE.Color("#194547");
  const far = new THREE.Color("#ff8d49");
  const polar = (u: number, r: number, h: number): Point => [r * cos(u * tau), h, r * sin(u * tau)];
  floor.patch(128, 28, (u, v) => {
    const p = polar(u, radius * v, y);
    const shade = near.clone().lerp(middle, .55 - p[2] / 600);
    const distance = Math.hypot((p[0] - sun[0]) * .56, p[2] - sun[2]);
    return [p, shade.lerp(far, Math.exp(-((distance / 114) ** 2)))];
  });
  floor.mount(root, new THREE.MeshBasicMaterial());

  // Converging brass joints clipped to the circular paving.
  const r = radius - 7;
  for (let i = -21; i <= 21; i++) {
    const m = i * .09;
    const b = sun[0] + m * r;
    const d = sqrt((1 + m * m) * r * r - b * b);
    const end = (sign: number): Point => {
      const z = (sign * d - m * b) / (1 + m * m);
      return [b + m * z, y + .46, z];
    };
    line(root, [end(-1), end(1)], "#ffb072", .52);
  }
  for (let i = 1; i < 32; i++) {
    const z = r * (2 * (i / 32) ** 1.6 - 1);
    const x = sqrt(r * r - z * z);
    line(root, [[-x, y + .46, z], [x, y + .46, z]], "#ffb072", .52);
  }

  // Leave the top open so only the inlaid pavement occupies that plane.
  const enamel = metal("#143942");
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius - 7, 16, 128, 1, true), enamel);
  const back = new THREE.Mesh(new THREE.CircleGeometry(radius - 7, 128), enamel);
  rim.position.y = y - 8;
  back.rotation.x = PI / 2;
  back.position.y = y - 16;
  root.add(rim, back);
  for (const h of [0, 3, 12, 16]) {
    line(root, trace(128, u => polar(u, radius - h * 7 / 16 + .34, y - h)), gold, .87);
  }
  for (let j = 0; j < 288; j++) {
    const t = j / 288;
    segments(root, [polar(t, 255, y - 3), polar(t, 251.3, y - 12)], teal, .56);
  }
  // An engraved solar rosette under the plinth.
  for (const r of [29, 33, 89, 92, 222, 226, 242]) {
    line(root, trace(128, u => polar(u, r, y - 16.5)), gold, .7);
  }
  for (let j = 0; j < 36; j++) {
    const t = j / 36;
    for (const side of [-1, 1]) {
      line(root, trace(24, u => polar(t + side * .032 * sin(PI * u), 33 + u * 189, y - 16.5)), gold, .7);
    }
  }
}

function engravedSun(root: THREE.Group) {
  const orb = new THREE.Group();
  orb.position.set(...sun);
  orb.rotation.x = -tilt;
  root.add(orb);
  const sphere = new Surface();
  const top = new THREE.Color("#fff7bd");
  const mid = new THREE.Color("#ffa04e");
  const low = new THREE.Color("#e75023");
  const umber = new THREE.Color("#5b160e");
  const latitude = (u: number, y: number): Point => {
    const r = sqrt(10000 - y * y);
    return [r * cos(tau * u), y, r * sin(tau * u)];
  };
  const color = (y: number) => mid.clone().lerp(y < 0 ? low : top, Math.abs(y) / 100);
  sphere.patch(96, 24, (u, v) => {
    const y = 100 * cos(Math.acos(.32) * v);
    return [latitude(u, y), color(y)];
  });
  // Widen the dark bands at successive latitudes toward the lower limb.
  for (let i = 0; i < 60; i++) {
    const y = 32 - 2.2 * i;
    const cut = y - .1 - i * .023;
    sphere.patch(96, 1, (u, v) => [latitude(u, v ? cut : y), color(y).lerp(umber, .76)]);
    sphere.patch(96, 1, (u, v) => [latitude(u, v ? Math.max(-100, y - 2.2) : cut), color(y)]);
  }
  sphere.mount(orb, new THREE.MeshBasicMaterial());
  halo(orb, [0, 0, 0], "#ff6626", 524, .93);
  for (let i = -24; i <= 24; i++) {
    const a = i * .0445;
    const ray = (r: number): Point => [r * sin(a), r * cos(a), 0];
    line(orb, [ray(106), ray(i % 4 ? 116 : 133)], "#ffcb84", i % 4 ? .52 : .9);
  }
  spark(orb, [76, 112, 0], "#ffdf9a", 36);
}

export function insativity(): THREE.Group {
  const root = new THREE.Group();
  root.rotation.x = tilt;
  courtyard(root);
  arcades(root);
  engravedSun(root);
  return root;
}
