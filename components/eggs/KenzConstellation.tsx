import { useId } from "react";
import { KENZ_TOTAL } from "@/lib/eggs/kenz";
import styles from "./KenzConstellation.module.css";

// Follow the italic AM in the masthead. The valley of the M is a bend in
// the fourth stroke, leaving one point of light for each discovery.
const stars = [
  [6, 39], [24, 7], [29, 39], [46, 7], [61, 7], [56, 39],
] as const;

type Props = {
  count: number;
  miniature?: boolean;
  noteDelays?: readonly number[];
};

export function KenzConstellation({ count, miniature, noteDelays }: Props) {
  const halo = useId();

  return (
    <svg className={styles.mark} viewBox="0 0 68 46" fill="none" aria-hidden="true">
      {!miniature && (
        <defs>
          <radialGradient id={halo}>
            <stop stopColor="#fff6da" />
            <stop offset=".12" stopColor="#ffbf7c" stopOpacity=".95" />
            <stop offset=".36" stopColor="#ff9042" stopOpacity=".35" />
            <stop offset="1" stopColor="#ff682b" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}
      <g stroke="currentColor" strokeWidth={miniature ? 1.7 : .28} strokeLinejoin="round">
        {stars.slice(1, count).map(([x, y], index) => (
          <path key={x} className={styles.stroke} pathLength="1"
            d={`M${stars[index].join(" ")} ${index === 3 ? "L40 39" : ""} L${x} ${y}`} />
        ))}
        {count >= KENZ_TOTAL && (
          <path className={styles.sweep} pathLength="1" stroke="#ffe1ba"
            strokeWidth={miniature ? 2 : .45} d="M9 32C25 29 46 21 61 9M9 32L23 30" />
        )}
      </g>
      {stars.map(([x, y], index) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {index >= count ? (
            <g stroke="#bbb8b2" strokeWidth={miniature ? 1.6 : .2}>
              <circle r={miniature ? 3.35 : 1.55} opacity=".65" />
              {!miniature && <path d="M-2.6 0h1.6M1 0h1.6M0-2.6V-1M0 1v1.6" />}
            </g>
          ) : miniature ? (
            <circle r="4" fill="currentColor" />
          ) : (
            <g className={noteDelays ? styles.note : undefined}
              style={noteDelays && { animationDelay: `${noteDelays[index]}s` }}>
              <circle r="7.5" fill={`url(#${halo})`} />
              <ellipse rx="9" ry=".42" fill={`url(#${halo})`} />
              <path fill="#fff2cd" d="M0-4Q.18-.22 3.6 0Q.18.22 0 4Q-.18.22-3.6 0Q-.18-.22 0-4" />
              <circle r=".74" fill="#fffdf6" />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
