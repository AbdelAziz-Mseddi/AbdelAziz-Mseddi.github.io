import * as THREE from "three";
import { circle, halo, line, metal, segments, spark, type Point } from "./ink";

const { abs, cos, exp, PI, sin, sqrt } = Math;
const tau = 2 * PI;
const ivory = "#fff2ce";
const teal = "#78eeef";
const copper = "#ffab5c";

function sequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function samples(n: number, point: (t: number) => Point): Point[] {
  return Array.from({ length: n + 1 }, (_, i) => point(i / n));
}

function gradient(...colors: string[]) {
  const stops = colors.map(c => new THREE.Color(c));
  return (t: number) => {
    const p = THREE.MathUtils.clamp(t, 0, 1) * (stops.length - 1);
    const i = Math.min(Math.floor(p), stops.length - 2);
    return stops[i].clone().lerp(stops[i + 1], p - i);
  };
}

function mesh(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, at: Point = [0, 0, 0]) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(...at);
  parent.add(object);
  return object;
}

type Block = [center: Point, size: Point, color: string | THREE.Color, angle?: number];

function blocks(parent: THREE.Object3D, pieces: Block[], lit = false) {
  const material = lit
    ? new THREE.MeshStandardMaterial({ emissive: "#040b10", roughness: .52, metalness: .18 })
    : new THREE.MeshBasicMaterial();
  const batch = new THREE.InstancedMesh(new THREE.BoxGeometry(), material, pieces.length);
  const transform = new THREE.Object3D();
  pieces.forEach(([center, size, color, angle = 0], i) => {
    transform.position.set(...center);
    transform.scale.set(...size);
    transform.rotation.z = angle;
    transform.updateMatrix();
    batch.setMatrixAt(i, transform.matrix);
    batch.setColorAt(i, new THREE.Color(color));
  });
  parent.add(batch);
}

function wire(parent: THREE.Object3D, points: Point[], radius: number, color: string, opacity = 1) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const tube = new THREE.TubeGeometry(curve, points.length - 1, radius, 6);
  mesh(parent, tube, new THREE.MeshBasicMaterial({
    color, opacity, transparent: opacity < 1, depthWrite: opacity === 1,
    blending: opacity < 1 ? THREE.AdditiveBlending : THREE.NormalBlending,
  }));
}

