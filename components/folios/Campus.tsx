import { useState } from "react";

const waveform = [3, 7, 4, 13, 22, 10, 32, 25, 8, 12, 4, 3, 7, 16, 8, 5, 3, 10, 24, 31, 17, 26, 11, 6, 9, 3, 6, 15, 8, 4, 2];

function VoiceCheck() {
  const [voice, setVoice] = useState(true);
  const [raw, setRaw] = useState(90);
  const score = voice ? raw : Math.min(raw, 55);
  const verdict = score < 30 ? "Verified" : score <= 70 ? "Suspicious" : "Fake";

  let explanation;
  if (voice) {
    explanation = `With a voice result, the score stays at ${score}%.`;
  } else if (verdict === "Verified") {
    explanation = `The score is ${score}%. Only the words were checked.`;
  } else if (score < raw) {
    explanation = `Without a voice result, ${raw}% drops to ${score}%.`;
  } else {
    explanation = `The score stays at ${score}% because it already falls within the 55% cap.`;
  }

  return (
    <figure className="experiment">
      <figcaption><span>Voice detection</span><small>Illustrative scores</small></figcaption>
      <svg viewBox="0 0 560 260" role="img" aria-label={`AI generation score with ${voice ? "voice and transcript" : "transcript only"}. Raw score ${raw}%, final score ${score}%.`}>
        <g stroke="currentColor" strokeWidth="2">
          <text x="14" y="35">Voice</text>
          <g opacity={voice ? 1 : 0.45}>
            <path d="M14 82H196" opacity=".5"/>
            {waveform.map((h, i) => (
              <path key={i} d={`M${15 + i * 6} ${82 - h}v${2 * h}`} strokeWidth="3" strokeLinecap="round"/>
            ))}
            <path d="M206 82H224C254 82 229 140 266 140" strokeDasharray={voice ? undefined : "5 5"}/>
          </g>
          {!voice && <path d="M228 101l26 22m0-22-26 22" strokeWidth="3"/>}
          <text x="14" y="158">Transcript</text>
          <path d="M14 180h48m7 0h22m7 0h69m7 0h22M14 193h23m7 0h63m7 0h36m7 0h39M14 206h66m7 0h28m7 0h74M14 219h34m7 0h54m7 0h17" strokeWidth="4"/>
          <path d="M206 199H224C254 199 229 140 266 140H288m-10-9 10 9-10 9"/>
          <g transform="translate(418 140)" textAnchor="middle">
            <path d="M-97 56a112 112 0 1 1 194 0M-77 44a89 89 0 1 1 154 0" opacity=".45"/>
            {Array.from({ length: 41 }, (_, i) => (
              <path key={i} transform={`rotate(${i * 6 - 120})`} d={i % 4 ? "M0-109v7" : "M0-109v17"} />
            ))}
            <path transform={`rotate(${score * 2.4 - 120})`} d="M-4 0 0-88 4 0Z" fill="currentColor"/>
            <circle r="10"/><circle r="4" fill="currentColor"/>
            <text x="-97" y="84">0</text>
            <text x="97" y="84">100</text>
            <text transform="translate(0 61) scale(1.8)">{score}%</text>
            <text y="99">AI score</text>
          </g>
        </g>
      </svg>
      <label>
        Raw AI score <span aria-hidden="true">· {raw}%</span>
        <input type="range" min="0" max="100" value={raw} aria-valuetext={`${raw}%`}
          onChange={event => setRaw(event.currentTarget.valueAsNumber)} />
      </label>
      <div className="choices" role="group" aria-label="Available checks">
        <button type="button" aria-pressed={!voice} onClick={() => setVoice(false)}>Words only</button>
        <button type="button" aria-pressed={voice} onClick={() => setVoice(true)}>Words + voice</button>
      </div>
      <output>Lumen labels the clip “{verdict}”. {explanation}</output>
    </figure>
  );
}

function Bicycle() {
  return (
    <g stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      {[-45, 45].map(x => (
        <g key={x} transform={`translate(${x} 0)`}>
          <circle r="33"/><circle r="29" strokeWidth="1"/>
          <path d="M0-29v58M-29 0h58M-20-20l40 40M20-20l-40 40" strokeWidth="1" opacity=".55"/>
          <circle r="3" fill="currentColor"/>
        </g>
      ))}
      <path d="M-45 0-16-42H27L-5 0H-45ZM-5 0-20-55M45 0 23-58l13-4" strokeWidth="4"/>
      <path d="M-30-56h19M33-62h9" strokeWidth="6"/>
      <circle cx="-5" r="8"/>
      <path d="M-5 0l6 14h7M-71-39h36l-10 39"/>
    </g>
  );
}

const arrivals = [
  { label: "Set off", result: "INSAT has one free dock. Anyone can take it while you ride." },
  { label: "You first", result: "You take the last dock. The trip ends and ten minutes cost 0.50 DT." },
  { label: "Other rider first", result: "Another rider takes the last dock. Your trip timer keeps running." },
] as const;

