import { ARCHIVE } from "@/content/archive";

export function Diagram({second}:{second:boolean}) {
  return <svg className="study-curve" viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <circle cx="100" cy="100" r="96" stroke="currentColor" strokeWidth=".5" strokeDasharray="1 3" />
    <g stroke="currentColor" strokeWidth=".72">
      {Array.from({length:36},(_,i)=>second
        ? <rect key={i} x={31+i*.86} y={31+i*.86} width={138-i*1.72} height={138-i*1.72} transform={"rotate("+i*3.2+" 100 100)"} />
        : <ellipse key={i} cx="100" cy="100" rx="39" ry="91" transform={"rotate("+i*5+" 100 100)"}/>)}
    </g>
    <path d="M96 100h8M100 96v8" stroke="currentColor"/>
  </svg>;
}

export function Books() {
  return (
    <div className="volumes">
      {ARCHIVE.map((entry,i)=>(
        <a key={entry.id} className={"volume-book "+entry.id} href={entry.href} target="_blank" rel="noreferrer"
          aria-label={"Open "+entry.translation+" folder in Google Drive"}>
          <small>INSAT <span>{entry.year}</span></small>
          <strong>{entry.subtitle}<span aria-hidden="true">↗</span></strong>
          <span lang="fr">{entry.title}</span>
          <Diagram second={i===1}/>
          <small>Vol. 0{i+1}<span>FR</span></small>
        </a>
      ))}
    </div>
  );
}
