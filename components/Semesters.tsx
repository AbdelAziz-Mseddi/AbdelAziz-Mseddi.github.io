"use client";

import { useRef, useState } from "react";
import { ARCHIVE, type ArchiveEntry, type Course } from "@/content/archive";
import { Diagram } from "./Books";

function terms(text: string) {
  const normalized = text.trim().toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(?:semester|semestre|sem|s)[\s.-]*(ii?|[12])\b/g,
      (_, number: string) => number === "i" || number === "1" ? "s1" : "s2");
  return normalized.match(/s[12]\b|[a-z]+\+*|\d+/g) ?? (normalized ? [normalized] : []);
}

const years = ARCHIVE.map(entry => ({
  entry,
  semesters: entry.semesters.map((courses, i) => {
    const label = `${entry.subtitle} S${i + 1}`;
    return {
      label,
      number: i + 1,
      courses: courses.map(course => ({
        ...course,
        words: terms(`${course.title} ${course.aliases} ${label}`),
      })),
    };
  }),
}));
const labels = years.flatMap(year => year.semesters.map(term => term.label));

function matches(words: string[], keywords: string[]) {
  return keywords.every(term => {
    // Course numbers (Analyse II) are independent of semester filters (GL S2).
    const key = term === "1" ? "i" : term === "2" ? "ii" : term;
    if (/^(i|ii|os|bd|tx|gl)$/.test(key)) return words.includes(key);
    return words.some(word => word.startsWith(key));
  });
}

function YearFolder({ entry }: { entry: ArchiveEntry }) {
  return (
    <a className="year-folder" href={entry.href} target="_blank" rel="noreferrer">
      Open {entry.subtitle} year folder <span aria-hidden="true">↗</span>
      <span className="sr-only"> in Google Drive (new tab)</span>
    </a>
  );
}

function CourseLink({ course, entry, label }: { course: Course; entry: ArchiveEntry; label: string }) {
  return (
    <a className="course-link" href={course.href ?? entry.href} target="_blank" rel="noreferrer">
      <span lang="fr">{course.title.replace(/ (II?)$/, "\u00a0$1")}</span>
      {!course.href && <span className="course-fallback">{entry.subtitle} year folder</span>}
      <span aria-hidden="true">↗</span>
      <span className="sr-only"> · {label} · Google Drive (new tab)</span>
    </a>
  );
}

export function Semesters() {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [semester, setSemester] = useState("All");
  const keywords = terms(query);
  const results = years.map(({ entry, semesters }) => ({
    entry,
    semesters: semesters
      .filter(term => semester === "All" || semester === term.label)
      .map(term => ({ ...term, courses: term.courses.filter(course => matches(course.words, keywords)) }))
      .filter(term => term.courses.length > 0),
  }));
  const periods = results.flatMap(year => year.semesters);
  const count = periods.reduce((total, term) => total + term.courses.length, 0);
  const active = !!query || semester !== "All";

  function reset() {
    setQuery("");
    setSemester("All");
    input.current?.focus();
  }

  return (
    <>
      <search className="course-index" aria-label="Course archive" onKeyDown={event => {
        if (active && event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          reset();
        }
      }}>
        <div className="find-course">
          <input
            ref={input} type="search" aria-label="Find a course" placeholder="Find a course, e.g. réseaux"
            value={query} onChange={event => setQuery(event.target.value)}
            autoCapitalize="none" spellCheck={false}
          />
          {active && (
            <button type="button" onClick={reset}>Clear<span className="sr-only"> search and semester</span></button>
          )}
        </div>
        <fieldset>
          <legend className="sr-only">Filter by semester</legend>
          {["All", ...labels].map(label => (
            <label key={label}>
              <input className="sr-only" type="radio" name="semester" checked={semester === label}
                value={label} onChange={() => setSemester(label)} />
              {label}
            </label>
          ))}
        </fieldset>
      </search>
      <p className="finder-result" role="status" aria-atomic="true">
        {count > 0
          ? `${count} ${count === 1 ? "entry" : "entries"} · ${periods.length === 1 ? periods[0].label : periods.length + " semesters"}`
          : semester === "All" ? "No matches. Try another subject." : `No matches in ${semester}. Try All or another subject.`}
      </p>
      {results.map(({ entry, semesters }) => {
        if (!semesters.length) return null;
        const heading = `year-${entry.id}`;
        return (
          <section key={entry.id} className="course-list" data-year={entry.id} aria-labelledby={heading}>
            <div>
              <Diagram second={entry.id === "gl"} />
              <div>
                <small>{entry.tier} · {entry.year}</small>
                <h2 id={heading} lang="fr">{entry.title.replaceAll(" ·", "\u00a0·")}</h2>
                <p>{entry.translation}</p>
                <YearFolder entry={entry} />
              </div>
            </div>
            {semesters.map(({ label, number, courses }) => (
              <div key={label}>
                <h3 id={`${entry.id}-s${number}`}>{entry.subtitle} · Semester {number}</h3>
                <ul role="list" aria-labelledby={`${entry.id}-s${number}`}>
                  {courses.map(course => (
                    <li key={course.title}>
                      <CourseLink course={course} entry={entry} label={label} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {semesters.flatMap(term => term.courses).length > 8 && (
              <div className="year-repeat"><YearFolder entry={entry} /></div>
            )}
          </section>
        );
      })}
    </>
  );
}
