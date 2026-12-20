import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { memo, useEffect, useId } from "react";

// Both drawings share the same italic grid. Matching commands let each corner
// and control point travel continuously, including when a hover is interrupted.
const [leftLeg, rightLeg, diagonal, valley, stem] = [
  // The two feet of the A unfold into Z and I.
  [
    "M12 0L17 0L14.68 10L8.6 26.5L8.6 26.5L6.57 32L-0.43 32L1.44 27.2L9.86 5.5L9.86 5.5Z",
    "M1.5 0L24 0L24 4.8L8 26.5L25 26.5L22.5 32L0 32L0 27.2L16 5.5L-1 5.5Z",
  ],
  [
    "M12 0L17 0L25.82 18L27.16 23L26.57 32L25.57 32L14.68 10Z",
    "M27 0L33 0L33 18L33 23L33 32L27 32L27 10Z",
  ],
  // The first diagonal of the M makes the second Z.
  [
    "M34 0L39 0L34.75 14L29.06 26.5L29.06 26.5L26.57 32L25.57 32L25.29 27.2L24.82 18L25.82 18Z",
    "M37.5 0L60 0L60 4.8L44 26.5L61 26.5L58.5 32L36 32L36 27.2L52 5.5L35 5.5Z",
  ],
  // Curl the middle V closed at the top to form the O.
  [
    "M34 0L39 0C39 0 40.34 10 40.34 10C40.34 10 41.02 15 41.02 15C41.02 15 43.01 10 43.01 10C43.01 10 47 0 47 0L50 0C50 0 46.75 14 46.75 14C46.75 14 39.57 32 39.57 32L36.57 32C36.57 32 34.75 14 34.75 14C34.75 14 34 0 34 0Z",
    "M76.1 -0.6L76.1 5C71.03 5 67 9.92 67 16C67 22.08 71.03 27 76 27C80.97 27 85 22.08 85 16C85 9.92 80.97 5 75.9 5L75.9 -0.6C84.28 -0.6 91 6.83 91 16C91 25.17 84.28 32.6 76 32.6L76 32.6C67.72 32.6 61 25.17 61 16C61 6.83 67.72 -0.6 76.1 -0.6Z",
  ],
  // Split the last stem of the M down the middle and round its base.
  [
    "M47 0L49 0L50.5 12C50.5 12 50.5 12 50.5 12L49 0L51 0L53.86 20C55.57 32 55.57 32 55.57 32L49.57 32C49.57 32 49.57 32 47.69 20L46.75 14Z",
    "M93 0L99 0L99 20C99 29.5 111 29.5 111 20L111 0L117 0L117 20C117 28.5 111 32.75 105 32.75L105 32.75C99 32.75 93 28.5 93 20L93 14Z",
  ],
];

// The far side of the orbit stays tucked behind the O until it has opened.
const orbit = [
  "M44 20Q44 20 44 20M54 15Q54 15 54 15",
  "M60 23Q60 23 60 23M80 16Q80 16 80 16",
  "M69 22.6Q54 30.3 66.45 26.94M92.82 18.24Q109 11.6 93.9 14.8",
];
// The line and its moving highlight share the same cubic Bézier.
const sweep = [
  [9, 30, 25, 27, 44, 19, 59, 9, 23, 28],
  [45, 32, 67, 28, 97, 18, 116, 8, 59, 32],
];
function cubic(t: number, a: number, b: number, c: number, d: number) {
  const s = 1 - t;
  return s ** 3 * a + 3 * s * s * t * b + 3 * s * t * t * c + t ** 3 * d;
}

// Space the letters from the right, then let the gold line settle last.
const lead = (t: number) => t + 0.16 * t * (1 - t);
const follow = (t: number) => t - 0.24 * t * (1 - t);