// The grid keeps the plate coordinates as UVs even where the relief folds back on itself.
function grid(
  columns: number, rows: number,
  point: (u: number, v: number) => Point,
  tint: (u: number, v: number) => THREE.Color,
) {
  const count = (columns + 1) * (rows + 1);
  const positions = new Float32Array(count * 3), colors = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const indices = new Uint16Array(columns * rows * 6);
  let index = 0;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const u = i / columns, v = j / rows, a = j * (columns + 1) + i;
      positions.set(point(u, v), a * 3);
      tint(u, v).toArray(colors, a * 3);
      uv[a * 2] = u;
      uv[a * 2 + 1] = v;
      if (i && j) {
        const b = a - columns - 1;
        indices.set([b - 1, b, a, b - 1, a, a - 1], index);
        index += 6;
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

function painted() {
  return new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
}

// Filter the hatching over the pixel footprint. At grazing angles several strokes
// can land in a single pixel, in which case only their mean coverage is visible.
function engraved(fragment: string) {
  const varyings = `
    varying vec2 st;
    varying vec3 ink;
    varying vec3 p;
  `;
  return new THREE.ShaderMaterial({
    vertexColors: true, side: THREE.DoubleSide,
    vertexShader: varyings + `
      void main() {
        st = uv;
        ink = color;
        p = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: varyings + `
      float rule(float value, float width) {
        float footprint = max(.0001, fwidth(value));
        float d = abs(fract(value + .5) - .5);
        float coverage = clamp((.5 * (width + footprint) - d) / footprint, 0., min(1., width / footprint));
        return mix(coverage, width, smoothstep(.55, 1.1, footprint));
      }
      void main() {
        ${fragment}
        gl_FragColor = vec4(rgb, 1.);
        #include <colorspace_fragment>
      }
    `,
  });
}

function sun(parent: THREE.Group, center: Point, radius: number) {
  const dusk = gradient("#ab3028", "#ef4923", "#ff7933", "#ffb557", "#ffdf7c", "#fffaa0", "#fffde4");
  const orb = grid(80, 48, (u, v) => {
    const r = radius * sin(PI * v);
    return [r * sin(tau * u), -radius * cos(PI * v), .56 * r * cos(tau * u)];
  }, (u, v) => dusk(.5 - .5 * cos(PI * v) - .06 * sin(tau * u) * sin(PI * v)));
  mesh(parent, orb, engraved(`
    float row = (64. - p.y) / 3.9;
    float bands = rule(row, clamp(.06 + .009 * row, 0., .49)) * smoothstep(-2., 3., row);
    vec3 rgb = mix(ink, vec3(.125, .021, .018), .85 * bands);
  `), center);
  const [x, y, z] = center;
  halo(parent, [x, y, z], "#ff6722", radius * 4.7, .85);
  halo(parent, [x - 13, y + radius * .78, z + radius * .47], "#fff1a1", 126, .48);
}

function speedometer(parent: THREE.Group) {
  const dial = new THREE.Group();
  parent.add(dial);
  dial.position.set(0, -4, -97);
  const marks: Block[] = [];
  for (let i = 0; i < 124; i++) {
    const a = (i - 62) * PI / 90;
    const h = i % 10 === 0 ? 29 : i % 5 === 0 ? 17 : 9;
    const r = 267 - h / 2;
    marks.push([[r * sin(a), r * cos(a), 0], [i % 5 ? 1.65 : 2.2, h, 3], i > 90 ? "#ff6948" : ivory, -a]);
  }
  blocks(dial, marks);
  const start = -34 * PI / 180;
  const span = PI - start * 2;
  const brass = metal("#b56434", .48);
  mesh(dial, new THREE.TorusGeometry(239, 2, 8, 160, span), brass).rotation.z = start;
  mesh(dial, new THREE.TorusGeometry(267, 1.3, 8, 160, span), brass, [0, 0, -2]).rotation.z = start;
  for (const z of [-2, 2]) {
    line(dial, samples(160, t => [239 * cos(start + span * t), 239 * sin(start + span * t), z]), copper);
  }
}

function valley(parent: THREE.Group) {
  const random = sequence(5521);
  const columns = 152;
  const earth = ["#9c4931", "#713329", "#46232a", "#2e1920", "#1c1219"];
  // Each transverse section runs down the sunward ridge, over four more
  // ridges and back underneath. The two ends pinch shut at the dial.
  const sections = Array.from({ length: columns + 1 }, (_, i) => {
    const t = i / columns, s = 2 * t - 1;
    const taper = sqrt(1 - s ** 8);
    const x = 268 * s, base = -28 + 104 * s ** 4;
    const point = (y: number, z: number): Point => [x, base + taper * (y - base), taper * (z + 6 * sin(t * 13))];
    const rows: Point[] = [];
    for (let k = 0; k < 5; k++) {
      const rise = 204 * s * s * (.53 + sin(t * 21 + k) * .24 + .13 * cos(t * 33));
      const crest = 5 - 22 * k + rise - 10 * sin(t * 45 + k * 9) - random() * 8;
      const z = -90 + k * 30;
      rows.push(point(crest, z), point(crest - 31 - random() * 5, z + 19));
    }
    const floor = Math.min(point(-145 + 97 * s * s, 0)[1], ...rows.map(p => p[1] - 4 * taper));
    rows.push([x, floor, 42 * taper], [x, floor + 6 * taper, -72 * taper], point(-98 + 82 * s * s, -100), rows[0]);
    return rows;
  });
  const layers = sections[0].length - 1;
  const rock = grid(columns, layers,
    (u, v) => sections[Math.round(u * columns)][Math.round(v * layers)],
    (_, v) => {
      const row = Math.round(v * layers);
      const color = new THREE.Color(earth[Math.floor(row / 2)] ?? "#180f17");
      return color.multiplyScalar(row % 2 ? .52 : 1);
    });
  const coating = painted();
  coating.polygonOffset = true;
  coating.polygonOffsetUnits = 2;
  coating.polygonOffsetFactor = 1;
  mesh(parent, rock, coating);
  for (let k = 0; k < 5; k++) {
    const edge = 2 * k;
    line(parent, sections.map(row => row[edge]), k < 2 ? "#ff9e53" : "#b87a70", .86);
    for (let j = 1; j <= 9; j++) {
      line(parent, sections.map(row => {
        const [x, y, z] = row[edge], [, y2, z2] = row[edge + 1];
        return [x, y + (y2 - y) * j / 12, z + (z2 - z) * j / 12 + .45];
      }), "#ffb76e", .21);
    }
  }
  for (const i of [10, 11, 12]) line(parent, sections.map(row => row[i]), "#ca734e", .64);
  for (let j = 1; j < 23; j++) {
    line(parent, sections.map(row => {
      const [x, y, z] = row[0], [, y2, z2] = row[12];
      return [x, y + (y2 - y) * j / 23, z + (z2 - z) * j / 23 - .65];
    }), copper, j % 5 ? .2 : .48);
  }
}

function motorway(parent: THREE.Group) {
  // The S bends and expanding road width are the perspective already in
  // the original drawing. The road also travels 180 units towards the eye.
  function road(t: number, side: number, lift = 0): Point {
    const x = -7 + sin(11 * t - 1.7) * (30 + 96 * t);
    const width = 3 + 132 * t * t;
    const y = 1 - 238 * t * t - 18 * t ** 8 * (1 - side * side);
    // Carry the deck forward over the nearest ridgeline at the hairpin.
    const z = -72 + 180 * t + 24 * sin(PI * t) ** 2;
    return [x + width * side, y + lift, z + lift];
  }
  const n = 224, columns = 28;
  const palette = gradient("#ffb770", "#ff6829", "#eb4e21", "#aa5034", "#729dbd", "#678fb2", "#435770", "#ff6532");
  const deck = grid(columns, n, (u, t) => road(t, 2 * u - 1), u => palette(u));
  // Give the broken centre stripe a constant interval along the bends.
  const uv = deck.getAttribute("uv");
  let length = 0;
  for (let j = 0; j <= n; j++) {
    if (j) length += new THREE.Vector3(...road(j / n, 0)).distanceTo(new THREE.Vector3(...road((j - 1) / n, 0)));
    for (let i = 0; i <= columns; i++) uv.setY(j * (columns + 1) + i, length);
  }
  mesh(parent, deck, engraved(`
    float stripe = rule(st.x * 55., .145);
    float fine = rule(st.x * 55. / 8., .042);
    float fade = smoothstep(-245., -25., p.y);
    float edge = min(st.x, 1. - st.x);
    float glow = exp(-edge * 39.) + .74 * exp(-abs(edge - .066) * 60.);
    vec3 rgb = vec3(.006, .004, .009) + ink * (.009 + .29 * stripe + .13 * fine + .046 * fade * fade);
    rgb += mix(vec3(1., .45, .14), vec3(1., .104, .01), step(.5, st.x)) * glow * (.42 + fade);
    float halfWidth = 3. + 132. * (1. - p.y) / 238.;
    float d = abs(st.x - .5) * 2. * halfWidth;
    float aa = max(fwidth(d), .25);
    float dash = rule(st.y / 19., .47) * (1. - smoothstep(1.3 - aa * .5, 1.3 + aa * .5, d));
    rgb = mix(rgb, vec3(1., .73, .29), dash);
  `));

  const rim = gradient("#4b2320", "#140e16", "#38212a");
  const underside = grid(columns + 2, n, (u, t) => {
    const side = THREE.MathUtils.clamp((2 * u - 1) * (columns + 2) / columns, -1, 1);
    return road(t, side, (u === 0 || u === 1) ? 0 : -2 - 4 * t);
  }, u => rim(u));
  mesh(parent, underside, painted());
  for (const end of [0, 1]) {
    mesh(parent, grid(columns, 1, (u, v) => road(end, u * 2 - 1, -(2 + end * 4) * v), (_, v) => rim(v)), painted());
    line(parent, samples(columns, u => road(end, u * 2 - 1, .25)), copper, .76);
  }
  for (const sign of [-1, 1]) {
    const color = sign < 0 ? "#ffe4b0" : "#ff772d";
    for (const side of [sign, sign * .868]) {
      const points = samples(144, t => road(t, side, .4));
      wire(parent, points, 1.08, color);
      wire(parent, points, 3.5, color, .13);
      line(parent, points.map(([x, y, z]) => [x, y + .8, z + .82]), ivory, .89);
    }
    line(parent, samples(n, t => road(t, sign, -2 - t * 4)), copper, .76);
    for (let i = 0; i < 6; i++) {
      line(parent, samples(n, t => road(t, sign * (i + .5) / 6, -2.3 - 4 * t)), color, .32);
    }
  }
  const horizon = road(0, 0, 3);
  halo(parent, horizon, "#ff862d", 120);
  spark(parent, horizon, ivory, 64);
}

export function drive(): THREE.Group {
  const group = new THREE.Group();
  sun(group, [0, 6, -172], 127);
  speedometer(group);
  valley(group);
  motorway(group);
  spark(group, [202, 94, -42], ivory, 40);
  return group;
}

const shore = -80;

function waterfront(parent: THREE.Group, random: () => number) {
  const rx = 269, offset = 19;
  // Leave room behind the towers for the setting sun and give the water
  // a broad foreground for the reflections.
  const depth = (s: number) => 176 * s + 51 * s * s;
  const sea = gradient("#07111a", "#0a2530", "#124053", "#2c859a", "#17526c", "#0a2536", "#060b12");
  const disk = grid(88, 48, (u, v) => {
    const r = sqrt(v);
    return [rx * r * cos(tau * u), shore, offset + depth(r * sin(tau * u))];
  }, (u, v) => sea(.5 + .5 * sqrt(v) * sin(tau * u)));
  mesh(parent, disk, painted());

  // A turned elliptical bezel encloses the water. The underside carries its
  // own concentric graduations so that the model can be turned right over.
  const base = new THREE.CylinderGeometry(1, .955, 14, 128);
  const vertices = base.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) {
    vertices.setX(i, rx * vertices.getX(i));
    vertices.setZ(i, depth(vertices.getZ(i)));
  }
  base.computeVertexNormals();
  mesh(parent, base, metal("#123141"), [0, shore - 7.1, offset]);
  function rim(t: number, r: number, y: number): Point {
    return [rx * r * cos(tau * t), shore + y, offset + depth(r * sin(tau * t))];
  }
  for (const [r, y] of [[1, .2], [.984, -6], [.956, -14.3], [.88, -14.3], [.55, -14.3], [.53, -14.3], [.14, -14.3]]) {
    line(parent, samples(160, t => rim(t, r, y)), r > .9 ? teal : copper, .65);
  }
  for (let i = 0; i < 180; i++) {
    const t = i / 180;
    segments(parent, [rim(t, .875, -14.3), rim(t, i % 15 ? .85 : .555, -14.3)], teal, .44);
  }

  const glints: Block[] = [];
  for (let i = 0; i < 1150; i++) {
    const s = random() * 2 - 1, edge = rx * sqrt(1 - s * s);
    const z = offset + depth(s);
    const w = Math.min(2 + 29 * random() ** 2, edge);
    const x = (2 * random() - 1) * (edge - w / 2);
    const gold = abs(x + 10) < 19 + random() * 63;
    const c = new THREE.Color(gold ? copper : teal);
    c.multiplyScalar((.14 + random() * .85) * (1 - .96 * s * s));
    glints.push([[x, shore + .17, z], [w, .16, .55 + 1.9 * random()], c]);
  }
  blocks(parent, glints);
}

function cupola(parent: THREE.Group, x: number, y: number, z: number, r: number): Point {
  const dome = new THREE.SphereGeometry(r, 56, 24, 0, tau, 0, PI / 2);
  mesh(parent, dome, metal("#21576b", .22), [x, y, z]);
  const rim = new THREE.CylinderGeometry(r + 1.4, r + 2, 2.6, 64);
  mesh(parent, rim, metal("#528d97"), [x, y, z]);
  const tip: Point = [x, y + r + 18, z];
  const ribs = r > 40 ? 20 : 12;
  for (let i = 0; i < ribs; i++) {
    const a = i * tau / ribs;
    line(parent, samples(26, t => {
      const radial = (r + .55) * cos(t * PI / 2);
      return [x + radial * cos(a), y + (r + .55) * sin(t * PI / 2), z + radial * sin(a)];
    }), i % (ribs / 2) ? teal : ivory, .87);
  }
  for (const h of [-1.3, 1.4]) {
    line(parent, samples(72, t => [x + (r + 2) * cos(t * tau), y + h, z + (r + 2) * sin(t * tau)]), ivory);
  }
  mesh(parent, new THREE.CylinderGeometry(.65, 1.25, 19, 10), metal(ivory), [x, y + r + 9, z]);
  mesh(parent, new THREE.SphereGeometry(2.8, 10, 8), new THREE.MeshBasicMaterial({ color: ivory }), tip);
  return tip;
}

function portico(parent: THREE.Group, walls: Block[], lights: Block[]) {
  const x = -10, y = shore + 57, z = 78;
  const roof = new THREE.Shape();
  roof.moveTo(-80, 0);
  roof.lineTo(0, 36);
  roof.lineTo(80, 0);
  roof.closePath();
  mesh(parent, new THREE.ExtrudeGeometry(roof, { depth: 37, bevelEnabled: false }), metal("#14313f", .15), [x, y, z - 37]);
  for (const edge of [z + .5, z - 37.5]) {
    line(parent, [[x - 80, y, edge], [x, y + 36, edge], [x + 80, y, edge]], ivory);
  }
  wire(parent, [[x - 81, y + 3, z], [x, y + 39, z]], .95, copper);
  wire(parent, [[x, y + 39, z], [x + 81, y + 3, z]], .95, copper);
  line(parent, [[x - 61, y + 4, z + .3], [x, y + 31, z + .3], [x + 61, y + 4, z + .3]], "#75aebb", .74);
  walls.push([[x, y - 3.5, z - 18], [161, 7, 39], "#205064"]);
  walls.push([[x, shore + 25, z - 23], [154, 50, 26], "#0b202f"]);
  for (const h of [0, -6]) lights.push([[x, y + h, z + 2], [161, 1.5, 1.3], h ? copper : ivory]);
  for (let i = 0; i < 11; i++) {
    const cx = x + (i - 5) * 14.3;
    walls.push([[cx, shore + 26, z - 2], [5, 48, 6], "#30959f"]);
    lights.push([[cx, shore + 26, z + 1.2], [2.8, 48, .5], teal]);
    for (const h of [4, 48]) lights.push([[cx, shore + h, z - 2], [7, 1.7, 8], "#96d4cb"]);
  }
  for (let i = 0; i < 3; i++) {
    walls.push([[x, shore + .65 + i * 1.3, z - 6], [170 - 4 * i, 1.3, 29 - 4 * i], "#254757"]);
    line(parent, [[x - 84 + i * 2, shore + 1.3 * (i + 1), z + 8.7 - 2 * i],
      [x + 84 - i * 2, shore + 1.3 * (i + 1), z + 8.7 - 2 * i]], teal, .66);
  }
}

function skyline(parent: THREE.Group, random: () => number) {
  const walls: Block[] = [], lights: Block[] = [];
  const windowColor = () => new THREE.Color(random() > .72 ? copper : teal).multiplyScalar(.09 + .91 * random() ** 2);

  function tower(x: number, z: number, w: number, d: number, h: number, rear = false) {
    const top = shore + h;
    walls.push([[x, shore + h / 2, z], [w, h, d], rear ? "#0b1d2b" : "#103140"]);
    walls.push([[x, top - 1, z], [w + 3, 2, d + 3], "#366273"]);
    lights.push([[x, top + .25, z], [w + 4, .85, d + 4], rear ? "#729fa8" : ivory]);
    walls.push([[x, top + 1, z], [w + 1, 1.3, d + 1], "#163440"]);
    line(parent, [[x - w / 2, top - 4, z + d / 2 + .25], [x + w / 2, top - 4, z + d / 2 + .25]], ivory, .71);
    if (!rear) {
      const dx = w / 2 - 3, dz = d / 2 - 3;
      line(parent, [[x - dx, top + 2, z - dz], [x + dx, top + 2, z - dz], [x + dx, top + 2, z + dz],
        [x - dx, top + 2, z + dz], [x - dx, top + 2, z - dz]], teal, .54);
    }
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const px = x + sx * (w / 2 + .15), pz = z + sz * (d / 2 + .15);
        line(parent, [[px, shore, pz], [px, top, pz]], teal, rear ? .38 : .84);
      }
    }
    for (const face of [true, false]) {
      const span = face ? w : d;
      const count = Math.max(1, Math.floor((span - 4) / 10));
      for (const sign of [-1, 1]) {
        for (let j = 0; j < count; j++) {
          const shift = (j - (count - 1) / 2) * 10;
          for (let y = top - 13; y > shore + 7; y -= 14) {
            const c = windowColor().multiplyScalar(rear ? .5 : face ? 1 : .55);
            if (face) lights.push([[x + shift, y, z + sign * (d / 2 + .12)], [5, 7.8, .5], c]);
            else lights.push([[x + sign * (w / 2 + .12), y, z + shift], [.5, 7.8, 5], c]);
          }
        }
      }
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      tower(side * (85 + i * 33), i === 4 ? -35 : -54, 31, 24, 76 + random() * 55, true);
    }
  }
  tower(-224, 4, 49, 42, 104);
  tower(-174, -4, 46, 46, 165);
  tower(-113, 19, 69, 50, 112);
  tower(82, 17, 48, 49, 98);
  tower(134, 14, 52, 56, 139);
  tower(185, 2, 40, 40, 193);
  tower(230, 6, 45, 44, 89);

  const hall = mesh(parent, new THREE.CylinderGeometry(64, 64, 91, 72), metal("#0f303d", .14), [-10, shore + 45.5, -3]);
  // The drum also has lit bays on its far side, visible between the two wings.
  for (let i = 0; i < 36; i++) {
    const a = tau * i / 36;
    const x = -10 + 64.3 * cos(a), z = -3 + 64.3 * sin(a);
    line(parent, [[x, shore, z], [x, hall.position.y + 45, z]], teal, .72);
    for (let j = 0; j < 5; j++) {
      const b = a + PI / 36;
      lights.push([[-10 + 64 * cos(b), shore + 12 + 15 * j, -3 + 64 * sin(b)], [4.7, 8, 4.7], windowColor()]);
    }
  }
  portico(parent, walls, lights);
  blocks(parent, walls, true);
  blocks(parent, lights);

  const left = cupola(parent, -174, shore + 167, -4, 23);
  const center = cupola(parent, -10, shore + 91, -3, 64);
  const right = cupola(parent, 185, shore + 195, 2, 20);
  function bridge(a: Point, b: Point, height: number, sweep: number) {
    const arc = samples(72, t => {
      const k = 4 * t * (1 - t);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + height * k,
        a[2] + (b[2] - a[2]) * t + sweep * k];
    });
    wire(parent, arc, .94, teal);
    wire(parent, arc, 3.4, "#53edff", .11);
  }
  bridge(left, right, 71, -45);
  bridge(left, center, 57, 32);
  bridge(center, right, 53, 54);
  for (const point of [left, center, right]) {
    halo(parent, point, "#91ffff", 88, .35);
    spark(parent, point, ivory, 58);
  }
}

export function campus(): THREE.Group {
  const group = new THREE.Group();
  const city = new THREE.Group();
  group.add(city);
  city.rotation.set(.36, -.076, 0);
  sun(group, [-7, 45, -202], 124);
  const random = sequence(32013);
  waterfront(city, random);
  skyline(city, random);
  return group;
}

// Time runs towards +Z. This is the displaced pair of Gaussian peaks and
// oscillations from folios.cjs, shortened only at the corners of the plate.
function trace(u: number, v: number): Point {
  const peak = (x: number, w: number) => exp(-((x / w) ** 2));
  const depth = 2 * v - 1;
  const x = 654 * (u - .5) + 49.5 * depth;
  const p = x - 2 - 60 * depth;
  const impulse = 225 * peak(p - 31, 36) - 66 * peak(p - 76, 29) + 130 * peak(p + 56, 26);
  const y = 72 - v * 278 + .18 * x + 34 * sin(p * .042 + v * 9) * peak(p, 190)
    + peak(v - .45, .34) * impulse - 9 * sin(p * .065 - v * 12) - 5 * cos(p * .125 + v * 23);
  const width = 252 * (1 - .16 * depth ** 4);
  return [39 * depth + (2 * u - 1) * width, 28 + .93 * y, 125 * depth];
}

function scanner(parent: THREE.Group) {
  const cut = (t: number, h: number): Point => [35 + 90 * t, -211 + 37 * t + 428 * h, 141 - 234 * t];
  const glass = grid(1, 1, cut, t => new THREE.Color("#ff4116").multiplyScalar(1 - .6 * t));
  const material = painted();
  material.transparent = true;
  material.depthWrite = false;
  material.blending = THREE.AdditiveBlending;
  material.opacity = .135;
  material.forceSinglePass = true;
  mesh(parent, glass, material);
  for (let i = 1; i <= 40; i++) {
    const t = i / 40;
    segments(parent, [cut(t, 0), cut(t, 1)], "#ff734a", .23);
    segments(parent, [cut(t, 1), cut(t, i % 5 ? .987 : .965)], copper, .72);
  }
  line(parent, [cut(0, 1), cut(1, 1), cut(1, 0), cut(0, 0)], "#ff6530", .64);
  const rail = [cut(0, 0), cut(0, 1)];
  wire(parent, rail, 1.65, "#ff5326");
  wire(parent, rail, 4, "#ff4919", .37);
  wire(parent, rail, 9, "#ff3a18", .12);
  line(parent, [[35, -211, 143], [35, 217, 143]], "#ffca76");

  const focus: Point = [35, 121, 145];
  for (const radius of [18, 29]) {
    line(parent, circle(radius).map(([x, y]) => [focus[0] + x, focus[1] + y, focus[2]]), copper, .95);
  }
  const marker: Point = [193, 202, 74];
  line(parent, [[51, 145, 145], [115, 202, 105], marker], copper);
  mesh(parent, new THREE.SphereGeometry(3.2, 12, 8), new THREE.MeshBasicMaterial({ color: ivory }), marker);
  halo(parent, focus, "#ff6722", 244, .83);
  halo(parent, focus, "#ffbf6c", 91, .93);
  spark(parent, focus, ivory, 97);
}

export function logz(): THREE.Group {
  const group = new THREE.Group();
  const wave = gradient("#451329", "#cb5441", "#ff975d", "#ffdd8c", "#fffcb0",
    "#ff9652", "#ff4f25", "#ff6445", "#ff9775", "#be433f", "#501026");
  const relief = grid(236, 178, trace, (u, v) => wave(u - .024 + .05 * v));
  // Evaluate the distance to the physical scan plane on the surface, so
  // the illuminated intersection stays fixed to the trace as it rotates.
  mesh(group, relief, engraved(`
    float row = 89. * st.y;
    float mainLine = rule(row, .215);
    float accent = rule(row / 7., .051);
    float glow = rule(row, .61);
    float dense = smoothstep(.32, 1.1, fwidth(row));
    float variation = cos(2.6 * floor(row + .5)) * (1. - dense);
    float light = (.88 + .12 * variation) * max(mainLine, accent) + .064 * glow;
    light += dense * .17;
    float dist = abs(p.x - 35. - (141. - p.z) * (90. / 234.));
    vec3 rgb = vec3(.0065, .0026, .0053) + ink * (.011 + 1.19 * light);
    float cut = smoothstep(-97., -93., p.z) * (.18 * exp(-dist * .089) + .92 * exp(-dist * .85));
    rgb += vec3(1., .093, .018) * cut;
  `));
  for (const side of [0, 1]) {
    line(group, samples(178, t => trace(side, t)), "#dc634f", .67);
  }
  for (const [u, v] of [[.16, .43], [.26, .67], [.19, .84], [.3, .94], [.48, .56], [.64, .39], [.74, .78], [.81, .89]]) {
    const [x, y, z] = trace(u, v);
    spark(group, [x, y + 1, z + 2], ivory, 22);
  }
  scanner(group);
  return group;
}
