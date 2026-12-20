import { useState } from "react";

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
    <figure className="experiment">
      <figcaption><span>Password reset</span><small>Illustrative logs</small></figcaption>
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
    <figure className="experiment">
      <figcaption><span>Speed in km/h</span><small>Illustrative drive</small></figcaption>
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
    </figure>
  );
}

export const review = {
  "logz-fraudec": {
    label: "Dauphine Tunis + EY · 2026",
    prompt: "One reset link, two server clocks.",
    intro: "Our team built a tool insurers could run on their own servers to check cyber insurance claims for altered logs and impossible timelines. I built the Streamlit interface for reviewing the fraud risk score on each claim.",
    question: "How could someone use a link before it existed?",
    insight: "In this example, one server issues a password reset link and another logs the click. The second server’s clock runs six minutes slow. Sort both logs by time and the click comes first.",
    note: "For a real claim, I’d look for a record of the clock difference at the time of the incident. Checking the servers today tells me very little about how far apart their clocks were that morning.",
    Figure: ResetLink,
  },
  "driveguard-ai": {
    label: "Hack For Good 4.0 · Top 10 finalist",
    prompt: "The speedometer hits 40 twice.",
    intro: "Our insurance prototype scored drivers on braking, acceleration and signs of fatigue. I set up the backend structure, built the Next.js dashboard and connected it to live driving data over sockets. I also built the settings page and notifications bar.",
    question: "Is the car speeding up or slowing down?",
    insight: "Four seconds into this sample drive, the car has gone from 34 to 40 km/h. At ten seconds it’s dropped from 46 to 40. Keeping just one previous reading on screen makes the direction clear.",
    note: "If braking counts toward someone’s insurance premium, I’d want to see the brake signal for that same second. A car can lose speed on an uphill stretch without the driver ever touching the brake pedal.",
    Figure: DriveTrace,
  },
} as const;
