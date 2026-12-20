"use client";

import { useState } from "react";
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
  "Maths et signaux":"signals",
  "Systèmes d’exploitation":"os operating systems",
  "Programmation orientée objet":"poo oop object oriented programming",
  "Applications réparties":"distributed applications",
  "Réseaux":"networks networking",
  "Techniques de transmission":"tx",
  "SGBD":"databases dbms",
  "Conception":"uml design",
};

const normalize=(str:string)=>str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g," ").trim();

export function Semesters() {
  const [query,setQuery]=useState("");
  const needle=normalize(query);
  const subjects=semesters.map(list=>list.filter(item=>normalize(item+" "+(aliases[item]??"")).includes(needle)));
  const count=subjects.flat().length;
  return <>
    <div className="find-course">
      <input type="search" aria-label="Find a course" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a course, e.g. réseaux" />
      {query && <button onClick={()=>setQuery("")}>Clear</button>}
    </div>
    <p className="finder-result" role="status">{!needle ? "Two years · four semesters" : !count ? "No match. Try a shorter name or clear the search." : count+" "+(count===1?"result":"results")}</p>
    {ARCHIVE.map((entry,i)=>{
      const lists=subjects.slice(i*2,i*2+2);
      if(!lists.flat().length)return null;
      return <section className="course-list" key={entry.id}>
        <div>
          <Diagram second={i===1}/>
          <div>
            <small>{entry.year}</small>
            <h2 lang="fr">{entry.title}</h2>
            <p>{entry.translation}</p>
            <a href={entry.href} target="_blank" rel="noreferrer">Open {entry.subtitle} folder <span>↗</span></a>
          </div>
        </div>
        {lists.map((list,j)=>list.length>0 && <div key={j}>
          <h3>Semester {j+1}</h3>
          <ul lang="fr">{list.map(course=><li key={course}>{course}</li>)}</ul>
        </div>)}
      </section>;
    })}
  </>;
}
