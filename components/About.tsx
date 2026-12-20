"use client";

import { useState } from "react";
import { Portrait } from "./Portrait";

const notes = [
  {
    label: "ML & search",
    title: "How does a model change a decision?",
    text: "I trained models to predict rail delays, built a blind benchmark for an audit tool and worked on forecasting. In product search, I combined keyword matches with text and image embeddings, then measured which results moved when I compressed the model.",
    tech: "PyTorch · ONNX Runtime · Qdrant",
  }, {
    label: "Backend",
    title: "Who can change what?",
    text: "I built a Java API for tutoring sessions and gave student clubs control over their own events in PHP. At work, I’ve built checkout and billing workflows, handled duplicate events and made interrupted jobs resumable.",
    tech: "Spring Boot · Symfony · FastAPI · PostgreSQL",
  }, {
    label: "Infrastructure",
    title: "What happens after a merge?",
    text: "I used Linux and Docker at GDG and built CI pipelines for small projects. I’ve since worked on automated releases, database migrations, health checks and rollback safeguards. I use logs and dashboards to follow a request across services.",
    tech: "Docker · GitHub Actions · Grafana · Loki",
  }, {
    label: "Hardware",
    title: "What can you learn from a signal?",
    text: "At INSAT, I studied circuits and signals and co-wrote a report on direct memory access. At a Securinets workshop, my team used a logic analyzer to read an IoT device’s signals and won the hardware challenge.",
    tech: "Saleae Logic · Signal analysis · Protocol debugging",
  },
];

export function About() {
  const [index,setIndex] = useState(0);
  const entry = notes[index];
  return (
    <section className="shell chapter profile" id="about" aria-labelledby="profile-title">
      <p className="eyeline">02 / About</p>
      <Portrait />
      <div className="person">
        <h2 id="profile-title">I’m AbdelAziz<span>.</span></h2>
        <p>You can call me <strong>Zizou</strong>. I’m a part-time AI engineer at <strong>Rém Data &amp; AI</strong>. I build and evaluate machine learning systems, write the services around them and work on the infrastructure that runs them.</p>
        <p>I’m in my third year of software engineering at <strong>INSAT</strong> in Tunis. I organized <a href="#notes">two years of course notes and practice exams</a> so the next class can start studying without hunting for the right files.</p>
        <div className="notebook" id="stack">
          <div role="group" aria-label="Engineering notes" className="subjects">
            {notes.map((note,i)=><button key={note.label} type="button" aria-pressed={i===index} onClick={()=>setIndex(i)}>{note.label}</button>)}
          </div>
          <div className="passage" aria-live="polite">
            <div key={entry.label}>
              <h3>{entry.title}</h3>
              <p>{entry.text}</p>
              <div className="material">{entry.tech}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
