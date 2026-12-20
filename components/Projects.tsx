"use client";

import { useState } from "react";
import Link from "next/link";
import { SectionLink } from "./SectionLink";
import { ProjectPrint } from "./Figures";
import { getProject } from "@/lib/content";
import { useProjectTake } from "@/lib/eggs/navigateWithTransition";
import { ProjectIndex } from "./ProjectIndex";
import { useProjectFilter } from "./ProjectFilter";

const selection = [
  {
    id:"audito", label:"TuniHack 12.0 · Winner", caption:"Audit evidence",
    text:"We built a tool that helps Tunisian developers find and fix issues before a security audit.",
  },
  {
    id:"qrail", label:"Vectors in Orbit · Top 11 of 85", caption:"Station network",
    text:"Our simulator lets dispatchers compare three ways to handle a disruption across 50 stations.",
  },
  {
    id:"insativity", label:"INSAT · Campus events", caption:"Club calendar",
    text:"I built a dashboard for INSAT clubs to plan events, record turnout and collect student feedback.",
  },
];

export function Projects() {
  const [current,choose] = useState(0);
  const take = useProjectTake("work");
  const { setStudyFromIndex } = useProjectFilter();
  return (
    <section id="work" className="shell chapter exhibition" aria-labelledby="work-title">
      <div className="work-line">
        <p className="eyeline">01 / Projects</p>
        <SectionLink href="#directory">Project index <span aria-hidden="true">↓</span></SectionLink>
      </div>
      <h2 id="work-title">Selected work<span>.</span></h2>
      <div className="exhibits">
        {selection.map(({id,label,text,caption},i)=>{
          const shot = take(id);
          return (
            <Link key={id} {...shot.link} className={"case-link "+id}
              onNavigate={event => {
                setStudyFromIndex(false);
                shot.link.onNavigate?.(event);
              }}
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
