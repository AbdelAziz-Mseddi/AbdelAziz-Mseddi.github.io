import { type PointerEvent, useState } from "react";

function trace(impact: number) {
  const points: string[] = [];
  const step = .002;
  let inverseRadius = 0;
  let slope = 1 / impact;
  let captured = false;
  for (let i = 1; i * step < 5 * Math.PI; i++) {
    slope += step * inverseRadius * (3 * inverseRadius - 1);
    inverseRadius += step * slope;
    if (inverseRadius <= 0) break;
    const radius = 1 / inverseRadius;
    // Integrate at full precision, sampling the SVG about once per degree.
    if (radius < 24 && (i % 8 === 0 || radius <= 2)) {
      const angle = i * step;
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
  function aim(event: PointerEvent<SVGRectElement>) {
    const target = event.currentTarget;
    if (!target.hasPointerCapture(event.pointerId)) return;
    const matrix = target.getScreenCTM();
    if (!matrix) return;
    const height = (matrix.f - event.clientY) / matrix.d;
    setImpact(Math.max(3, Math.min(10, Math.round(height * 1000) / 1000)));
  }

  return (
    <>
      <div className="ray">
        <svg viewBox="-15 -12 30 24" role="img"
          aria-label={path.captured ? "The light ray crosses the horizon." : "The light ray bends and escapes."}>
          <defs>
            <pattern id="lattice" width="1" height="1" patternUnits="userSpaceOnUse">
              <path d="M1 0H0V1" fill="none" stroke="#313338" strokeWidth=".04" />
            </pattern>
          </defs>
          <rect x="-15" y="-12" width="30" height="24" fill="url(#lattice)" />
          <circle r="3" stroke="#c8b6a0" strokeDasharray=".18 .2" strokeWidth=".04" fill="none"/>
          <circle r="2" fill="#030303" stroke="#ffac6f" strokeWidth=".05"/>
          <path d={"M-15 -" + impact + "H0"} stroke="#aaa" strokeDasharray=".2 .25" strokeWidth=".035"/>
          <polyline points={path.points} stroke="#ffc08b" fill="none" strokeWidth=".12" />
          <polyline key={impact} className="photon" points={path.points} pathLength="100" stroke="#fff" strokeWidth=".16" strokeDasharray="2 98" fill="none"/>
          <g stroke="#ffbf89" strokeWidth=".08" fill="#090909" transform={`translate(-12.8 ${-impact})`}>
            <circle r=".48" />
            <path d="M-.35 -1l.35 -.35 .35 .35M-.35 1l.35 .35 .35 -.35" />
          </g>
          <rect className="ray-grip" x="-15" y="-12" width="10" height="11" fill="transparent"
            onPointerDown={event => {
              if (!event.isPrimary || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              aim(event);
            }}
            onPointerMove={aim}
          />
        </svg>
      </div>
      <div className="optics">
        <span className="technical">Light study / 02</span>
        <h2 id="lens-title" aria-live="polite">{path.captured ? "Captured." : "Escaped."}</h2>
        <p>Drag the incoming ray up or down on the left. Compare 5.196 and 5.197 to see where capture gives way to escape.</p>
        <label>Impact parameter <output>{impact.toFixed(3)}</output>
          <input type="range" aria-label="Impact parameter" min="3" max="10" step="0.001" value={impact} onChange={event => setImpact(Number(event.target.value))} />
        </label>
        <div className="presets">
          {[5.19, 5.196, 5.197, 8].map(value => <button key={value} aria-pressed={impact === value} onClick={() => setImpact(value)}>{value.toFixed(3)}</button>)}
        </div>
        <p className="aside">Distances in gravitational radii. The horizon is at 2, the dashed photon orbit at 3. The dotted line shows the incoming direction without gravity.</p>
      </div>
    </>
  );
}
