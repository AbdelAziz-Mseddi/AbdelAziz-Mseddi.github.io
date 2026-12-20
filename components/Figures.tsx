import Image from "next/image";
import { useState } from "react";
import audit from "@/content/audit.json";
import network from "@/content/rail.json";
import { DispatchReplay } from "./DispatchReplay";

const flagged = audit.repositories.findIndex(repo => repo.cells.includes(-1));
const repoNumber = (i: number) => String(i + 1).padStart(2, "0");

const detectors = audit.modes.find(item => item.mode === "detectors")!;
const council = audit.modes.find(item => item.mode === "council")!;

function ModeComparison() {
  const [selected, setSelected] = useState(council);
  const baseline = selected === detectors ? council : detectors;
  const seconds = selected.seconds - baseline.seconds;
  const calls = selected.calls - baseline.calls;
  return (
    <>
      <table className="audit-modes">
        <caption className="sr-only">Choose a mode to compare. Calls cover the full benchmark.</caption>
        <thead><tr><th scope="col">Mode</th><th scope="col">Total calls</th><th scope="col">Median / repo</th></tr></thead>
        <tbody>{audit.modes.map(item => (
          <tr key={item.mode}>
            <th scope="row">
              <label>
                <input type="radio" name="audit-mode" checked={item === selected} onChange={() => setSelected(item)}/>
                {item.mode}
              </label>
            </th>
            <td>{item.calls}</td>
            <td>
              <span className="audit-time">
                <span className="audit-scale" aria-hidden="true">
                  <span style={{ width: `${100 * item.seconds / council.seconds}%` }}/>
                </span>
                {item.seconds.toFixed(3)} s
              </span>
            </td>
          </tr>
        ))}</tbody>
      </table>
      <output className="audit-difference" aria-live="polite" aria-atomic="true">
        <span className="audit-pair">{selected.mode} vs {baseline.mode}</span>
        <span><b>{seconds > 0 && "+"}{seconds.toFixed(3)} s</b>Median / repo</span>
        <span><b>{calls > 0 && "+"}{calls}</b>Model calls</span>
        <span><b>31 / 31</b>Issues found</span>
        {selected.mode === "single" && <span className="audit-partial">Single model review was partial. 31 of 32 reviews were usable.</span>}
      </output>
    </>
  );
}

export function Benchmark() {
  const [index, setIndex] = useState(0);
  const { cells } = audit.repositories[index];
  const findings = cells.flatMap((cell, i) => cell ? [audit.labels[i]] : []);
  const result = cells.includes(-1) ? "False alarm" : findings.length ? "Matched" : "No findings";
  return (
    <figure className="sheet">
      <figcaption><i>Blind evaluation</i><span>{audit.repositories.length} synthetic repositories</span></figcaption>
      <p className="study-guide">Each column represents one repository. Choose a repository below to see which ANCS controls Audito flagged.</p>
      <svg className="audit-print" viewBox="0 0 636 268" role="img" aria-label="Each column is a test repository. The 31 large dots are matches. One additional finding appears in repository 7 under control 8.14.">
        <g className="repo-strip" transform={`translate(${index*42} 0)`}>
          <rect x="45" y="9" width="38" height="250" fill="#ffc07c" opacity=".14"/>
          <path d="M58 2h12l-6 6Z"/>
        </g>
        {audit.labels.map((label,i)=>(
          <g key={label}>
            <text x="2" y={62+i*37}>{label}</text>
            <path d={`M48 ${56+i*37}h578`} stroke="#bcb4a4" strokeOpacity=".28" strokeDasharray="1 3"/>
          </g>
        ))}
        {audit.repositories.map(({name,cells},i)=>(
          <g key={name} transform={`translate(${64+i*42} 0)`}>
            <text x="0" y="31" textAnchor="middle">{repoNumber(i)}</text>
            {cells.map((cell,j)=>
              <g key={j} transform={`translate(0 ${56+37*j})`}>
                {cell===-1 ? <g stroke="#ff8b66" strokeWidth="3"><path d="M-7 -7L7 7M-7 7L7 -7"/><circle r="14" strokeWidth="1" fill="none"/></g> :
                 cell ? <circle r="9"/> : <circle r="2" opacity=".45"/>}
              </g>
            )}
          </g>
        ))}
      </svg>
      <div className="legend"><span>● &nbsp;31 of 31 found</span><span>× &nbsp;1 false alarm</span></div>
      <div className="plate-reading">
        <select aria-label="Inspect repository" value={index} onChange={e => setIndex(Number(e.target.value))}>
          {audit.repositories.map(({name}, i) => <option key={name} value={i}>{repoNumber(i)} · {name}</option>)}
        </select>
        <output>{result} {findings.join(" · ")}</output>
      </div>
      <details className="audit-runs">
        <summary>Compare audit modes</summary>
        <p className="study-guide">All four modes returned the same findings on this test. Choose a mode to compare processing time and model calls.</p>
        <ModeComparison/>
      </details>
    </figure>
  );
}

