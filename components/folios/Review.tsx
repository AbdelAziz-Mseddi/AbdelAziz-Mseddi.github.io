import { useState } from "react";

function ClaimReview() {
  const [timeline, setTimeline] = useState(false);
  const [tamper, setTamper] = useState(20);
  const [timing, setTiming] = useState(90);
  // The team's combined_fraud_score uses these weights. Keep the comparison
  // in tenths of a point so rounding never moves a score into another band.
  const tenths = 7 * tamper + 3 * timing;
  const band = tenths >= 800 ? "High" : tenths >= 500 ? "Medium" : "Low";
  const score = tenths / 10;
  return (
    <figure className="experiment">
      <figcaption><span>Claim review</span><small>Sample inputs</small></figcaption>
      <div className="choices" role="group" aria-label="Claim view">
        <button type="button" aria-pressed={!timeline} onClick={() => setTimeline(false)}>Risk breakdown</button>
        <button type="button" aria-pressed={timeline} onClick={() => setTimeline(true)}>Check the clocks</button>
      </div>
      {timeline ? <ResetLink/> : <>
        <svg viewBox="0 0 560 212" role="img" aria-label={`Combined score ${score} out of 100. Medium risk begins at 50 and high risk at 80.`}>
          <text x="20" y="51" transform="scale(1.45)">{score} / 100</text>
          <text x="528" y="73" textAnchor="end">{band} risk</text>
          <g transform="translate(30 109)" stroke="currentColor">
            <path d="M0 0H500" strokeWidth="22" opacity=".14"/>
            <path d={`M0 0H${tamper * 3.5}`} strokeWidth="22"/>
            <path d={`M${tamper * 3.5} 0H${score * 5}`} strokeWidth="22" strokeDasharray="3 3"/>
            {Array.from({length: 51}, (_,i) => (
              <path key={i} d={`M${i * 10} 18v${i%5 ? 6 : 12}`} opacity=".65"/>
            ))}
            {[0, 50, 80, 100].map(n => <g key={n} transform={`translate(${n*5} 0)`}>
              <path d="M0-19V31" strokeWidth="2"/>
              <text y="58" textAnchor="middle">{n}</text>
            </g>)}
            <path d={`M${score*5} -15v30`} stroke="#fff" strokeWidth="3"/>
          </g>
        </svg>
        <label>Tampering · {tamper}%
          <input type="range" min="0" max="100" aria-label="Tampering score" value={tamper} onChange={e=>setTamper(e.target.valueAsNumber)}/>
        </label>
        <label>Timeline · {timing}%
          <input type="range" min="0" max="100" aria-label="Timeline score" value={timing} onChange={e=>setTiming(e.target.valueAsNumber)}/>
        </label>
        <output>{band} risk · {score} points. Tampering contributes {7*tamper/10} and timing contributes {3*timing/10}.</output>
      </>}
    </figure>
  );
}

function ResetLink() {
  const [aligned, setAligned] = useState(false);
  const minutes = aligned ? 3 : -3;
  const clickedAt = aligned ? "10:03" : "09:57";
  const clickX = 280 + 52 * minutes;
  const events = [
    { label: "Issued", time: "10:00", x: 280, y: 56, offset: 0 },
    { label: "Clicked", time: clickedAt, x: clickX, y: 204, offset: minutes },
  ];

  return (
    <>
      <svg viewBox="0 0 560 260" role="img" aria-label={`The timeline shows the link issued at 10:00 and clicked at ${clickedAt}.`}>
        <g stroke="currentColor">
          <path d="M20 130H540" strokeWidth="2" opacity=".5" />
          {Array.from({ length: 41 }, (_, i) => (
            <path key={i} transform={`translate(${20 + i * 13} 130)`}
              d={i % 4 ? "M0 -5V5" : "M0 -12V12"} strokeWidth="2" opacity=".5" />
          ))}
          <path d={`M280 98V130H${clickX}V162`} strokeWidth="3" />
          <path transform={`translate(${(280 + clickX) / 2} 130) scale(${Math.sign(minutes)} 1)`}
            d="M-6 -9L6 0L-6 9" strokeWidth="3" />
        </g>
        {events.map(({ label, time, x, y, offset }) => (
          <g key={label} transform={`translate(${x} ${y})`}>
            <g stroke="currentColor" strokeWidth="2">
              <circle r="42" />
              <circle r="37" opacity=".35" />
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} transform={`rotate(${i * 30})`} d="M0 -37V-31" />
              ))}
              <path d="M0 0V-21" transform={`rotate(${-60 + offset / 2})`} strokeWidth="5" />
              <path d="M0 6V-31" transform={`rotate(${offset * 6})`} strokeWidth="3" />
              <circle r="3" fill="currentColor" />
              <circle cy={130 - y} r="6" fill="currentColor" />
            </g>
            <g transform={`translate(${x > 280 ? -60 : 60} 0)`} textAnchor={x > 280 ? "end" : "start"}>
              <text y="-6">{label}</text>
              <text y="22">{time}</text>
            </g>
          </g>
        ))}
      </svg>
      <div className="choices" role="group" aria-label="Server clocks">
        <button type="button" aria-pressed={!aligned} onClick={() => setAligned(false)}>As logged</button>
        <button type="button" aria-pressed={aligned} onClick={() => setAligned(true)}>Clocks aligned</button>
      </div>
      <output>{aligned
        ? "With the clocks aligned, the click comes three minutes after the server issued the link."
        : "The click appears three minutes before the server issued the link."}</output>
    </>
  );
}

