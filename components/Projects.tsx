"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getAllProjects, getLanes, getProject } from "@/lib/content";

const selection = [
  {
    id:"audito", label:"TuniHack 12.0 · Winner", caption:"Blind evaluation",
    text:"I built a blind test for our audit tool. All four modes found 31 issues and raised the same false alarm.",
  },
  {
    id:"qrail", label:"Vectors in Orbit · Top 11 of 85", caption:"Station network",
    text:"I trained models to predict how a delay at one station spreads through a rail network.",
  },
  {
    id:"insativity", label:"INSAT · Campus events", caption:"Club calendar",
    text:"I built the permissions that let student clubs share a calendar while managing their own events.",
  },
];

export function Projects() {
  const [filter, setFilter] = useState("all");
  const [current,choose] = useState(0);
  const filtered = getAllProjects().filter(project => filter === "all" || project.lanes.includes(filter));
  return (
    <section id="work" className="shell chapter exhibition" aria-labelledby="work-title">
      <p className="eyeline">01 / Projects</p>
      <h2 id="work-title">Selected work<span>.</span></h2>
      <div className="exhibits">
        {selection.map(({id,label,text,caption},i)=>(
          <Link key={id} href={"/work/"+id+"/"} className={"case-link "+id}
            data-current={current===i} onMouseEnter={()=>choose(i)} onFocus={()=>choose(i)}>
            <div className="case-lead">
              <div className="case-tag">{label}</div>
              <h3>{getProject(id)?.title} <span aria-hidden="true">↗</span></h3>
              <p>{text}</p>
            </div>
            <div className="print" aria-hidden="true">
              <Image src={"/"+id+".webp"} width={1600} height={1280} unoptimized alt=""/>
              <div className="print-key"><b>Fig. 0{i+1}</b> <span/>{caption}</div>
            </div>
          </Link>
        ))}
      </div>
      <details className="directory" id="directory">
        <summary>Project index <span>{getAllProjects().length} projects</span></summary>
        <div className="filters" role="group" aria-label="Filter projects">
          {[{id:"all",label:"All"}, ...getLanes()].map(lane => (
            <button type="button" key={lane.id} onClick={() => setFilter(lane.id)} aria-pressed={filter === lane.id}>{lane.label}</button>
          ))}
        </div>
        <div aria-live="polite">
          {filtered.map(project => (
            <Link key={project.id} className="entry" href={"/work/" + project.id + "/"}>
              <span>{project.year}</span><strong>{project.title}</strong>
              <span>{project.stack.slice(0, 3).join("  ·  ")}</span><span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </details>
    </section>
  );
}