function LastDock() {
  const [stage, setStage] = useState(0);
  const parked = stage === 1;
  const blocked = stage === 2;
  return (
    <figure className="experiment">
      <figcaption><span>The last dock</span><small>Illustrative ride</small></figcaption>
      <svg viewBox="0 0 560 260" role="img" aria-label={`Two docks at INSAT. The left one is ${parked ? "occupied by your bike" : blocked ? "taken by another rider" : "free"}. The right one is taken.`}>
        <g stroke="currentColor" strokeWidth="2" strokeLinejoin="round" textAnchor="middle">
          <path d="M195 67 376 13 557 67ZM220 67 376 21 532 67M204 73H548"/>
          <text x="376" y="59">INSAT</text>
          <path d="M202 192H550M209 198H543M376 81V188" opacity=".45"/>
          {[blocked, true].map((taken, i) => (
            <g key={i} transform={`translate(${290 + i * 172} 154)`}>
              <path d="M-81 37h38l-23-23h-15Zm162 0H43l23-23h15Z" fill="currentColor" fillOpacity=".15"/>
              <text y="84">{taken ? "Taken" : parked ? "You" : "Free"}</text>
              {taken ? <g opacity=".55"><Bicycle/></g> : !parked && (
                <path d="M-64-38H64V5H-64Z" strokeDasharray="6 6"/>
              )}
            </g>
          ))}
          {parked ? (
            <g transform="translate(94 132) rotate(-6)">
              <path d="M-68-70H68V-8a8 8 0 0 0 0 16V70H-68V8a8 8 0 0 0 0-16Z" fill="currentColor" fillOpacity=".07"/>
              <path d="M-54 0H54" strokeDasharray="4 5"/>
              <path d="M-41-51v9m6-9v9m10-9v9m5-9v9m9-9v9m12-9v9m6-9v9m9-9v9m7-9v9m12-9v9m5-9v9" strokeWidth="4"/>
              <text y="-15">10 min</text>
              <text transform="translate(0 40) scale(1.2)">0.50 DT</text>
            </g>
          ) : <path d="M16 192H171"/>}
          <g transform={`translate(${parked ? 290 : 94} 154)`}>
            <Bicycle/>
            <path d="M-8 49h16l-8 9Z" fill="currentColor"/>
            {!parked && <text y="84">You</text>}
          </g>
          {blocked && <path d="M178 118l25 25m0-25-25 25" strokeWidth="4"/>}
        </g>
      </svg>
      <div className="choices" role="group" aria-label="Order of arrival">
        {arrivals.map(({ label }, i) => (
          <button key={label} type="button" aria-pressed={stage === i} onClick={() => setStage(i)}>{label}</button>
        ))}
      </div>
      <output>{arrivals[stage].result}</output>
    </figure>
  );
}

export const campus = {
  lumen: {
    label: "Menacraft · 2026",
    prompt: "Who wrote it? Who actually said it?",
    intro: "A person can read an AI-written script aloud. Our Menacraft team built Lumen to check media, investigate the context of a claim and assess its source. I documented how the verification engines combine evidence and where the scores need caution.",
    question: "What can a transcript prove?",
    insight: "Lumen runs two voice checks in parallel with transcription. It weighs the available results and explains the score. Try the same raw score with and without a voice result.",
    note: "At 90%, the example crosses the threshold for “Fake” with voice evidence. With words alone, the engine caps the score at 55% and returns “Suspicious”. A script can raise a question about the clip, but the voice itself still needs checking.",
    evidence: "Read the audio scoring logic",
    href: "https://github.com/khaledbaccour/lumen/blob/f0d8aefb12744edaea4ca38ab7eaa1fbdbd53182/lib/verification-engine.ts#L285-L330",
    Figure: VoiceCheck,
  },
  "campus-connect": {
    label: "TRC 3.0 · Campus bike sharing",
    prompt: "From the dorms to INSAT by bike.",
    intro: "Our team prototyped a bike service for students. In CampusLoop, riders can check station availability, start a ride and pay by the minute. I worked on a second implementation, CyclO, connecting the phone app to the API and building the demo database.",
    question: "Who gets the last dock?",
    insight: "CampusLoop checks the dock again at arrival. Get there first and a ten-minute trip closes at 0.50 DT. If another rider beats you to it, the trip stays active. Choosing a destination leaves the dock available to everyone.",
    note: "For CyclO, I wrote PostgreSQL scripts for 90 bikes across four stations. My checks compare the station inventory, 13 completed trips and the corresponding charge count so the team can start each demo from a known state.",
    source: "This ride illustrates the CampusLoop prototype. CyclO has a separate codebase.",
    Figure: LastDock,
  },
} as const;