// These five readings are the dashboard's demo history. The visitor
// supplies a sixth reading, independent of the illustrative speed trace.
const trend = [70, 75, 80, 85, 87];
const chartY = (score: number) => 214 - score * 1.84;

function DriverDashboard() {
  const [drive, setDrive] = useState(false);
  const [score, setScore] = useState(84);
  const risk = score >= 85 ? "Low" : score >= 70 ? "Medium" : "High";
  const points = [...trend, score];
  return (
    <figure className="experiment">
      <figcaption><span>Driver dashboard</span><small>Sample data</small></figcaption>
      <div className="choices" role="group" aria-label="Driver view">
        <button type="button" aria-pressed={!drive} onClick={() => setDrive(false)}>Safety trend</button>
        <button type="button" aria-pressed={drive} onClick={() => setDrive(true)}>Replay a drive</button>
      </div>
      {drive ? <DriveTrace/> : <>
        <svg viewBox="0 0 560 260" role="img" aria-label={`Five weekly safety scores of 70, 75, 80, 85 and 87. New score ${score}.`}>
          {[0, 70, 85, 100].map(value => (
            <g key={value} transform={`translate(52 ${chartY(value)})`}>
              <text x="-8" y="7" textAnchor="end">{value}</text>
              <path d="M0 0H488" stroke="currentColor" opacity=".44" strokeDasharray="4 5"/>
            </g>
          ))}
          <polyline points={points.map((n,i)=>`${78+i*88},${chartY(n)}`).join(" ")} stroke="currentColor" strokeWidth="3"/>
          {points.map((n,i)=><g key={i} transform={`translate(${78+i*88} 0)`}>
            {i === trend.length && <circle cy={chartY(n)} r="17" fill="currentColor" opacity=".2"/>}
            <circle cy={chartY(n)} r="6" fill="currentColor"/>
            <text y="249" textAnchor="middle">{i===trend.length ? "Now" : `W${i+1}`}</text>
          </g>)}
        </svg>
        <label>New safety score · {score}
          <input type="range" min="0" max="100" aria-label="New safety score" value={score} onChange={e=>setScore(e.target.valueAsNumber)}/>
        </label>
        <output>{score} / 100 · {risk} risk. {score >= 85 ? "The score is in the lowest risk band." : score >= 70 ? "Low risk starts at 85." : "Scores below 70 fall in the highest risk band."}</output>
      </>}
    </figure>
  );
}

const speeds = [16, 21, 27, 34, 40, 45, 49, 51, 50, 46, 40, 32, 22, 13, 6, 2, 0];
const timeX = (second: number) => 52 + second * 30;
const speedY = (speed: number) => 212 - speed * 3;
const trace = speeds.map((speed, second) => `${timeX(second)},${speedY(speed)}`).join(" ");