const schematic = [
  [388,236],[304,148],[205,210],[205,274],[324,274],
  [513,201],[100,273],[112,161],[235,330],[223,95],
  [412,145],[380,185],[493,94],[112,92],[329,83],
  [452,289],[131,217],[178,155],[160,296],[389,53],
  [420,17],[516,284],[576,87],[34,274],[42,120],
  [40,312],[37,85],[527,318],[546,39],[65,220],
  [482,359],[450,352],[60,46],[414,348],[606,202],
  [31,163],[498,20],[94,21],[131,19],[380,333],
  [89,347],[172,37],[592,151],[374,298],[80,189],
  [56,184],[185,75],[140,333],[592,248],[171,119],
];
const forest=network.points.findIndex(([name])=>name==="Forest Station");
const terminal=network.points.findIndex(([name])=>name==="Local Stop A");
const neighbors = schematic.map((_, i) => network.edges.flatMap(([a,b]) => a === i ? [b] : b === i ? [a] : []));

// Match the orthographic projection and glass spacing in tools/exhibits.cjs.
const relief = schematic.map(([x,y]) => [
  400 + (x-318)*1.04 + (y-185)*.37, 300 + (y-185)*.8 - (x-318)*.21,
]);

export function ProjectPrint({id, detail = false}: {id: string; detail?: boolean}) {
  return (
    <div className={detail ? "work-plate case-art" : "work-plate"} aria-hidden="true">
      {detail ? (
        <Image src={`/${id}.webp`} width={1600} height={1280} alt="" unoptimized loading="eager"/>
      ) : (
        <picture>
          <source media="(max-width: 860px)" srcSet={`/previews/${id}-384.webp`}/>
          <Image src={`/previews/${id}-880.webp`} width={880} height={704} alt="" unoptimized loading="lazy" fetchPriority="low"/>
        </picture>
      )}
      <svg viewBox="0 0 800 640" fill="none" stroke="currentColor">
        {id === "audito" && <>
          {audit.repositories.map(({name, hardened}, i) => (
            <g key={name} transform={`translate(${316+(i-6.5)*32} ${158-(i-6.5)*13.1})`}>
              <path d="M0 -10v-15" opacity=".7"/>
              <circle cy="-31" r={i===flagged ? 6 : 3} fill={hardened ? "currentColor" : "none"}/>
              {i===flagged && <path d="M-7 -31h14M0 -38v14" stroke="#fff5ce"/>}
            </g>
          ))}
          <path className="plate-trace" d="M48 465L755 175" pathLength="1"/>
        </>}
        {id === "qrail" && neighbors[forest].map(i => (
          <g key={i}>
            <path className="plate-trace" d={`M${relief[forest]}L${relief[i]}`} pathLength="1"/>
            <ellipse cx={relief[i][0]} cy={relief[i][1]} rx="10" ry="5" stroke="#ffc18b"/>
          </g>
        ))}
        {id === "insativity" && <g transform="translate(430 286)" stroke="#ffd89d">
          {Array.from({length:49}, (_,i) => <path key={i} transform={`rotate(${(i-24)*2.55})`}
            d={`M0 -123V-${i%4 ? 135 : 155}`} opacity={i%4 ? .45 : .9}/>)}
          <path className="plate-trace" d="M-104 -55A118 118 0 0 1 104 -55" pathLength="1"/>
        </g>}
      </svg>
    </div>
  );
}

