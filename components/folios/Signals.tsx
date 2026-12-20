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
      <output>Duty cycle {(width / 8) * 100}%. The line stays high for {width} µs and low for {8 - width} µs.</output>
    </figure>
  );
}

// Offsets from our two clock connections, recorded in test 5a at 21:50:06 and 21:50:14.
function ClockService() {
  const [showReads, setShowReads] = useState(false);
  const [second, setSecond] = useState(8);
  const x = (s: number) => 42 + s * 7;
  const message = second < 8 ? "Client A is streaming. Client B hasn’t joined yet."
    : second < 60 ? "Both clients are receiving the time."
    : second < 68 ? "Client A has finished. Client B is still streaming."
    : "Both clients received a full minute of service.";

  return (
    <figure className="experiment">
      <figcaption><span>Clock service</span><small>{showReads ? "Illustrative reads" : "Recorded timings"}</small></figcaption>
      <div className="choices" role="group" aria-label="Clock experiment">
        <button type="button" aria-pressed={!showReads} onClick={() => setShowReads(false)}>Concurrent clients</button>
        <button type="button" aria-pressed={showReads} onClick={() => setShowReads(true)}>Message boundaries</button>
      </div>
      {showReads ? <ClockReads/> : <>
        <svg viewBox="0 0 560 260" role="img" aria-label="Two 60-second connections overlap from second 8 until second 60.">
          <rect x={x(8)} y="42" width={52*7} height="152" fill="currentColor" opacity=".08"/>
          <path d="M98 42V194M462 42V194" stroke="currentColor" strokeDasharray="4 4"/>
          <text x="280" y="27" textAnchor="middle">52 s together</text>
          {[0,8].map((start,i) => (
            <g key={start} transform={`translate(${x(start)} ${i ? 164 : 85})`}>
              <text x="210" y="-14" textAnchor="middle">Client {i ? "B" : "A"}</text>
              <rect width="420" height="23" stroke="currentColor" strokeWidth="2"/>
              <rect width={Math.max(0, Math.min(60, second-start)) * 7} height="23" fill="currentColor" opacity=".48"/>
              {Array.from({length:59}, (_, n) =>
                <path key={n} d={`M${7*(n+1)} 0v23`} stroke="currentColor" opacity=".55"/>)}
            </g>
          ))}
          <path d={`M${x(second)} 39v166`} stroke="#fff" strokeWidth="3"/>
          {[0,8,60,68].map(t => <text key={t} x={x(t)} y="237" textAnchor="middle">{t}s</text>)}
        </svg>
        <label>Elapsed time · {second} s
          <input type="range" min="0" max="68" value={second} aria-label="Elapsed time" aria-valuetext={`${second} seconds`}
            onChange={event => setSecond(event.target.valueAsNumber)}/>
        </label>
        <output>{message}</output>
      </>}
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
    <>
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
    </>
  );
}

export const signals = {
  "cr3m3-brul33": {
    label: "Securinets · Hardware CTF winner",
    prompt: "Reading an IoT device one pulse at a time.",
    intro: "Mayssam Hergli, Senda Derouiche and I won the hardware capture-the-flag at Securinets. We used Saleae Logic to inspect signals on a wire and work out how devices were talking to each other.",
    question: "What changes between two rising edges?",
    insight: "A logic analyzer lets me measure the time between transitions. In this sample, the line rises every eight microseconds. Move the falling edge and the frequency stays at 125 kHz, even as the pulse changes shape.",
    note: "Try two microseconds, then six. Both traces repeat at the same rate. The line spends a quarter of each cycle high in the first trace and three quarters in the second. That fraction is the duty cycle.",
    Figure: PulseWidth,
  },
  "sockets-tp": {
    label: "INSAT · Networking lab",
    prompt: "Three services running side by side.",
    intro: "I wrote the TCP and UDP servers in C for our networking lab. While one client streamed the time, my concurrent server sent a process count to a second client and a file to a third. Mohamed Amine Barkati built the clients.",
    question: "52 seconds of overlap",
    insight: "We started a second clock client eight seconds into a one-minute stream. Both received the time for the next 52 seconds. I used fork() to give each connection its own process so the server could keep accepting clients.",
    note: "I also tested how the sending rhythm changed the reads. With a pause between lines, the TCP client read 61 lines in 61 calls. Sent back to back, the same 61 lines arrived in 19 reads in one run.",
    evidence: "Read our lab report",
    href: "https://github.com/aminebarkati/networkingProject-sockets-interface/blob/8e8b57767de35ef1e05d9727103bcde42ddaab4b/COMPTE_RENDU.md#L418-L476",
    Figure: ClockService,
  },
} as const;
