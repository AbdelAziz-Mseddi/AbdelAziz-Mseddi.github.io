import { type CSSProperties, useState } from "react";

// Recorded Souk Express comparison, separate from the unseen benchmark.
// The dial counts controls clear of critical or high findings, not issues.
const controls = 14;
const snapshots = [
  { label: "Before fixes", clear: 8, open: [3, 4, 12] },
  { label: "After fixes", clear: 14, open: [0, 0, 0] },
];
const severities = ["Critical", "High", "Medium"];

function ReadinessDial({ clear }: { clear: number }) {
  return (
    <div className="readiness-dial" aria-hidden="true">
      <svg viewBox="-144 -144 288 288" fill="none">
        <circle r="137" pathLength="140" stroke="currentColor" strokeWidth="4" strokeDasharray=".09 .91" opacity=".58"/>
        <circle r="129" pathLength="14" stroke="currentColor" strokeWidth="9" strokeDasharray=".018 .982"/>
        <circle r="96" stroke="currentColor" strokeWidth=".6" opacity=".55"/>
        <circle r="91" stroke="currentColor" strokeWidth="1" strokeDasharray="1 3" opacity=".4"/>
        {Array.from({length:controls}, (_, i) => (
          <g key={i} transform={`rotate(${(i + .5) * 360 / controls})`} data-clear={i < clear}>
            <path d="M-22.5-107A109.34 109.34 0 0 1 22.5-107" pathLength="1"
              stroke="currentColor" strokeWidth="12"
              style={{ "--delay": `${Math.max(0, i - snapshots[0].clear) * 42}ms` } as CSSProperties}/>
            <circle cy="-109.34" r="2.3" fill="currentColor"/>
          </g>
        ))}
      </svg>
      <div><strong>{Math.round(clear * 100 / controls)}%</strong>Readiness</div>
    </div>
  );
}

export function AuditoDemo() {
  const [version, setVersion] = useState(0);
  const {clear, open} = snapshots[version];
  const total = open.reduce((sum, n) => sum + n, 0);
  const resolved = snapshots[0].open.reduce((sum, n) => sum + n, 0) - total;
  return (
    <section className="case-notes audit-demo" id="example" aria-labelledby="demo-title">
      <figure className="sheet">
        <figcaption><i>Souk Express</i><span>Demo shop · Tunisia</span></figcaption>
        <div className="study-options" role="group" aria-label="Compare shop versions">
          {snapshots.map(({label}, i) => (
            <button type="button" key={label} aria-pressed={version === i} onClick={() => setVersion(i)}>
              {label}
            </button>
          ))}
        </div>
        <div className="audit-snapshot" data-fixed={version === 1}>
          <ReadinessDial clear={clear}/>
          <div className="audit-severity">
            <h3>Open findings</h3>
            {severities.map((name, i) => <p key={name}>{name}<b>{open[i]}</b></p>)}
          </div>
        </div>
        <output className="audit-verdict" aria-atomic="true">
          <span className="sr-only">{snapshots[version].label}. Readiness {Math.round(clear * 100 / controls)}%. </span>
          <span>{clear} of {controls} controls clear</span>
          <strong>{total ? `${total} findings open` : `${resolved} findings resolved`}</strong>
        </output>
        <p className="audit-scope">Each segment is one of 14 checks on the demo code. It lights up when there are no critical or high findings for that check. The score measures preparation for the audit.</p>
      </figure>
      <div className="case-description">
        <p className="eyeline">TuniHack 12.0 · The demo</p>
        <h2 id="demo-title">One shop, two versions.</h2>
        <p>I built two versions of Souk Express, a fictional Tunisian online shop, for our TuniHack demo. The first run gave the jury 19 findings to explore, three of them critical.</p>
        <p>Our AI council runs locally. For each finding under review, an auditor makes the case, a defender challenges it and a judge weighs the evidence. Developers can follow the citations and export an action plan in French or English.</p>
        <p>When we ran Audito on the second version, it confirmed that all 19 findings had been resolved.</p>
        <a className="external" href="https://github.com/KallelMohamedAmine/Audito/blob/HEAD/docs/video/audit-blanc-demo.mp4" target="_blank" rel="noreferrer">
          Watch our TuniHack demo <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
