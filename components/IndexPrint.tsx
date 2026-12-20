import type { ReactNode } from "react";

// Each miniature is drawn on the same 96 × 80 plate. The central motif
// follows the work itself, from the logic analyzer to the record grooves.
function strokes(count: number, draw: (i: number) => string) {
  return Array.from({ length: count }, (_, i) => <path key={i} d={draw(i)} />);
}

const prints: Record<string, [string, ReactNode]> = {
  "logz-fraudec": ["#ff986c", <>
    <g transform="translate(0 -5) skewY(-12)">
      {strokes(6, i => `M12 ${37+5*i}h22l5 -9 4 15 6 -29 5 36 5 -19 4 6h21`)}
      <path d="M49 14v61" strokeDasharray="2 3" stroke="white"/>
      <circle cx="49" cy="14" r="3" fill="white"/>
    </g>
  </>],
  "cr3m3-brul33": ["#8ae1db", <>
    <g transform="matrix(.82 -.42 .8 .43 -24 39)">
      <path d="M23 21h49v48H23zM28 26h39v38H28zM23 72h49v-3M23 75h49v-3" fill="#133235"/>
      {strokes(8, i => `M${27+i*6} 21v-10m0 64v9M23 ${24+i*6}H12m60 0h12`)}
      <path d="M31 49h6V37h9v15h9V37h9" strokeWidth="2" stroke="#fff3c9"/>
    </g>
  </>],
  "tutoring-manager": ["#f7c07a", <>
    <path d="M13 27Q30 23 48 38Q66 23 83 27V58Q68 53 48 65Q28 53 13 58Z" fill="#281c15"/>
    {strokes(7, i => `M17 ${27+4*i}q15 -3 31 10q16 -13 31 -10`)}
    <path d="M48 38V65M48 6V30M36 18H60"/>
    <path d="M48 7Q49 17 58 18Q49 19 48 29Q47 19 38 18Q47 17 48 7" fill="#fff4cb"/>
  </>],
  lumen: ["#9bcaff", <>
    <path d="M46 10L19 63H76Z" fill="#10273a"/>
    <path d="M6 50L34 34L61 37" strokeWidth="2" stroke="#fff2d0"/>
    {["#ffd890","#ffa271","#fd887e","#98e8ee","#9ab6ff"].map((color,i) =>
      <path key={color} d={`M60 37L90 ${32+6*i}`} stroke={color} strokeWidth="2"/>)}
    {strokes(6,i => `M${24+i*4} 59l${19-i*3} ${-35+i*6}`)}
  </>],
  "sockets-tp": ["#97d2fc", <>
    {strokes(5,i => `M${12+i*5} ${12+4*i}q36 ${28-4*i} 0 ${56-8*i}M${84-i*5} ${12+4*i}q-36 ${28-4*i} 0 ${56-8*i}`)}
    <path d="M10 40H86" strokeDasharray="4 3"/>
    <circle cx="48" cy="40" r="3" fill="#fff"/>
  </>],
  "driveguard-ai": ["#ffaf79", <>
    <path d="M13 55a36 36 0 1 1 70 0M20 55a29 29 0 1 1 56 0"/>
    <path d="M17 55a32.8 32.8 0 1 1 62 0" strokeWidth="4" strokeDasharray="1 3"/>
    <path d="M22 54a27 27 0 0 1 41 -31" strokeWidth="2.5"/>
    <path d="M44 45L75 17L49 51Z" fill="#fff3c2"/>
    <circle cx="47" cy="47" r="5" fill="#28170d"/>
    <path d="M34 61h28m-22 4h16"/>
  </>],
  "pharmacy-management": ["#8ce1c2", <>
    <g transform="rotate(36 48 40)">
      <rect x="32" y="6" width="32" height="68" rx="16"/>
      <path d="M32 40h32v18a16 16 0 0 1-32 0Z" fill="#184439"/>
      {strokes(7,i => `M36 ${43+i*3}h24`)}
      <path d="M37 34V22q0 -10 11 -11M48 19v13m-6 -6h12"/>
    </g>
  </>],
  devify: ["#c4b4ff", <>
    <g transform="rotate(35 48 40)">
      <path d="M34 9V69M34 54C34 36 62 47 62 28V14M34 60C34 42 67 51 67 28"/>
      {[9,54,69].map(y=><circle key={y} cx="34" cy={y} r="4" fill="#221b36"/>)}
      <circle cx="62" cy="14" r="5" fill="#faf1cf"/>
      <circle cx="62" cy="14" r="9"/>
    </g>
  </>],
  drose: ["#ff9783", <>
    {[8,13,17,20,23,26,29,32].map(r=><circle key={r} cx="44" cy="40" r={r}/>)}
    <path d="M77 13L80 21L72 48L58 55" stroke="#fff5cd" strokeWidth="2"/>
    <path d="M56 55L64 51" strokeWidth="5"/>
    <circle cx="44" cy="40" r="2" fill="#fff"/>
  </>],
  "campus-connect": ["#95d8e2", <>
    <path d="M9 52L48 13L87 52M17 52L48 21L79 52M12 57H84M20 62H76M33 67H63"/>
    {strokes(6,i => `M${20+i*4} 52l${28-i*4} ${-28+i*4}l${28-i*4} ${28-i*4}`)}
    <circle cx="48" cy="44" r="7" fill="#ffc28a" stroke="#ffdbb3"/>
  </>],
};

export function IndexPrint({ id }: { id: string }) {
  const [ink, drawing] = prints[id] ?? ["#ffaf77", null];
  return (
    <svg className="index-print" viewBox="0 0 96 80" color={ink} aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
      <g className="index-dial" opacity=".55">
        <circle cx="48" cy="40" r="37" strokeWidth=".65" />
        <circle cx="48" cy="40" r="35" strokeDasharray=".8 2.25" strokeWidth="2" />
        <path d="M3 40h9m72 0h9M48 0v6m0 68v6"/>
      </g>
      <g className="index-engraving">{drawing}</g>
    </svg>
  );
}
