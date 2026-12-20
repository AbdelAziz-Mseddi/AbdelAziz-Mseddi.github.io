import { useState } from "react";

function trace(impact: number) {
  const points: string[] = [];
  const step = .002;
  let inverseRadius = 0;
  let slope = 1 / impact;
  let captured = false;
  for (let angle = step; angle < 5 * Math.PI; angle += step) {
    slope += step * inverseRadius * (3 * inverseRadius - 1);
    inverseRadius += step * slope;
    if (inverseRadius <= 0) break;
    const radius = 1 / inverseRadius;
    if (radius < 36) {
      const horizontal = -radius * Math.cos(angle);
      const vertical = -radius * Math.sin(angle);
      points.push(horizontal.toFixed(3) + "," + vertical.toFixed(3));
    }
    if (radius <= 2) {
      captured = true;
      break;
    }
  }
  return { points: points.join(" "), captured };
}

export function LightPath() {
  const [impact, setImpact] = useState(5.3);
  const path = trace(impact);
  return (
    <>
      <div className="ray">
        <svg viewBox="-15 -12 30 24" role="img" aria-label={path.captured ? "The light ray crosses the horizon." : "The light ray bends and escapes."}>
          <defs>
            <pattern id="lattice" width="1" height="1" patternUnits="userSpaceOnUse">
              <path d="M1 0H0V1" fill="none" stroke="#313338" strokeWidth=".028" />
            </pattern>
          </defs>
          <rect x="-15" y="-12" width="30" height="24" fill="url(#lattice)" />
          <circle r="3" stroke="#c8b6a0" strokeDasharray=".18 .2" strokeWidth=".04" fill="none"/>
          <circle r="2" fill="#030303" stroke="#ffac6f" strokeWidth=".05"/>
          <path d={"M-15 -" + impact + "H0"} stroke="#aaa" strokeDasharray=".2 .25" strokeWidth=".035"/>
          <polyline points={path.points} stroke="#ffc08b" fill="none" strokeWidth=".09" />
          <polyline className="photon" points={path.points} pathLength="100" stroke="#fff" strokeWidth=".16" strokeDasharray="2 98" fill="none"/>
        </svg>
      </div>
      <div className="optics">
        <span className="technical">Light study / 02</span>
        <h2 id="lens-title" aria-live="polite">{path.captured ? "Captured." : "Escaped."}</h2>
        <p>Light enters from the left. Slide the ray closer to the center. Near 5.196, a tiny change in its starting path decides whether it escapes.</p>
        <label>Impact parameter <output>{impact.toFixed(3)}</output>
          <input type="range" aria-label="Impact parameter" min="3" max="10" step="0.001" value={impact} onChange={event => setImpact(Number(event.target.value))} />
        </label>
        <div className="presets">
          {[5.19, 5.196, 5.197, 8].map(value => <button key={value} onClick={() => setImpact(value)}>{value}</button>)}
        </div>
        <p className="aside">Distances in gravitational radii. The horizon is at 2, the dashed photon orbit at 3. The dotted line shows the incoming direction without gravity.</p>
      </div>
    </>
  );
}
