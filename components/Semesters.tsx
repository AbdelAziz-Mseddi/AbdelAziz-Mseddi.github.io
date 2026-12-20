"use client";

import { useRef, useState } from "react";
import { ARCHIVE } from "@/content/archive";
import { Diagram } from "./Books";

const semesters = [
  ["Algèbre I","Analyse I","Algorithmique et structures de données I","Anglais","Circuits électriques","Droit","Électrostatique","Français","Mécanique","Optique","Programmation I"],
  ["Algèbre II","Analyse II","Algorithmique et structures de données II","Anglais","Économie","Électromagnétisme","Électronique","Français","Programmation II","Systèmes logiques","Thermodynamique"],
  ["Bases de données","C++","Français","Gestion","Maths et signaux","Probabilités","Programmation orientée objet","Python","Systèmes d’exploitation","Techniques de transmission"],
  ["Algèbre","Analyse","Applications réparties","Comptabilité","Conception","Droit","Java","Réseaux","SGBD","Unix","Web"],
];
const aliases:Record<string,string> = {
  "Bases de données":"bd databases",
  "C++":"cpp",
  "Anglais":"english",
  "Français":"french",
  "Droit":"law",
  "Maths et signaux":"signals",
  "Systèmes d’exploitation":"os operating systems",
  "Programmation orientée objet":"poo oop object oriented programming",
  "Applications réparties":"distributed applications",
  "Réseaux":"networks networking",
  "Techniques de transmission":"tx",
  "SGBD":"databases dbms",
  "Conception":"uml design",
};

const terms = (text: string) => text.toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+\+*/g) ?? (text.trim() ? [text] : []);

const labels = semesters.map((_, i) => `${ARCHIVE[Math.floor(i / 2)].subtitle} S${i % 2 + 1}`);

function matches(course: string, label: string, query: string[]) {
  const words = terms(`${course} ${aliases[course] ?? ""} ${label}`);
  return query.every(term => {
    const key = term === "1" ? "i" : term === "2" ? "ii" : term;
    return words.some(word => /^(i|ii|os|bd|tx|gl)$/.test(key) ? word === key : word.startsWith(key));
  });
}

export function Semesters() {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [semester, setSemester] = useState("All");
  const keywords = terms(query.replace(/\b(?:semester|semestre|s)[\s-]*([12])\b/gi, "S$1"));
  const subjects = semesters.map((list, i) =>
    semester !== "All" && semester !== labels[i] ? [] :
      list.filter(course => matches(course, labels[i], keywords))
  );
  const count = subjects.flat().length;
  const periods = labels.filter((_, i) => subjects[i].length);
  const active = !!query || semester !== "All";

  function reset() {
    setQuery("");
    setSemester("All");
    input.current?.focus();
  }

  return <>
    <search className="course-index" onKeyDown={e => {
      if (active && e.key === "Escape" && !e.nativeEvent.isComposing) {
        e.preventDefault();
        reset();
      }
    }}>
      <div className="find-course">
        <input ref={input} type="search" aria-label="Find a course" value={query}
          onChange={e => setQuery(e.target.value)} placeholder="Find a course, e.g. réseaux" />
        {active && <button type="button" onClick={reset} aria-label="Clear search and semester">Clear</button>}
      </div>
      <fieldset>
        <legend className="sr-only">Filter by semester</legend>
        {["All", ...labels].map(label => <label key={label}>
          <input className="sr-only" type="radio" name="semester" checked={semester === label}
            value={label} onChange={() => setSemester(label)} />
          {label}
        </label>)}
      </fieldset>
    </search>
    <p className="finder-result" role="status">
      {!count ? "No matches. Try another subject or semester." :
        `${count} ${count === 1 ? "entry" : "entries"} · ${periods.length === 1 ? periods[0] : periods.length + " semesters"}`}
    </p>
    {ARCHIVE.map((entry,i)=>{
      const lists=subjects.slice(i*2,i*2+2);
      if(!lists.flat().length)return null;
      return <section className="course-list" key={entry.id} data-year={entry.id}>
        <div>
          <Diagram second={i===1}/>
          <div>
            <small>{entry.tier} · {entry.year}</small>
            <h2 lang="fr">{entry.title}</h2>
            <p>{entry.translation}</p>
            <a href={entry.href} target="_blank" rel="noreferrer">Open {entry.subtitle} folder <span aria-hidden="true">↗</span><span className="sr-only"> in Google Drive (new tab)</span></a>
          </div>
        </div>
        {lists.map((list,j)=>list.length>0 && <div key={j}>
          <h3>{entry.subtitle} · Semester {j+1}</h3>
          <ul lang="fr">{list.map(course=><li key={course}>{course}</li>)}</ul>
        </div>)}
      </section>;
    })}
  </>;
}