function DriveTrace() {
  const [second, setSecond] = useState(4);
  const elapsed = second === 1 ? "1 second" : `${second} seconds`;
  const speed = speeds[second];
  const previous = speeds[Math.max(0, second - 1)];
  const change = speed > previous ? "sped up" : "slowed down";

  return (
    <>
      <p className="trace-unit">Speed in km/h · Illustrative drive</p>
      <svg viewBox="0 0 560 260" role="img" aria-label={`Speed rises from 16 to 51 km/h, then falls to zero. At ${elapsed} the speed is ${speed} km/h.`}>
        {[0, 20, 40, 60].map(value => (
          <g key={value} transform={`translate(0 ${speedY(value)})`}>
            <text x="38" y="7" textAnchor="end">{value}</text>
            <path d="M52 0H532" stroke="currentColor" strokeWidth="2"
              strokeDasharray={value ? "4 6" : undefined} opacity={value === 40 ? ".7" : ".25"} />
          </g>
        ))}
        {speeds.map((value, i) => (
          <g key={i} transform={`translate(${timeX(i)} 0)`}>
            <path d="M0 212v8" stroke="currentColor" strokeWidth="2" />
            {i % 2 === 0 && <text y="247" textAnchor="middle">{i}s</text>}
            {value === 40 && <circle cy={speedY(value)} r="11" stroke="currentColor" strokeWidth="2" />}
          </g>
        ))}
        <polyline points={trace} stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        {second > 0 && (
          <g stroke="currentColor">
            <rect x={timeX(second - 1)} y="32" width="30" height="180" fill="currentColor" opacity=".1" />
            <line x1={timeX(second - 1)} y1={speedY(previous)} x2={timeX(second)} y2={speedY(speed)} strokeWidth="7" />
          </g>
        )}
        <g transform={`translate(${timeX(second)} 0)`}>
          <path d="M0 20V212" stroke="currentColor" strokeWidth="2" />
          <path d="M-8 12H8L0 24Z" fill="currentColor" />
          <circle cy={speedY(speed)} r="7" fill="currentColor" />
        </g>
      </svg>
      <label>
        Time into drive<span aria-hidden="true"> · {second} s</span>
        <input type="range" min="0" max={speeds.length - 1} value={second}
          aria-valuetext={elapsed} onChange={event => setSecond(event.currentTarget.valueAsNumber)} />
      </label>
      <output>{second === 0
        ? `The first reading is ${speed} km/h.`
        : `The car ${change} from ${previous} to ${speed} km/h in one second.`}</output>
    </>
  );
}

export const review = {
  "logz-fraudec": {
    label: "Dauphine Tunis + EY · 2026",
    prompt: "Can the claims team trust this timeline?",
    intro: "Our team built a tool insurers can run on their own servers to review the logs behind cyber insurance claims. I built the Streamlit dashboard where a reviewer can upload a log, inspect the events behind a risk score and export a report.",
    question: "A suspicious timestamp is one clue",
    insight: "Our model gives 70% of the weight to signs of tampering and 30% to timeline anomalies. In the sample claim, the timeline scores 90 out of 100. The combined score is only 41. I made both components visible so reviewers could see why.",
    note: "Open “Check the clocks” to inspect an example. A click appears three minutes before a reset link was issued. Correcting a six-minute clock difference puts the events back in order.",
    evidence: "Explore the review dashboard",
    href: "https://github.com/aminebarkati/FEIV-Project-V1.0/blob/56e8d08395117a0d9c5e4a3439c76de8cd7336ca/app.py#L188-L322",
    Figure: ClaimReview,
  },
  "driveguard-ai": {
    label: "Hack For Good 4.0 · Top 10 finalist",
    prompt: "What goes into a driver’s score?",
    intro: "At Hack For Good, our team built an insurance prototype that scored driving patterns from braking, acceleration and fatigue signals. I built the dashboard and connected it to a live feed of driving events over Socket.IO.",
    question: "One point changes the risk band",
    insight: "Try 84, then 85. Our prototype moves the driver from medium to low risk. The five earlier points come from the demo dashboard. Each new score updates the trend, so the driver can see how it compares with previous weeks.",
    note: "I wrote the code that processes incoming scores and keeps the last eight incidents. The separate drive replay shows why context matters. At four seconds the car accelerates through 40 km/h. At ten seconds it slows through the same speed.",
    evidence: "See how I handled live updates",
    href: "https://github.com/seifeddinebhiri-netizen/hackathon-junior-INSAT-elites-/blob/cc33d2c3894560f6f92775cfc98c8cfd8e51bd44/dashBoard_webApp/frontend/src/contexts/DashboardDataContext.tsx",
    Figure: DriverDashboard,
  },
} as const;
