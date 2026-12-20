import { useState } from "react";

const duration = (value: number) => `${value} ${value === 1 ? "microsecond" : "microseconds"}`;

function PulseWidth() {
  const [width, setWidth] = useState(3);
  const span = width * 26;
  const fall = 96 + span;

  return (
    <figure className="experiment">
      <figcaption><span>Logic analyzer</span><small>Illustrative trace</small></figcaption>
      <svg viewBox="0 0 560 260" role="img"
        aria-label={`Two pulses rise at 0 and 8 microseconds. Each stays high for ${duration(width)} and low for ${duration(8 - width)}.`}>
        <g stroke="currentColor">
          <path d="M72 88H536M72 168H536M96 194H512" opacity=".35"/>
          {Array.from({ length: 17 }, (_, i) => (
            <g key={i} transform={`translate(${96 + i * 26} 0)`}>
              <path d="M0 58V194" strokeDasharray="3 5" opacity={i % 8 ? .2 : .6}/>
              <path d={i % 4 ? "M0 194v7" : "M0 194v15"} strokeWidth="2"/>
            </g>
          ))}
          <path d={`M96 47v16M96 55H512M${fall} 45v20M304 47v16M512 47v16`} strokeWidth="2"/>
          <path d={`M72 168H96V88h${span}V168H304V88h${span}V168H512`} strokeWidth="4"/>
        </g>
        {[96, 304].map(x => (
          <g key={x} fill="currentColor">
            <rect x={x} y="88" width={span} height="80" opacity=".13"/>
            <circle cx={x + span} cy="88" r="6"/>
          </g>
        ))}
        <text x="6" y="95">High</text>
        <text x="6" y="175">Low</text>
        <g textAnchor="middle">
          <text x={96 + span / 2} y="35">{width} µs</text>
          <text x={(fall + 304) / 2} y="35">{8 - width} µs</text>
          <text x="408" y="35">8 µs cycle</text>
          {[0, 4, 8, 12, 16].map(t => <text key={t} x={96 + t * 26} y="237">{t} µs</text>)}
        </g>
      </svg>
      <label>
        Pulse width <span aria-hidden="true">· {width} µs</span>
        <input type="range" min="1" max="7" value={width}
          aria-valuetext={duration(width)}
          onChange={event => setWidth(event.currentTarget.valueAsNumber)}/>
      </label>
      <output>The line stays low for {8 - width} µs before the next rise at 8 µs.</output>
    </figure>
  );
}

const readings = [
  { label: "TCP joined", count: 1, result: "One TCP read returns both lines. The newline marks show where to split the text." },
  { label: "TCP split", count: 3, result: "The middle read holds the end of the first line and the start of the second." },
  { label: "UDP", count: 2, result: "The server sends one line per datagram. Each UDP read here returns one complete line." },
];

function ClockReads() {
  const [reading, setReading] = useState(readings[0]);
  const { count, result } = reading;
  const span = 540 / count;
  const reads = count === 1 ? "1 read" : `${count} reads`;

  return (
    <figure className="experiment">
      <figcaption><span>Clock service</span><small>Illustrative reads</small></figcaption>
      <svg viewBox="0 0 560 260" role="img"
        aria-label={`The server writes two 18-byte lines. The client receives all 36 bytes in ${reads}.`}>
        <text x="12" y="32">Server</text>
        <text x="548" y="32" textAnchor="end">2 writes × 18 bytes</text>
        {["09:41:07", "09:41:08"].map((time, i) => (
          <g key={time} transform={`translate(${10 + i * 270} 52)`}>
            <rect x="3" width="264" height="52" stroke="currentColor" strokeWidth="2"/>
            <text x="135" y="33" textAnchor="middle">Il est {time} !↵</text>
          </g>
        ))}
        {Array.from({ length: 36 }, (_, i) => (
          <path key={i} d={`M${17.5 + i * 15} 104v52`} stroke="currentColor"
            strokeWidth={i % 18 === 17 ? 3 : 1} opacity={i % 18 === 17 ? 1 : .28}/>
        ))}
        {Array.from({ length: count }, (_, i) => (
          <g key={i} transform={`translate(${10 + i * span} 156)`}>
            <rect x="3" width={span - 6} height="52" stroke="currentColor" strokeWidth="2"
              fill="currentColor" fillOpacity=".12"/>
            <text x={span / 2} y="33" textAnchor="middle">{36 / count} bytes</text>
          </g>
        ))}
        <text x="12" y="242">Client</text>
        <text x="548" y="242" textAnchor="end">{reads}</text>
      </svg>
      <div className="choices" role="group" aria-label="How the client receives the lines">
        {readings.map(option => (
          <button key={option.label} type="button" aria-pressed={reading === option}
            onClick={() => setReading(option)}>{option.label}</button>
        ))}
      </div>
      <output>{result}</output>
    </figure>
  );
}

export const signals = {
  "cr3m3-brul33": {
    label: "Securinets · Hardware CTF winner",
    prompt: "A longer pulse can repeat just as often.",
    intro: "At a Securinets workshop on IoT devices, we used Saleae Logic to trace digital signals and debug the protocols that devices use to communicate. Mayssam Hergli, Senda Derouiche and I won the hardware capture-the-flag as CR3M3 BRUL33.",
    question: "Which two edges tell you the width?",
    insight: "The pulse begins when the line rises. The time until it falls is the pulse width. Measure from that same rise to the next rise for the period, the length of a full cycle.",
    note: "A counter that records only rising edges would see the same two ticks at every setting here. To tell a short pulse from a long one, it would need to record when the line falls too.",
    Figure: PulseWidth,
  },
  "sockets-tp": {
    label: "INSAT · Networking lab",
    prompt: "How did 61 lines fit into 19 reads?",
    intro: "For a networking course at INSAT, I wrote TCP and UDP clients in C using BSD sockets on Unix. The TCP server sent the time in French once a second for a minute, then signed off with “Au revoir.”",
    question: "Where does one message end?",
    insight: "TCP delivers bytes in order. A read can stop halfway through a line or return several at once. The UDP server puts each line in a separate datagram, which keeps the lines distinct.",
    note: "I documented the protocol and wrote tests that counted calls to recv() that returned data. With a second between sends, the TCP client recorded 61 reads. In one run without the pause, it recorded 19. Both runs delivered all 61 lines.",
    Figure: ClockReads,
  },
} as const;
