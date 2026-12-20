import { ARCHIVE } from "@/content/archive";

export function Diagram({second, cover = false}:{second:boolean; cover?:boolean}) {
  return <svg className="study-curve" viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <circle cx="100" cy="100" r="96" stroke="currentColor" strokeWidth=".5" strokeDasharray="1 3" />
    <g stroke="currentColor" strokeWidth=".72">
      {Array.from({length:36},(_,i)=>second
        ? <rect key={i} x={31+i*.86} y={31+i*.86} width={138-i*1.72} height={138-i*1.72} transform={"rotate("+i*3.2+" 100 100)"} />
        : <ellipse key={i} cx="100" cy="100" rx="39" ry="91" transform={"rotate("+i*5+" 100 100)"}/>)}
    </g>
    <path className="reticle" d="M96 100h8M100 96v8" stroke="currentColor"/>
    {cover && <g className="book-planet" opacity="0" stroke="currentColor" strokeWidth="1.2">
      <g transform={second ? "rotate(28 100 100)" : "rotate(-28 100 100)"}>
        <circle cx="100" cy="100" r="16" />
        <path d="M85 94C45 101 78 109 100 108S155 101 115 94M85 103Q100 109 115 103M89 89Q100 93 111 89" />
        <path d="M91 87A16 16 0 0 1 114 108Q111 91 91 87" fill="currentColor"/>
      </g>
      <circle cx={second ? 78 : 122} cy="78" r="2" fill="currentColor"/>
    </g>}
  </svg>;
}

export function Books() {
  return (
    <div className="volumes">
      {ARCHIVE.map((entry, i) => (
        <a key={entry.id} className={`volume-book ${entry.id}`} href={entry.href} target="_blank" rel="noreferrer">
          <small>INSAT <span>{entry.year}</span></small>
          <strong>{entry.subtitle}<span aria-hidden="true">↗</span></strong>
          <span lang="fr">{entry.title}</span>
          <Diagram second={entry.id === "gl"} cover />
          <small>
            Vol. 0{i + 1} <span>FR</span>
            <span className="sr-only">. {entry.translation}. Open the shared {entry.tier.toLowerCase()} folder in Google Drive (new tab).</span>
          </small>
        </a>
      ))}
    </div>
  );
}