function RailBackdrop({ station }: { station?: number }) {
  const links = station === undefined ? [] : neighbors[station];
  return (
    <>
      {Array.from({length:15},(_,i)=><circle key={i} r={36+i*26} cx="321" cy="188" stroke="currentColor" fill="none" strokeWidth=".65" opacity=".23" strokeDasharray="2 5"/>)}
      <g stroke="#78b7db" strokeWidth="1.6">
        {network.edges.map(([a,b])=>(
          <line key={a+"-"+b} x1={schematic[a][0]} y1={schematic[a][1]} x2={schematic[b][0]} y2={schematic[b][1]}/>
        ))}
      </g>
      {station !== undefined && <>
        <g stroke="#ffab6d" strokeWidth="3">
          {links.map(i => <path key={i} d={`M${schematic[station]}L${schematic[i]}`}/>)}
        </g>
        <g key={station} stroke="#fff2cb" strokeWidth="2">
          {links.map(i => <path key={i} className="link-trace" d={`M${schematic[station]}L${schematic[i]}`} pathLength="1"/>)}
        </g>
      </>}
      {schematic.map(([x,y],i)=>{
        const linked = i === station || links.includes(i);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={3.8+neighbors[i].length*.55} fill={linked?"#ffab6d":"#08090b"} stroke={linked?"#ffab6d":"#94d5ff"} strokeWidth="2"/>
            {station !== undefined && (i===station || i===terminal || i===forest) && <circle r={i===station?17:12} fill="none" stroke={i===station?"#ffab6d":"#94d5ff"} strokeWidth="1.7"/>}
          </g>
        );
      })}
    </>
  );
}

export function Railway() {
  const [exploring, setExploring] = useState(false);
  const [station, setStation] = useState(forest);
  const links = neighbors[station];
  return (
    <figure className="sheet rail-study">
      <figcaption>
        <i>{exploring ? "Rail network" : "Dispatch replay"}</i>
        <button type="button" onClick={() => setExploring(!exploring)}>
          {exploring ? "Back to replay" : "Explore stations"} <span aria-hidden="true">⇄</span>
        </button>
      </figcaption>
      <div hidden={exploring}>
        <DispatchReplay schematic={schematic}><RailBackdrop/></DispatchReplay>
      </div>
      {exploring && <>
      <p className="rail-source">{schematic.length} stations · {network.edges.length} rail links</p>
      <svg className="rail-print" viewBox="0 -43 636 426" role="img" aria-label="Schematic of QRail’s 50-station synthetic network. Forest Station connects directly to ten stations and Local Stop A connects to one.">
        <RailBackdrop station={station}/>
        <g className="station-label" fill="#94d5ff" stroke="#08090b" strokeWidth="7" paintOrder="stroke">
          <path d="M123 81 196 -18H211" stroke={station===forest ? "#ffb374" : "#94d5ff"} strokeWidth="1.6" fill="none"/>
          <text x="220" y="-11" fill={station===forest ? "#ffb374" : "#94d5ff"}>Forest Station</text>
          <text x="394" fill={station===terminal ? "#ffb374" : "#94d5ff"} y="25" textAnchor="end">Local Stop A</text>
        </g>
      </svg>
      <div className="plate-reading">
        <select aria-label="Highlight direct rail links" value={station} onChange={e => setStation(Number(e.target.value))}>
          {network.points.map(([name], i) => <option key={name} value={i}>{name}</option>)}
        </select>
        <output>
          {links.length} direct {links.length === 1 ? "link" : "links"}
          <span className="sr-only"> to {links.map(i => network.points[i][0]).join(", ")}</span>
        </output>
      </div>
      </>}
    </figure>
  );
}

