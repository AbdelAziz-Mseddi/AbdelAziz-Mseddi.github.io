import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { memo, useEffect } from "react";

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
const sweep = [
  "M9 30C25 27 44 19 59 9M9 30L23 28",
  "M45 32C67 28 97 18 116 8M45 32L59 32",
];

// Space the letters from the right, then let the gold line settle last.
const lead = (t: number) => t + 0.16 * t * (1 - t);
const follow = (t: number) => t - 0.24 * t * (1 - t);

export const Signature = memo(function Signature({ expanded }: { expanded: boolean }) {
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
  const front = useTransform(progress, [0, 1], sweep, { ease: follow });

  return (
    <svg aria-hidden="true" viewBox="0 0 128 44" fill="none" stroke="#f3b783">
      <motion.path d={back} strokeWidth="1.3" />
      <g transform="translate(10 6) skewX(-15)" fill="#faf6ec" stroke="none">
        <motion.path d={firstZ} />
        <motion.path d={i} />
        <motion.path d={secondZ} />
        <motion.path d={o} />
        <motion.path d={u} />
      </g>
      <motion.path d={front} strokeWidth="1.5" />
    </svg>
  );
});