export const Signature = memo(function Signature({ expanded }: { expanded: boolean }) {
  const id = useId();
  const still = useReducedMotion();
  const progress = useSpring(0, { stiffness: 145, damping: 23, restDelta: 0.0005 });
  useEffect(() => {
    const target = expanded ? 1 : 0;
    if (still) progress.jump(target);
    else progress.set(target);
  }, [expanded, still, progress]);

  const firstZ = useTransform(progress, [0, 1], leftLeg, { ease: follow });
  const i = useTransform(progress, [0, 1], rightLeg);
  const secondZ = useTransform(progress, [0, 1], diagonal);
  const o = useTransform(progress, [0, 1], valley, { ease: lead });
  const u = useTransform(progress, [0, 1], stem, { ease: lead });
  const back = useTransform(progress, [0, 0.65, 1], orbit);
  const curve = useTransform(progress, t =>
    sweep[0].map((start, index) => start + follow(t) * (sweep[1][index] - start))
  );
  const front = useTransform(curve, ([x, y, a, b, c, d, u, v, h, k]) =>
    `M${x} ${y}C${a} ${b} ${c} ${d} ${u} ${v}M${x} ${y}L${h} ${k}`
  );

  // Trail the lettering so the moon crosses the opening as the O closes.
  const transit = useSpring(progress, { stiffness: 96, damping: 20 });
  const flareX = useTransform(() => {
    const [x, , a, , b, , end] = curve.get();
    return cubic(transit.get(), x, a, b, end);
  });
  const flareY = useTransform(() => {
    const [, y, , a, , b, , end] = curve.get();
    return cubic(transit.get(), y, a, b, end);
  });
  const light = useTransform(transit, [0, 0.18, 0.74, 0.93, 1], [0, 0.85, 1, 0.8, 0]);
  const offset = useTransform(transit, [0.38, 0.85, 1], [-12, 0, 12]);
  const moonX = useTransform(() => 47 + 35 * lead(progress.get()) + offset.get());
  const moonY = useTransform(transit, [0.38, 0.76, 1], [20, 16.8, 18.5]);
  const phase = useTransform(transit, [0.38, 0.64, 0.93, 1], [0, 1, 1, 0]);

  return (
    <svg aria-hidden="true" viewBox="0 0 128 44" fill="none" stroke="#f3b783">
      <defs>
        <radialGradient id={id + "-halo"}>
          <stop stopColor="#fff7ce" />
          <stop offset=".18" stopColor="#ffbb67" stopOpacity=".9" />
          <stop offset=".5" stopColor="#ff8639" stopOpacity=".32" />
          <stop offset="1" stopColor="#f96c39" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + "-moon"} cx=".29" cy=".38" r=".77">
          <stop stopColor="#111929" />
          <stop offset=".52" stopColor="#2d3850" />
          <stop offset=".63" stopColor="#7e99c9" />
          <stop offset=".77" stopColor="#e3edff" />
          <stop offset=".97" stopColor="#fff0d4" />
        </radialGradient>
      </defs>
      <motion.g stroke="none" style={{ x: moonX, y: moonY, opacity: still ? 0 : phase }}>
        <circle r="4" fill={`url(#${id}-moon)`} />
      </motion.g>
      <motion.path d={back} strokeWidth="1.3" />
      <g transform="translate(10 6) skewX(-15)" fill="#faf6ec" stroke="none">
        <motion.path d={firstZ} />
        <motion.path d={i} />
        <motion.path d={secondZ} />
        <motion.path d={o} />
        <motion.path d={u} />
      </g>
      <motion.path d={front} strokeWidth="1.5" />
      <motion.g stroke="none" style={{ x: flareX, y: flareY, opacity: still ? 0 : light }}>
        <circle r="13" fill={`url(#${id}-halo)`} />
        <ellipse rx="18" ry="1.15" fill={`url(#${id}-halo)`} />
        <ellipse rx=".9" ry="5.5" fill={`url(#${id}-halo)`} />
        <circle r="1.65" fill="#fffde8" />
      </motion.g>
    </svg>
  );
});