const roles = [
  {name:"Student", edit:"None", approve:false},
  {name:"Moderator", edit:"Own club", approve:false},
  {name:"Admin", edit:"All clubs", approve:true},
];

export function Permissions() {
  const [role, setRole] = useState(roles[1]);
  const [ownClub, setOwnClub] = useState(false);
  const access = [role.edit !== "None", role.edit === "All clubs", role.approve];
  const allowed = access[ownClub ? 0 : 1];
  return (
    <figure className="sheet">
      <figcaption><i>Club calendar</i><span>PHP permissions</span></figcaption>
      <p className="study-guide">Pick a role, then try editing an event at each club.</p>
      <svg className="arcade" viewBox="0 0 600 225" aria-hidden="true">
        <defs>
          <pattern id="shutter" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <path d="M0 0V6" stroke="currentColor" opacity=".6"/>
          </pattern>
          <linearGradient id="daybreak" x2="0" y2="1">
            <stop stopColor="#fff1bc"/><stop offset="1" stopColor="#f47939"/>
          </linearGradient>
        </defs>
        <path d="M0 162H600M20 166H580" stroke="currentColor" opacity=".55"/>
        {["Edit own club", "Edit other clubs", "Approve"].map((label,i) => (
          <g key={label} transform={`translate(${100+200*i} 0)`} textAnchor="middle">
            <g stroke="currentColor" fill="none">
              {[47,51,55,59,68,71].map(r => <path key={r} d={`M-${r} 162V80a${r} ${r} 0 0 1 ${2*r} 0v82`}/>)}
              {Array.from({length:25}, (_,n) => <path key={n} transform={`rotate(${-7.5*n} 0 80)`} d="M59 80H68"/>)}
              <path d="M-76 80h34M42 80h34M-76 84h34M42 84h34M-76 156h34M42 156h34"/>
            </g>
            {access[i] ? <g fill="url(#daybreak)">
              <circle className="gate-sun" cy="99" r="31"/>
              <path d="M-46 132h92v3h-92zM-46 139h92v2h-92zM-46 146h92v1h-92z"/>
            </g> : <path d="M-46 162V80a46 46 0 0 1 92 0v82Z" fill="url(#shutter)"/>}
            <text y="191" fill={i === (ownClub ? 0 : 1) ? "#fff3dc" : "currentColor"}>{label}</text>
            <text y="218" fill={access[i] ? "#ffb577" : "#bbbcc0"}>{access[i] ? "Yes" : "No"}</text>
          </g>
        ))}
      </svg>
      <table>
        <caption className="sr-only">Choose a role to check event permissions.</caption>
        <thead><tr><th scope="col">Role</th><th scope="col">Create &amp; edit</th><th scope="col">Approve</th></tr></thead>
        <tbody>{roles.map(item => (
          <tr key={item.name}>
            <th scope="row"><label><input type="radio" name="calendar-role" checked={role===item} onChange={()=>setRole(item)}/>{item.name}</label></th>
            <td>{item.edit}</td><td>{item.approve ? "Yes" : "No"}</td>
          </tr>
        ))}</tbody>
      </table>
      <div className="study-options" role="group" aria-label="Try editing an event">
        <span>Edit event</span>
        <button type="button" aria-pressed={ownClub} onClick={() => setOwnClub(true)}>Own club</button>
        <button type="button" aria-pressed={!ownClub} onClick={() => setOwnClub(false)}>Another club</button>
      </div>
      <output className="edit-result" data-allowed={allowed} aria-live="polite" aria-atomic="true">
        <span className="sr-only">{role.name} editing {ownClub ? "their own club’s" : "another club’s"} event.</span>
        <span className="edit-status">
          <span>Example · PATCH events.php</span>
          <b>{allowed ? "Edit allowed" : "403 Forbidden"}</b>
        </span>
        {allowed
          ? "The server passes the edit to updateEvent."
          : role.edit === "None"
            ? "Students can attend events. Only moderators and administrators can edit them."
            : "Access denied. You can only manage your own club's events."}
      </output>
    </figure>
  );
}
