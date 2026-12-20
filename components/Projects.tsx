"use client";

import { useState } from "react";
import Link from "next/link";
import { ProjectPrint } from "./Figures";
import { getProject } from "@/lib/content";
import { useProjectTake } from "@/lib/eggs/navigateWithTransition";
import { ProjectIndex } from "./ProjectIndex";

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
  const [current,choose] = useState(0);
  const take = useProjectTake("work");
  return (
    <section id="work" className="shell chapter exhibition" aria-labelledby="work-title">
      <div className="work-line">
        <p className="eyeline">01 / Projects</p>
        <a href="#directory">Project index <span aria-hidden="true">↓</span></a>
      </div>
      <h2 id="work-title">Selected work<span>.</span></h2>
      <div className="exhibits">
        {selection.map(({id,label,text,caption},i)=>{
          const shot = take(id);
          return (
            <Link key={id} {...shot.link} className={"case-link "+id}
              data-current={current===i} onMouseEnter={()=>choose(i)} onFocus={()=>choose(i)}>
              <div className="case-lead">
                <div className="case-tag" style={shot.label}>{label}</div>
                <h3 style={shot.title}>{getProject(id)?.title} <span aria-hidden="true">↗</span></h3>
                <p>{text}</p>
              </div>
              <div className="print" aria-hidden="true">
                <ProjectPrint id={id}/>
                <div className="print-key"><b>Fig. 0{i+1}</b> <span/>{caption}</div>
              </div>
            </Link>
          );
        })}
      </div>
      <ProjectIndex featured={selection.map(item => item.id)} />
    </section>
  );
}
