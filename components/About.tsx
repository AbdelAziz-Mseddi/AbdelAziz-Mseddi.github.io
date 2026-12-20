"use client";

import { useState, type KeyboardEvent } from "react";
import { Portrait } from "./Portrait";

const notes = [
  {
    id: "search",
    label: "ML & search",
    title: "Which products changed rank?",
    text: "I combined keyword matches with text and image embeddings, then compared product rankings before and after compressing the model. I’ve also trained models to predict rail delays, worked on forecasting and built a blind benchmark for an audit tool.",
    tech: "PyTorch · ONNX Runtime · Qdrant",
  },
  {
    id: "backend",
    label: "Backend",
    title: "What if an event arrives twice?",
    text: "I built checkout and billing workflows that handle duplicate events. I also made interrupted jobs resumable, built a Java API for tutoring sessions and wrote PHP permissions so each student club could manage its own events.",
    tech: "Spring Boot · Symfony · FastAPI · PostgreSQL",
  },
  {
    id: "infra",
    label: "Infrastructure",
    title: "How do I follow a request?",
    text: "I use logs and dashboards to trace a request from one service to the next. I used Linux and Docker at GDG and built CI pipelines for small projects. Since then I’ve worked on automated releases, database migrations, health checks and rollback safeguards.",
    tech: "Docker · GitHub Actions · Grafana · Loki",
  },
  {
    id: "hardware",
    label: "Hardware",
    title: "What’s on the wire?",
    text: "At a Securinets workshop, my team used a logic analyzer to read signals from an IoT device. We won the hardware challenge. At INSAT, I studied circuits and signals and co-wrote a report on direct memory access.",
    tech: "Saleae Logic · Signal analysis · Protocol debugging",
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
        <p>You can call me <strong>Zizou</strong>. I’m a part-time AI engineer at <strong>Rém Data &amp; AI</strong>. I train and evaluate machine learning models, build backend services and work on the infrastructure that runs them.</p>
        <p>I’m a third-year software engineering student at <strong>INSAT</strong> in Tunis. I’ve organized <a href="#notes">two years of course notes and practice exams</a> by module. If you’re studying here too, they’re yours to use.</p>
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
            {notes.map(({ id, title, text, tech }, i) => (
              <section key={id} role="tabpanel" id={`note-${id}`} aria-labelledby={`subject-${id}`}
                aria-hidden={i !== index} tabIndex={i === index ? 0 : undefined}>
                <h3>{title}</h3>
                <p>{text}</p>
                <div className="material">{tech}</div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
