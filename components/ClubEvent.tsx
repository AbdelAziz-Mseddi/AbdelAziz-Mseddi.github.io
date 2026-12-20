import { useState } from "react";

const stages = [
  { name: "Submit", status: "Pending approval", detail: "The organizer adds a cover, a start time and a venue. An administrator can now review the event." },
  { name: "Publish", status: "On the calendar", detail: "An administrator approves the workshop. Students across campus can see when and where to meet." },
  { name: "Review", status: "Ready for review", detail: "The workshop has ended. The organizer records attendance and rates how the evening went." },
  { name: "Archive", status: "In club history", detail: "The organizer saves the review. Students can now select the workshop and leave feedback for the club." },
];

export function ClubEvent() {
  const [step, setStep] = useState(0);
  const stage = stages[step];
  return (
    <section className="case-notes club-event" id="example" aria-labelledby="event-title">
      <figure className="sheet">
        <figcaption><i>Night sky workshop</i><span>Example event</span></figcaption>
        <svg viewBox="0 0 540 204" aria-hidden="true">
          <defs>
            <linearGradient id="event-sky" x2="0" y2="1">
              <stop stopColor="#111123"/><stop offset=".7" stopColor="#582d39"/><stop offset="1" stopColor="#fa9558"/>
            </linearGradient>
            <radialGradient id="event-light">
              <stop stopColor="#ffc685" stopOpacity=".56"/><stop offset="1" stopColor="#ff9842" stopOpacity="0"/>
            </radialGradient>
            <clipPath id="poster"><path d="M0 0H540V204H0Z"/></clipPath>
            <g id="club-arch" stroke="currentColor" fill="none">
              <path d="M-33 0V-22a33 33 0 0 1 66 0V0M-29 0V-22a29 29 0 0 1 58 0V0M-33-21h7M26-21h7"/>
            </g>
          </defs>
          <g clipPath="url(#poster)">
            <path d="M0 0H540V204H0Z" fill="url(#event-sky)"/>
            {Array.from({length: 88}, (_, i) => (
              <circle key={i} cx={(i * 157) % 540} cy={(i * 83 + i*i) % 115} r={i % 7 ? .9 : 1.65}
                fill="#ffe5bb" opacity={.34 + i%5 * .15}/>
            ))}
            <path d="M36 132Q264-80 504 132" fill="none" stroke="currentColor" strokeDasharray="2 6"/>
            {[88, 207, 332, 449].map((x, i) => (
              <g key={x} transform={`translate(${x} ${[90,34,34,90][i]})`}>
                {i === step && <circle r="84" fill="url(#event-light)"/>}
                <circle r={i === step ? 14 : 4} fill={i <= step ? "#fff1ca" : "#341d2a"} stroke="currentColor"/>
              </g>
            ))}
            <path d="M0 141H158L198 104H342L382 141H540V204H0Z" fill="#0d0a10"/>
            <g fill="none" stroke="currentColor">
              <path d="M0 141H158L198 104H342L382 141H540M0 146H160L201 110H339L380 146H540M185 130H355M0 201H540"/>
              <circle cx="270" cy="120" r="5"/>
              {[37, 114, 426, 503].map(x => <use key={x} href="#club-arch" transform={`translate(${x} 201) scale(.89)`}/>)}
              {[192, 270, 348].map(x => <use key={x} href="#club-arch" transform={`translate(${x} 201) scale(1 1.2)`}/>)}
            </g>
          </g>
        </svg>
        <div className="study-options" role="group" aria-label="Workshop stage">
          {stages.map(({name}, i) => <button type="button" key={name} aria-pressed={step === i}
            onClick={() => setStep(i)}>{name}</button>)}
        </div>
        <output aria-atomic="true"><strong>{stage.status}</strong>{stage.detail}</output>
      </figure>
      <div className="case-description">
        <p className="eyeline">Club dashboard</p>
        <h2 id="event-title">After the last student leaves</h2>
        <p>When a club plans its next workshop, two questions come up. How many people came last time? What would they change?</p>
        <p>I built the review queue that appears when an event ends. Saving the organizer’s report moves it into club history and opens it for student feedback. I also worked on integrating that flow into our Symfony rewrite.</p>
        <a className="external" href="https://github.com/AbdelAziz-Mseddi/Web-Dev-Project/commit/c975e3eb5e03ddf2b4fda05d73faf6a1f27b4906" target="_blank" rel="noreferrer">See the event review code <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}
