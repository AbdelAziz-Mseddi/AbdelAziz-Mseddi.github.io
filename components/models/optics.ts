import * as THREE from "three";
import { circle, halo, line, metal, type Point, segments, spark } from "./ink";

const tau = Math.PI * 2;
const { sin, cos, sqrt } = Math;
const ivory = "#fff2d4";
const ice = "#a6e4ff";
const amber = "#ffb56d";

function curve(count: number, sample: (t: number) => Point): Point[] {
  return Array.from({length: count + 1}, (_, i) => sample(i / count));
}

function bar(parent: THREE.Group, a: Point, b: Point, radius: number, material: THREE.Material) {
  const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, v.length(), 24), material);
  shaft.position.set(...a).addScaledVector(v, .5);
  shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
  parent.add(shaft);
}

// The engraved faces are separate from the rays. A beam enters from the
// left, crosses the volume and fans out into eight bands on the right.
export function prism() {
  const root = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-207, -154);
  shape.lineTo(207, -154);
  shape.lineTo(0, 218);
  shape.closePath();
  const glass = new THREE.ExtrudeGeometry(shape, {
    depth: 142, bevelThickness: 3, bevelSize: 3, bevelSegments: 3,
  }).translate(0, 0, -71);
  // Broad, moving blue reflections and a narrow white glint along the bevel.
  const optic = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 N, P;
      void main() {
        N = normalMatrix * normal;
        P = (modelViewMatrix * vec4(position, 1.)).xyz;
        gl_Position = projectionMatrix * vec4(P, 1.);
      }`,
    fragmentShader: `
      varying vec3 N, P;
      void main() {
        vec3 n = normalize(N);
        float rim = 1.0 - abs(n.z);
        vec3 r = reflect(normalize(vec3(P.xy * .0017, -1.)), n);
        float u = r.x + r.y * .46;
        float band = pow(abs(sin(3.6 * u)), 12.);
        float thin = pow(abs(cos(10. * u + 1.6)), 120.);
        vec3 col = vec3(.035, .14, .32) + vec3(.26,.5,.62) * (rim + .51 * band)
                 + vec3(.55,.77,.9) * (.5 * thin + pow(rim, 4.));
        gl_FragColor = vec4(col, .32 + .42 * rim + .16 * band);
      }`,
  });
  root.add(new THREE.Mesh(glass, optic));
  for (const z of [-74, 74]) {
    for (let i = 0; i < 50; i++) {
      const x = 207 - 2.45 * i;
      const face: Point[] = [[-x, -154 + i * 1.3, z], [0, 218 - i * 3.1, z], [x, -154 + i * 1.3, z]];
      if (i < 3) face.push(face[0]);
      line(root, face, ice, i === 0 || i === 3 ? .92 : i % 6 ? .12 : .24);
    }
    for (let i = 0; i < 85; i++) {
      const y = -147 + i * 1.7, x = (213 - y) * .54;
      line(root, [[-x, y, z], [x, y, z]], "#67bdff", .19);
    }
  }
  for (const sign of [-1, 1]) {
    for (let i = -25; i <= 25; i++) {
      line(root, [[0, 218, i * 2.9], [sign * 207, -154, i * 2.9]], ice, i % 10 === 0 ? .88 : .26);
    }
  }
  const spectrum = ["#ff4738", "#ff973a", "#ffe451", "#bbf66c", "#2ff0cf", "#24c7ff", "#736bff", "#b464ff"];
  const entry: Point = [-128, -9, 4];
  const input: Point = [-395, -93, 4];
  bar(root, input, entry, 1.7, new THREE.MeshBasicMaterial({color: "#ffffff"}));
  for (let i = 0; i < 16; i++) {
    const a = tau * i / 16;
    line(root, [[-395, -93 + 4 * cos(a), 4 + 4 * sin(a)], entry], ice, .3);
  }
  // Translucent facets carry the colour at every pixel density. A handful
  // of engraved rays run over them without aliasing into stripes on rotation.
  const fan = new THREE.BufferGeometry();
  const vertices: number[] = [], tints: number[] = [], indices: number[] = [];
  for (const [i, color] of spectrum.entries()) {
    const rgb = new THREE.Color(color);
    const rays: Point[] = [];
    for (let k = 0; k <= 6; k++) {
      const t = (i + k / 6) / 8;
      const y = 16 - t * 33;
      const edge: Point = [(218 - y) * .56, y, 0];
      const end: Point = [390, 168 - 293 * t, -12 + 24 * t];
      if (k < 6) rays.push(entry, edge, edge, end);
      if (k === 3) halo(root, [244, (end[1] + y) / 2, 0], color, 113, .17);
      if (k === 0 || k === 6) {
        vertices.push(...entry, ...edge, ...end);
        tints.push(...rgb.toArray(), .94, ...rgb.toArray(), .93, ...rgb.toArray(), .43);
      }
    }
    const p = i * 6;
    indices.push(p, p+1, p+4, p+1, p+2, p+5, p+1, p+5, p+4);
    segments(root, rays, color, .52);
  }
  fan.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  fan.setAttribute("color", new THREE.Float32BufferAttribute(tints, 4));
  fan.setIndex(indices);
  root.add(new THREE.Mesh(fan, new THREE.MeshBasicMaterial({
    side: THREE.DoubleSide, vertexColors: true, transparent: true, depthWrite: false, forceSinglePass: true,
  })));
  for (const p of [entry, [123, 1, 0], [0, 219, 74], [207, -154, 74]] as Point[]) {
    halo(root, p, "#4bafff", 174, .77);
    spark(root, p, ivory, p[1] > -12 && p[1] < 18 ? 84 : 44);
  }
  root.rotation.set(.16, -.36, .16, "ZYX");
  return root;
}

export function dishes() {
  const root = new THREE.Group();
  for (const side of [-1, 1]) {
    const color = side < 0 ? ice : amber;
    const point = (t: number, theta: number): Point => {
      const radius = 171 * (1 - t) ** 2.6 + 12;
      return [side * (251 - 185 * t), radius * cos(theta), radius * sin(theta)];
    };
    for (let j = 0; j < 48; j++) {
      line(root, curve(70, t => point(t, j * tau / 48)), color, j % 4 ? .49 : .95);
    }
    for (let i = 0; i < 56; i++) {
      line(root, curve(96, t => point(i / 55, tau * t)), color, i % 8 ? .56 : 1);
    }
    line(root, curve(144, t => point(-.034, tau * t)), color, .94);
    for (let j = 0; j < 36; j++) {
      const angle = j * tau / 36;
      const edge = point(0, angle);
      line(root, [edge, point(-.03, angle)], ivory, .82);
      if (j % 18 === 0) spark(root, edge, ivory, 41);
    }
    const end = point(1, 0);
    halo(root, [side * 155, 0, 0], color, 295, .33);
    halo(root, end, color, 83, .86);
  }
  line(root, [[-323, 0, 0], [323, 0, 0]], ivory);
  for (let i = 0; i < 5; i++) {
    const a = i * tau / 5;
    line(root, curve(144, t => {
      const r = 28 * sin(tau * t);
      return [t * 580 - 290, r * cos(a + t * 4), r * sin(a + t * 4)];
    }), ice, .6);
  }
  for (let i = -8; i <= 8; i++) {
    const color = i < 0 ? "#399eff" : "#ff822c";
    if (i === 0) {
      line(root, circle(12), amber);
      continue;
    }
    const p: Point = [i * 27, 0, 0];
    const packet = new THREE.Mesh(new THREE.SphereGeometry(3, 12, 10), new THREE.MeshBasicMaterial({color: ivory}));
    packet.position.set(...p);
    root.add(packet);
    halo(root, p, color, 42, .88);
    if (Math.abs(i) === 3) spark(root, p, ivory, 56);
  }
  root.rotation.set(0, -.38, .28, "ZXY");
  return root;
}

export function branches() {
  const root = new THREE.Group();
  const violet = "#c5a9ff";
  // Five orbs at the branch point, two commits, review and merge.
  const orbit = new THREE.CatmullRomCurve3([
    [-87, -185, 0], [-60, -136, 23], [99, -85, 58], [125, -31, 61],
    [125, 69, 53], [92, 104, 20], [-59, 137, -12], [-87, 195, 0],
  ].map(p => new THREE.Vector3(...p)));
  for (let j = 0; j < 36; j++) {
    const a = j * tau / 36;
    const x = -87 + cos(a) * 28, z = sin(a) * 28;
    line(root, [[x, -244, z], [x, 248, z]], violet, .55);
    line(root, curve(128, t => {
      const p = orbit.getPoint(t);
      return [p.x + 24 * cos(a), p.y, p.z + 24 * sin(a)];
    }), j < 18 ? amber : violet, .7);
  }
  for (const [x,y,z,r] of [[-87,-185,0,39], [-87,1,0,53], [-87,195,0,36], [125,-31,61,26], [125,69,53,46]]) {
    const color = x < 0 ? violet : amber;
    const body = new THREE.Group();
    const paint = metal("#8752cb", .18);
    paint.emissiveIntensity = .32;
    body.add(new THREE.Mesh(new THREE.SphereGeometry(r, 56, 48), paint));
    for (let i = -8; i <= 8; i++) {
      const v = i / 9;
      const radius = (r + .46) * sqrt(1 - v * v);
      line(body, curve(84, t => [radius * sin(tau * t), v * r, radius * cos(tau * t)]), ivory, .56);
    }
    line(body, curve(128, t => [(r+30)*sin(tau*t), 0, (r+30)*cos(tau*t)]), color);
    line(body, circle(r + 9), color);
    line(body, circle(r + 13), color, .64);
    halo(body, [0,0,0], x > 0 ? "#ff802c" : "#8649ff", r * 6, .74);
    spark(body, [-.44*r, .46*r, .82*r], ivory, r * 1.4);
    body.position.set(x, y, z);
    body.rotation.x = .34;
    root.add(body);
  }
  root.rotation.z = -.49;
  return root;
}

// A pressed record with a radial lacquer reflection. Its highlight moves
// relative to the grooves as the listener turns the platter in the light.
export function vinyl() {
  const root = new THREE.Group();
  const disc = new THREE.Group();
  const rose = "#ff9585";
  const copper = metal("#f59f69");
  const lacquer = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec2 P, L;
      void main() {
        P = position.xy;
        L = (vec3(.7, .55, .5) * normalMatrix).xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 P, L;
      void main() {
        float r = length(P);
        float u = abs(dot(normalize(P), normalize(L)));
        float groove = .55 + .45 * sin(4.9*r);
        float band = pow(u, 80.) * (.35 + groove * .65) + .2 * pow(1.-u, 2.);
        vec3 lacquer = vec3(.13,.058,.085) + vec3(.92,.44,.34)*band +
                       groove*vec3(.125,.052,.051) + .026*sin(r*.28);
        gl_FragColor = vec4(lacquer,1.);
      }`,
  });
  function cylinder(group: THREE.Group, radius: number, depth: number, z: number, material: THREE.Material) {
    const part = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 160), material);
    part.rotation.x = Math.PI / 2;
    part.position.z = z;
    group.add(part);
  }
  cylinder(disc, 244, 10, 0, metal("#462028"));
  for (const sign of [-1, 1]) {
    const side = new THREE.Group();
    if (sign < 0) side.rotation.y = Math.PI;
    const film = new THREE.Mesh(new THREE.RingGeometry(74, 243, 256), lacquer);
    film.position.z = 5.1;
    side.add(film);
    cylinder(side, 77, 2, 5, metal("#cf4230", .18));
    cylinder(side, 13, 4, 6, metal("#2d121c"));
    cylinder(side, 6, 6, 7, copper);
    for (const r of [54, 76, 80, 105, 151, 194, 221, 243]) {
      line(side, circle(r, 256).map(([x,y]) => [x, y, 6.4]), rose, r < 80 || r > 235 ? .9 : .37);
    }
    for (let i = 0; i < 45; i++) {
      const a = tau * i / 45;
      line(side, curve(82,t => {
        const x = 14 * cos(t*tau), y = 26 + 42 * sin(t*tau);
        return [x*cos(a)-y*sin(a), x*sin(a)+y*cos(a), 6.5];
      }), "#ffb974", .72);
    }
    halo(side, [0,0,12], "#ff501c", 200, .54);
    spark(side, [0,0,11], ivory, 27);
    disc.add(side);
  }
  disc.position.x = -34;
  root.add(disc);
  const pivot = new THREE.Group();
  cylinder(pivot, 46, 28, 0, metal("#3a1720"));
  cylinder(pivot, 29, 14, 18, copper);
  cylinder(pivot, 13, 36, 18, metal("#3c1b1b"));
  for (let i = 0; i < 60; i++) {
    const a = i * tau / 60;
    line(pivot, [[45*cos(a), 45*sin(a),15], [34*cos(a),34*sin(a),15]], rose, .88);
  }
  pivot.position.set(231,167,0);
  root.add(pivot);
  bar(root,[231,167,29],[201,-18,29],8,copper);
  bar(root,[201,-18,29],[122,-90,19],8,copper);
  const pickup = new THREE.Group();
  pickup.add(new THREE.Mesh(new THREE.BoxGeometry(29,48,21),metal("#662432")));
  for (let i = -4; i <= 4; i++) line(pickup, [[-11,i*4,11],[11,i*4,11]],amber);
  pickup.position.set(123,-89,22);
  pickup.rotation.z = -.79;
  root.add(pickup);
  bar(root,[106,-103,20],[106,-103,5],2,copper);
  spark(root,[105,-104,23],ivory,60);
  spark(root,[226,181,30],amber,40);
  root.rotation.set(.32,-.12,.05);
  return root;
}
