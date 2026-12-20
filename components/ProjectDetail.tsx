"use client";

import { ArtViewer } from "./ArtViewer";
import { ProjectPrint } from "./Figures";
import { IndexPrint } from "./IndexPrint";
import { getFolio } from "./folios";
import { Plate } from "./folios/Plate";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAllProjects, type Project } from "@/lib/content";
import { Glyph } from "@/components/eggs/Glyph";
import { getStudy, studies } from "./Studies";
import { useSingleTakeMode } from "@/lib/eggs/singleTake";
import { navigateWithTransition } from "@/lib/eggs/navigateWithTransition";
import { useReducedMotion } from "@/lib/useReducedMotion";

const featuredArt = {
  audito: "A stack of fourteen glass plates with the seventh marked in red.",
  qrail: "A network of stations suspended above a relief map.",
  insativity: "Sunlight through the arches of a courtyard.",
};

const glyphs = new Set(["qrail", "cr3m3-brul33", "sockets-tp", "drose", "tutoring-manager", "devify"]);

export function ProjectDetail({project}: {project: Project}) {
  const router = useRouter();
  const singleTake = useSingleTakeMode();
  const reduced = useReducedMotion();
  const study = getStudy(project.id);
  const folio = getFolio(project.id);
  const featured = study ? project.id as keyof typeof featuredArt : null;
  const story = study ?? folio;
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
    <article className={"shell feature " + project.id + (folio ? " folio" : "")}>
      <div className="breadcrumb">
        <Link href={back} onClick={onBackClick}>← {study ? "Back to work" : "Project index"}</Link>
        <span>{study ? "Case study" : "Project"} · {String(position + 1).padStart(2, "0")} / {String(order.length).padStart(2,"0")}</span>
      </div>
      <div className="spread">
        <div className="feature-title">
          <p className="eyeline">
            {story?.label ?? project.result ?? project.kind + " / " + project.year}
          </p>
          <h1 style={singleTake ? {viewTransitionName:"take-title-" + project.id} : undefined}>
            {project.title}
            {glyphs.has(project.id) && <Glyph id={project.id} className="ml-3 align-middle" />}
          </h1>
          {(story || project.subtitle) && <p className="question">{story?.prompt ?? project.subtitle}</p>}
          {story && <p className="intro-text">{story.intro}</p>}
          <div className="project-links">
            {folio && <a className="jump-example" href="#example">{folio.action} <span aria-hidden="true">↓</span></a>}
            {project.links.repo && <a className="external" href={project.links.repo} target="_blank" rel="noreferrer">View repository <span aria-hidden="true">↗</span></a>}
          </div>
        </div>
        {featured ? (
          <ArtViewer id={featured} title={project.title} src={`/${featured}.webp`} alt={featuredArt[featured]}>
            <ProjectPrint id={featured} detail/>
          </ArtViewer>
        ) : folio ? <Plate id={folio.id} title={project.title} /> :
          <div className="case-description">
            <p>{project.blurb}</p>
            {project.detail && <p>{project.detail}</p>}
            {project.evidence && <><h2>My contribution</h2><ul>{project.evidence.highlights.map(item => <li key={item}>{item}</li>)}</ul></>}
          </div>}
      </div>
      {story && <section className="case-notes" id="example" aria-labelledby="engineering-question">
        <story.Figure/>
        <div className="case-description">
          <p className="eyeline">Engineering notes</p>
          <h2 id="engineering-question">{story.question}</h2>
          <p>{story.insight}</p>
          <p>{story.note}</p>
          {study && <a className="external" href={study.href} target="_blank" rel="noreferrer">{study.evidence} <span aria-hidden="true">↗</span></a>}
        </div>
      </section>}
      <dl className="credits">
        {project.context && <div><dt>Context</dt><dd>{project.context}</dd></div>}
        {project.team?.length && <div><dt>Teammates</dt><dd>{project.team.join(" · ")}</dd></div>}
        <div><dt>Tools</dt><dd>{project.stack.join(" · ")}</dd></div>
      </dl>
      <Link className="turn-page" href={"/work/" + next.id + "/"}>
        {folio && <IndexPrint id={next.id} />}
        <span>{study ? "Next study" : "Next project"}</span><strong>{next.title} ↗</strong>
      </Link>
    </article>
  );
}
