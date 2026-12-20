"use client";

import { ProjectPrint } from "./Figures";
import { IndexPrint } from "./IndexPrint";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAllProjects, type Project } from "@/lib/content";
import { Glyph } from "@/components/eggs/Glyph";
import { getStudy, studies } from "./Studies";
import { useSingleTakeMode } from "@/lib/eggs/singleTake";
import { navigateWithTransition } from "@/lib/eggs/navigateWithTransition";
import { useReducedMotion } from "@/lib/useReducedMotion";

const glyphs = new Set(["qrail", "cr3m3-brul33", "sockets-tp", "drose", "tutoring-manager", "devify"]);

export function ProjectDetail({project}: {project: Project}) {
  const router = useRouter();
  const singleTake = useSingleTakeMode();
  const reduced = useReducedMotion();
  const study = getStudy(project.id);
  const back = study ? "/#work" : "/#directory";
  const order = study ? Object.keys(studies) : getAllProjects().filter(item=>!getStudy(item.id)).map(item => item.id);
  const position = order.indexOf(project.id);
  const nextId = order[(position + 1) % order.length];
  const next = getAllProjects().find(item => item.id === nextId)!;

  function onBackClick(event: React.MouseEvent) {
    if (!singleTake) return;
    event.preventDefault();
    navigateWithTransition(router, back, reduced);
  }

  return (
    <article className={"shell feature " + project.id}>
      <div className="breadcrumb">
        <Link href={back} onClick={onBackClick}>← {study ? "Back to work" : "Project index"}</Link>
        <span>{study ? "Case study" : "Project"} · {String(position + 1).padStart(2, "0")} / {String(order.length).padStart(2,"0")}</span>
      </div>
      <div className="spread">
        <div className="feature-title">
          <p className="eyeline">
            {!study && <IndexPrint id={project.id} />}
            {study?.label ?? project.result ?? project.kind + " / " + project.year}
          </p>
          <h1 style={singleTake ? {viewTransitionName:"take-title-" + project.id} : undefined}>
            {project.title}
            {glyphs.has(project.id) && <Glyph id={project.id} className="ml-3 align-middle" />}
          </h1>
          {(study || project.subtitle) && <p className="question">{study?.prompt ?? project.subtitle}</p>}
          {study && <p className="intro-text">{study.intro}</p>}
          {project.links.repo && <a className="external" href={project.links.repo} target="_blank" rel="noreferrer">View repository <span aria-hidden="true">↗</span></a>}
        </div>
        {study ? <ProjectPrint id={project.id} detail/> :
          <div className="case-description">
            <p>{project.blurb}</p>
            {project.detail && <p>{project.detail}</p>}
            {project.evidence && <><h2>My contribution</h2><ul>{project.evidence.highlights.map(item => <li key={item}>{item}</li>)}</ul></>}
          </div>}
      </div>
      {study && <section className="case-notes">
        <study.Figure/>
        <div className="case-description">
          <p className="eyeline">Engineering notes</p>
          <h2>{study.question}</h2>
          <p>{study.insight}</p>
          <p>{study.note}</p>
          <a className="external" href={study.href} target="_blank" rel="noreferrer">{study.evidence} <span aria-hidden="true">↗</span></a>
        </div>
      </section>}
      <dl className="credits">
        {project.context && <div><dt>Context</dt><dd>{project.context}</dd></div>}
        {project.team?.length && <div><dt>Teammates</dt><dd>{project.team.join(" · ")}</dd></div>}
        <div><dt>Tools</dt><dd>{project.stack.join(" · ")}</dd></div>
      </dl>
      <Link className="turn-page" href={"/work/" + next.id + "/"}>
        <span>{study ? "Next study" : "Next project"}</span><strong>{next.title} ↗</strong>
      </Link>
    </article>
  );
}
