import Link from "next/link";
import { useEffect } from "react";
import { fields, matchesField, useProjectFilter } from "./ProjectFilter";
import { getAllProjects } from "@/lib/content";
import { useProjectTake } from "@/lib/eggs/navigateWithTransition";
import { IndexPrint } from "./IndexPrint";

const projects = getAllProjects();

export function ProjectIndex({ featured }: { featured: string[] }) {
  const { field, setField, setStudyFromIndex } = useProjectFilter();
  const take = useProjectTake("directory");
  const filtered = projects.filter(p => matchesField(p, field));
  const entries = filtered.filter(p => !featured.includes(p.id));
  const studies = filtered.filter(p => featured.includes(p.id))
    .map(({ id, title }) => ({ id, title, shot: take(id) }));

  // A fresh visit can start another study from Selected work or from this index.
  useEffect(() => { setStudyFromIndex(false); }, [setStudyFromIndex]);

  return (
    <section className="directory" id="directory" aria-labelledby="index-title">
      <div className="index-heading">
        <div>
          <h3 id="index-title">Project index<span>.</span></h3>
          <p role="status" className="index-count">
            <span className="sr-only">{field.name}, </span>
            {entries.length} {entries.length === 1 ? "project" : "projects"}
            {studies.length > 0 && <> · {studies.length} {studies.length === 1 ? "case study" : "case studies"}</>}
          </p>
        </div>
        <div className="filters" role="group" aria-label="Filter projects">
          {fields.map(item => (
            <button key={item.name} type="button" onClick={() => setField(item)}
              aria-pressed={field === item}>{item.name}</button>
          ))}
        </div>
      </div>
      <ul className="index-rows">
        {entries.map(({ id, title, year, subtitle, stack }) => {
          const shot = take(id);
          return (
            <li key={id}>
              <Link className="index-project" {...shot.link}>
                <IndexPrint id={id} />
                <div>
                  <strong style={shot.title && { ...shot.title, display: "inline-block" }}>{title}</strong>
                  <p style={shot.label}>{subtitle ?? stack.slice(0, 2).join(" · ")}</p>
                </div>
                <span className="index-year">{year}</span>
                <span className="index-arrow" aria-hidden="true">↗</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {studies.length > 0 && (
        <div className="index-studies">
          <span style={studies.find(({ shot }) => shot.label)?.shot.label}>
            {studies.length === 1 ? "Case study" : "Case studies"}
          </span>
          {studies.map(({ id, title, shot }) => (
            <Link key={id} className={id} {...shot.link} style={shot.title}
              onNavigate={event => {
                setStudyFromIndex(true);
                shot.link.onNavigate?.(event);
              }}>
              {title} <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
