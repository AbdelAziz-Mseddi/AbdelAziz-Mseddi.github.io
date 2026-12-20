"use client";

import { ArtViewer } from "./ArtViewer";
import { ProjectPrint } from "./Figures";
import { IndexPrint } from "./IndexPrint";
import { matchesField, useProjectFilter } from "./ProjectFilter";
import { getFolio } from "./folios";
import { Plate } from "./folios/Plate";
import Link from "next/link";
import { SectionLink } from "./SectionLink";
import { getAllProjects, type Project } from "@/lib/content";
import { Glyph } from "@/components/eggs/Glyph";
import { glyphProjects } from "@/lib/eggs/kenz";
import { getStudy } from "./Studies";
import { useProjectTake } from "@/lib/eggs/navigateWithTransition";

const featuredArt = {
  audito: "A stack of fourteen glass plates with the seventh marked in red.",
  qrail: "A network of stations suspended above a relief map.",
  insativity: "Sunlight through the arches of a courtyard.",
};

function pageNumber(n: number) {
  return String(n).padStart(2, "0");
}

export function ProjectDetail({ project }: { project: Project }) {
  const { field, studyFromIndex } = useProjectFilter();
  const study = getStudy(project.id);
  const folio = getFolio(project.id);
  const featured = study ? project.id as keyof typeof featuredArt : null;
  const story = study ?? folio;
  const Demo = study && "Demo" in study ? study.Demo : undefined;
  const section = study && !studyFromIndex ? "work" : "directory";
  const take = useProjectTake(section, project.id);
  const back = take(project.id, `/#${section}`);
  const filtered = section === "directory" && field.lanes.length > 0;
  const order = getAllProjects().filter(item =>
    Boolean(getStudy(item.id)) === Boolean(study) && (!filtered || matchesField(item, field))
  );
  const position = order.findIndex(item => item.id === project.id);
  // A direct link can be outside the current selection. Rejoin at its first match.
  const next = order[position + 1] ?? (order.length > 1 ? order[0] : undefined);
  const forward = next && take(next.id);
  const group = filtered ? field.name : study ? "Case study" : "Project";
  const returnLabel = section === "work" ? "Back to work" : "Project index";

  return (
    <article className={"shell feature " + project.id + (folio ? " folio" : "")}>
      <div className="breadcrumb">
        <Link {...back.link}>← {returnLabel}</Link>
        <span>{position < 0 ? `Outside ${group}` : `${group} · ${pageNumber(position + 1)} / ${pageNumber(order.length)}`}</span>
      </div>
      <div className="spread">
        <div className="feature-title">
          <p className="eyeline" style={back.label}>
            {story?.label ?? project.result ?? project.kind + " / " + project.year}
          </p>
          <h1 style={back.title}>
            {project.title}
            {glyphProjects.has(project.id) && <Glyph id={project.id} className="ml-3 align-middle" />}
          </h1>
          {(story || project.subtitle) && <p className="question">{story?.prompt ?? project.subtitle}</p>}
          {story && <p className="intro-text">{story.intro}</p>}
          <div className="project-links">
            {story && <SectionLink className="jump-example" href="#example">{story.action} <span aria-hidden="true">↓</span></SectionLink>}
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
      {Demo && <Demo />}
      {story && <section className="case-notes" id={study && "notesId" in study ? study.notesId : "example"} aria-labelledby="engineering-question">
        <story.Figure/>
        <div className="case-description">
          <p className="eyeline">Engineering notes</p>
          <h2 id="engineering-question">{story.question}</h2>
          <p>{story.insight}</p>
          <p>{story.note}</p>
          {"href" in story && <a className="external" href={story.href} target="_blank" rel="noreferrer">{story.evidence} <span aria-hidden="true">↗</span></a>}
        </div>
      </section>}
      <dl className="credits">
        {project.context && <div><dt>Context</dt><dd>{project.context}</dd></div>}
        {folio && "source" in folio && <div><dt>Source</dt><dd>{folio.source}</dd></div>}
        {project.team?.length && <div><dt>Teammates</dt><dd>{project.team.join(" · ")}</dd></div>}
        <div><dt>Tools</dt><dd>{project.stack.join(" · ")}</dd></div>
      </dl>
      {next && forward ? (
        <Link className="turn-page" {...forward.link}>
          {folio && <IndexPrint id={next.id} />}
          <span style={forward.label}>
            {study ? "Next study" : "Next project"}{filtered && ` · ${field.name}`}
          </span>
          <strong style={forward.title}>{next.title} <span aria-hidden="true">↗</span></strong>
        </Link>
      ) : (
        <Link className="index-return" {...back.link}>← {returnLabel}</Link>
      )}
    </article>
  );
}
