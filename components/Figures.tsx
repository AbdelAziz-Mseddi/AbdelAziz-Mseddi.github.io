import audit from "@/content/audit.json";
import network from "@/content/rail.json";

export function Benchmark() {
  const flagged = audit.repositories.findIndex(repo=>repo.cells.includes(-1));
  return (
    <figure className="sheet">
      <figcaption><i>Blind evaluation</i><span>14 test repositories</span></figcaption>
      <svg className="audit-print" viewBox="0 0 636 268" role="img" aria-label="Each column is a test repository. The 31 large dots are matches. One additional finding appears in repository 7 under control 8.14.">
        <rect x={45+flagged*42} y="9" width="38" height="250" fill="#ffc07c" opacity=".1"/>
        {audit.labels.map((label,i)=>(
          <g key={label}>
            <text x="2" y={62+i*37}>{label}</text>
            <path d={`M48 ${56+i*37}h578`} stroke="#bcb4a4" strokeOpacity=".28" strokeDasharray="1 3"/>
          </g>
        ))}
        {audit.repositories.map(({name,cells},i)=>(
          <g key={name} transform={`translate(${64+i*42} 0)`}>
            <text x="0" y="31" textAnchor="middle">{String(i+1).padStart(2,"0")}</text>
            {cells.map((cell,j)=>
              <g key={j} transform={`translate(0 ${56+37*j})`}>
                {cell===-1 ? <g stroke="#ff8b66" strokeWidth="3"><path d="M-7 -7L7 7M-7 7L7 -7"/><circle r="14" strokeWidth="1" fill="none"/></g> :
                 cell ? <circle r="9"/> : <circle r="2" opacity=".45"/>}
              </g>
            )}
          </g>
        ))}
      </svg>
      <div className="legend"><span>● &nbsp;Labeled issue</span><span>× &nbsp;False alarm</span></div>
      <table>
        <thead><tr><th>Mode</th><th>Model calls</th><th>Median / repo</th></tr></thead>
        <tbody>{audit.modes.map(mode=><tr key={mode.mode}><th scope="row">{mode.mode}</th><td>{mode.calls}</td><td>{mode.seconds.toFixed(3)} s</td></tr>)}</tbody>
      </table>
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
const linked = (id:number) => network.edges.some(pair => pair.includes(forest) && pair.includes(id));
const connections = (id:number) => network.edges.filter(pair=>pair.includes(id)).length;

export function Railway() {
  return (
    <figure className="sheet">
      <figcaption><i>Rail network</i><span>{schematic.length} stations</span></figcaption>
      <svg className="rail-print" viewBox="0 -43 636 426" role="img" aria-label="Schematic of QRail’s 50-station synthetic network. Forest Station connects directly to ten stations and Local Stop A connects to one.">
        {Array.from({length:15},(_,i)=><circle key={i} r={36+i*26} cx="321" cy="188" stroke="currentColor" fill="none" strokeWidth=".65" opacity=".23" strokeDasharray="2 5"/>)}
        {[false,true].map(focus=><g key={String(focus)} stroke={focus?"#ffab6d":"#78b7db"} strokeWidth={focus?3:1.6}>
          {network.edges.filter(pair=>pair.includes(forest)===focus).map(([a,b])=>(
            <line key={a+"-"+b} x1={schematic[a][0]} y1={schematic[a][1]} x2={schematic[b][0]} y2={schematic[b][1]}/>
          ))}
        </g>)}
        {schematic.map(([x,y],i)=>(
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={3.8+connections(i)*.55} fill={linked(i)?"#ffab6d":"#08090b"} stroke={linked(i)?"#ffab6d":"#94d5ff"} strokeWidth="2"/>
            {(i===forest||i===terminal) && <circle r={i===forest?16:12} fill="none" stroke={i===forest?"#ffab6d":"#94d5ff"} strokeWidth="1.7"/>}
          </g>
        ))}
        <g className="station-label" stroke="#08090b" strokeWidth="7" paintOrder="stroke">
          <path d="M123 81 196 -18H211" stroke="#ffb374" strokeWidth="1.6" fill="none"/>
          <text x="220" y="-11" fill="#ffb374">Forest Station</text>
          <text x="400" y="25" textAnchor="end">Local Stop A</text>
        </g>
      </svg>
      <div className="map-key"><span>{network.edges.length} rail links</span><span>{connections(forest)} from Forest Station</span></div>
    </figure>
  );
}

export function Permissions() {
  return (
    <figure className="sheet">
      <figcaption><i>Club calendar</i><span>PHP permissions</span></figcaption>

      <table>
        <thead><tr><th>Role</th><th>Create &amp; edit</th><th>Approve</th></tr></thead>
        <tbody>
          <tr><th scope="row">Student</th><td>None</td><td>No</td></tr>
          <tr><th scope="row">Moderator</th><td>Own club</td><td>No</td></tr>
          <tr><th scope="row">Admin</th><td>All clubs</td><td>Yes</td></tr>
        </tbody>
      </table>
    </figure>
  );
}
