"use client";

import { SectionLink } from "./SectionLink";
import { useState, type KeyboardEvent } from "react";
import { Portrait } from "./Portrait";

const notes = [
  {
    id: "search",
    label: "ML & search",
    title: "Why can a case outrank a camera?",
    text: "Both listings can include the camera’s model number. I combined keyword matches with text and image embeddings so the product photo could help tell them apart.",
    takeaway: "A smaller model can save memory. I compared rankings before and after compression because counting matches would miss a swap at the top.",
  },
  {
    id: "backend",
    label: "Backend",
    title: "What if an event arrives twice?",
    text: "A payment can go through even if the reply gets lost. I built checkout and billing flows that let the sender retry without recording the payment twice.",
    takeaway: "I’d send the same confirmation twice, then a third with a new payment ID for the same amount. Three messages should add up to two payments.",
  },
  {
    id: "infra",
    label: "Infrastructure",
    title: "How do I follow a request?",
    text: "I use Grafana to spot a slowdown, then follow one request through the service logs in Loki. A shared request ID tells me which entries belong together.",
    takeaway: "If the servers’ clocks disagree, a reply can appear to come before the request. I’d measure how long each service took using its own clock.",
  },
  {
    id: "hardware",
    label: "Hardware",
    title: "How wide is a pulse?",
    text: "At a Securinets workshop, my team used Saleae Logic to trace signals from an IoT device. We won the hardware challenge.",
    takeaway: "A signal can rise every eight microseconds whether it stays high for two or six. Counting pulses would miss the difference. I measure from rise to fall to get the width.",
  },
];

export function About() {
  const [index, setIndex] = useState(0);

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const count = notes.length;
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = (index + count - 1) % count; break;
      case "ArrowRight": next = (index + 1) % count; break;
      case "Home": next = 0; break;
      case "End": next = count - 1; break;
      default: return;
    }
    event.preventDefault();
    setIndex(next);
    event.currentTarget.querySelectorAll("button")[next].focus();
  }

  return (
    <section className="shell chapter profile" id="about" aria-labelledby="profile-title">
      <p className="eyeline">02 / About</p>
      <Portrait />
      <div className="person">
        <h2 id="profile-title">I’m AbdelAziz<span>.</span></h2>
        <p>
          You can call me <strong>Zizou</strong>. I’m a part-time AI engineer at <strong>Rém Data &amp; AI</strong> and
          a third-year software engineering student at <strong>INSAT</strong> in Tunis.
        </p>
        <p>
          Exam tomorrow? My <SectionLink href="#notes">first two years of notes and practice exams</SectionLink> are yours. Pass them on.
        </p>
        <div className="notebook" id="stack">
          <div role="tablist" aria-label="Engineering notes" className="subjects" onKeyDown={navigate}>
            {notes.map(({ id, label }, i) => (
              <button key={id} type="button" role="tab" id={`subject-${id}`}
                aria-controls={`note-${id}`} aria-selected={i === index}
                tabIndex={i === index ? 0 : -1} onClick={() => setIndex(i)}>
                {label}
              </button>
            ))}
          </div>
          <div className="passage">
            {notes.map(({ id, title, text, takeaway }, i) => (
              <section key={id} role="tabpanel" id={`note-${id}`} aria-labelledby={`subject-${id}`}
                aria-hidden={i !== index} tabIndex={i === index ? 0 : undefined}>
                <h3>{title}</h3>
                <p>{text}</p>
                <p>{takeaway}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
