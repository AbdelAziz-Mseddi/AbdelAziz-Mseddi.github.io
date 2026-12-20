/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Draw the ten plates at twice their 800 x 640 design resolution.
 * Run from the repository root with node tools/folios.cjs [project-id ...].
 * These are original illustrations, separate from the examples on each page.
 */
const sharp = require("sharp");

let seed;
const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
const { abs, cos, sin, PI, exp, sqrt, pow } = Math;
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const group = (t, inside, opacity = 1) => `<g transform="${t}" opacity="${opacity}">${inside}</g>`;
const move = (x,y,body,alpha=1) => group(`translate(${x} ${y})`,body,alpha);
const path = (d,s="none",w=1,a=1,f="none") => `<path d="${d}" stroke="${s}" stroke-width="${w}" opacity="${a}" fill="${f}"/>`;
const fill = (d,f,a=1) => path(d,"none",0,a,f);
const oval = (x,y,rx,ry,s,w=1,a=1,f="none") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
const ring = (x,y,r,...args) => oval(x,y,r,r,...args);
const disc = (x,y,r,f,a=1) => ring(x,y,r,"none",0,a,f);
const stops = list => list.map(([pos,colour,opacity=1]) => `<stop offset="${pos}" stop-color="${colour}" stop-opacity="${opacity}"/>`).join("");
const grad = (id,colors,deg=0) => `<linearGradient id="${id}" gradientTransform="rotate(${deg} .5 .5)">${stops(colors)}</linearGradient>`;
const radial = (id,colors,cx=.5,cy=.5,r=.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(colors)}</radialGradient>`;
const halo = (id,c) => radial(id,[[0,c],[.18,c,.55],[.48,c,.18],[1,c,0]]);
const url = id => "url(#"+id+")";
const glow = (x,y,r,id,a=1) => disc(x,y,r,url(id),a);
const clip = (id,d,body) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
const milk="#fff1cd", orange="#ffad63", ice="#b9fcff";
const spark = (x,y,size=1,c=milk) => group(`translate(${x} ${y}) scale(${size})`,
  glow(0,0,48,"lit",.42)+fill("M0 -20Q1 -1 23 0Q1 1 0 20Q-1 1 -23 0Q-1 -1 0 -20",c)+disc(0,0,2.7,"white"));
const stroke = (d,c,weight=1) => path(d,c,13*weight,.09)+path(d,c,4*weight,.34)+path(d,c,1.45*weight)+path(d,milk,.48*weight,.93);
const samples = (count,fn) => repeat(count,i=>{
  const [x,y]=fn(i/(count-1));
  return (i?"L":"M")+x.toFixed(2)+" "+y.toFixed(2);
});
function dial(x,y,r,color,ticks=180){
  return ring(x,y,r+9,color,.64,.4)+ring(x,y,r-4,color,.8,.35)+
    repeat(ticks,i=>group(`rotate(${i*360/ticks} ${x} ${y})`,path(`M${x} ${y-r-3}v${i%15?i%5?5:10:22}`,color,i%5?.85:1.35,i%15?.63:.94)));
}
function sky(ink){
  return halo("lit","#fff1cf")+halo("ember","#ff722c")+halo("aura",ink)+halo("blue","#429dff")+
    glow(390,310,318,"aura",.18)+
    repeat(1900,i=>{
      const x=rand()*800,y=rand()*640;
      if(i%157===0)return spark(x,y,.28+rand()*.43);
      return disc(x,y,.18+rand()**5*1.1,i%3?milk:ink,.2+rand()*.65);
    })+move(400,320,dial(0,0,280,ink,360),.49);
}

// A slice through a heavy optical prism with a dispersed exit beam.
function lumen(){
  const a="M395 79L159 502L620 502Z";
  const colors=["#ff4633","#ff9825","#ffe153","#bbf65f","#34e2ca","#1bbdfa","#6562fe","#af54ff"];
  const body=grad("prism",[[0,"#0b142b"],[.2,"#4188b2"],[.41,"#0d2542"],[.68,"#050e1d"],[.94,"#4b7eab"],[1,"#a3e7ff"]],33)+
    grad("flank",[[0,"#060e1a"],[.27,"#2e6693"],[.45,"#a7ddf7"],[.5,"#588b9e"],[.62,"#0c1a42"],[1,"#4c84ab"]],0)+
    path("M395 79L464 115L680 465L620 502Z",ice,1.4,.95,url("flank"))+
    repeat(34,i=>path(`M${395+i*2} ${79+i}l${225-i*.3} ${423-i*2.12}`,"#d7efff",.55,rand()*.5))+
    path(a,ice,2,.94,url("prism"))+
    clip("front",a,
      repeat(54,i=>path(`M${162+i*2.6} 502L395 ${80+i*3.1}L${617-i*2.6} 502`,ice,.58,.12+rand()*.34))+
      repeat(98,i=>path(`M125 ${330+i*1.75}l570 -27`,"#65b3ef",.4,.18))+
      fill("M395 79L231 445L581 454Z","#7dbbec",.14)+
      fill("M259 321L413 439L525 313Z","#bde4fe",.19)+
      repeat(1300,()=>disc(176+rand()*455,125+rand()*378,rand()*.87,milk,rand()*.64)))+
    path("M395 96L172 494H606Z",ice,1.3,.76)+stroke("M159 502L395 79L620 502","#8ad5ff",.96)+
    glow(257,327,163,"blue",.82)+glow(594,340,130,"blue",.8)+
    repeat(36,i=>path(`M-50 ${421+rand()*9}L257 ${324+rand()*6}L525 ${310+i*.46}`,i%3?ice:"#fffcec",.85,.56))+
    repeat(8,i=>repeat(12,j=>{
      const startY=309+i*2.25+j*.24, exitY=278+i*17.2+j*1.45;
      const x=805, y=119+i*47+j*4;
      return path(`M258 326L${507+(startY-290)*.53} ${startY}L${564+(exitY-278)*.48} ${exitY}L${x} ${y}`,colors[i],1.75,.62);
    }))+spark(257,327,1.65)+spark(525,319,1.13)+spark(396,79,1.08)+spark(617,501,.77);
  return group("rotate(-9 400 320)",body);
}

// A time series folded into terrain. A displaced crest crosses the cut.
function logz(){
  let d=grad("wave",[[0,"#481325"],[.16,"#ff8a5d"],[.43,"#fff7b0"],[.6,"#ff5322"],[.82,"#ff9670"],[1,"#561026"]],6);
  const peak=(n,w)=>exp(-1*(n/w)**2);
  const vertex=(z,x)=>{
    const p=x-402-(z-.5)*120;
    const y=248+z*278-.18*(x-400)-34*sin(p*.042+z*9)*peak(p,190)
      -peak(z-.45,.34)*(225*peak(p-31,36)-66*peak(p-76,29)+130*peak(p+56,26))
      +9*sin(p*.065-z*12)+5*cos(p*.125+z*23);
    return [x,y];
  };
  for(let i=0;i<90;i++){
    const z=i/90, curve=samples(260,t=>vertex(z,22+654*t+z*99));
    d+=fill(curve+"V672H0Z","#130b11",.8)+path(curve,url("wave"),i%7?1:1.7,.5+rand()*.49);
    if(i%9===5) d+=spark(...vertex(z,70+rand()*530),.44);
  }
  d+=fill("M437 83L552 39V487L437 541Z","#ff460f",.11)+
    repeat(40,i=>path(`M${437+i*2.8} ${83-i*1.07}v458`,"#ff734a",.6,.21))+
    stroke("M437 71V549","#ff4931",1.15)+glow(437,199,186,"ember",.75)+spark(437,199,1.68)+
    ring(437,199,18,orange)+ring(437,199,29,orange,.7,.89)+
    path("M452 177l76 -65h92",orange,1,.81)+disc(620,112,3,milk);
  return d;
}

// Exploded isometric chip. Each wire has its own pad, bend and via.
function chip(){
  const aqua="#55e9cf";
  const board=(body,y)=>group(`translate(400 ${y}) matrix(.88 .44 -.88 .44 0 0)`,body);
  const tile=(r,c,b)=>path(`M-${r} -${r}h${r*2}v${r*2}h-${r*2}Z`,c,1.7,1,b);
  const edges=fn=>repeat(4,i=>group(`rotate(${i*90})`,fn()));
  const wired=edges(()=>repeat(19,i=>{
    const x=i*13-117, off=rand()*92+170, end=off+rand()*82+25;
    const wire=`M${x} 119V${off}l${x*.76} ${abs(x)*.76}V${end+abs(x)*.76}`;
    return path(wire,aqua,1.4,.63)+ring(x*1.76,end+abs(x)*.76,4,aqua,1.3)+
      (i%6===3?stroke(wire,aqua,1.1)+disc(x,off,4,milk):"");
  }));
  const base=board(wired,380)+repeat(27,i=>board(tile(146,i%5?"#136a64":aqua,"#071b20"),387-i))+
    board(edges(()=>repeat(18,i=>path(`M${i*14-120} 119v48`,i%4?orange:milk,6,.95)))+tile(132,ice,"#093233"),350);
  const die=tile(120,aqua,"#0e3a3c")+tile(113,milk,"#112425")+
    repeat(64,i=>{const x=i%8*26-103,y=Math.floor(i/8)*26-103;
      return move(x,y,fill("M0 0H22V22H0Z",rand()>.5?"#847042":"#48847e",.62)+
        repeat(7,j=>path(`M2 ${j*3+1}h${rand()*14+5}`,rand()>.4?ice:orange,1.1,.58)));
    })+tile(58,aqua,"#001c20")+stroke("M-50 0H-34V-28H-13V21H12V-28H33V0H52",ice,1.7);
  const contacts=board(edges(()=>repeat(19,i=>{
    const x=i*12-108;
    return path(`M${x} 116v-20`,orange,5,.82)+disc(x,116,3.5,milk);
  })),321);
  return base+contacts+glow(398,320,259,"aura",.54)+
    repeat(4,i=>{const x=[185,400,615,400][i],y=[244,352,244,136][i];
      return path(`M${x} ${y}v100`,aqua,1,.62);})+
    repeat(14,i=>board(tile(122,i%4?"#124c42":aqua,"#072222"),267-i))+board(die,252)+
    board(edges(()=>repeat(23,i=>path(`M${i*10-110} 123v13`,aqua,4,.83))),253)+
    glow(398,242,115,"aura",.61)+spark(184,253,1.1)+spark(401,359,.95)+spark(612,252,1.2);
}

// A bound atlas, its free pages resolving into a small armillary sphere.
function atlas(){
  const paper="#f6b558";
  let d=grad("page",[[0,"#96612c"],[.04,"#fbcd87"],[.3,"#6f4527"],[.75,"#392317"],[1,"#120e0d"]],5)+
    grad("gilt",[[0,paper],[.45,milk],[.8,orange],[1,"#a75823"]],12)+glow(401,315,260,"ember",.58);
  const page=(i)=>{
    const t=i/23;
    return `M400 ${535-55*t}Q${227-68*t} ${400-118*t} ${63+66*t} ${471-132*t}L${147+58*t} ${303-117*t}Q294 ${253-136*t} 400 ${335-47*t}Z`;
  };
  for(const side of [1,-1]){
    const sheets=repeat(24,i=>path(page(i),url("gilt"),i===0?6:1.25,.98,i===23?url("page"):"#241610"));
    const text=clip(`page${side}`,page(23),repeat(38,i=>{
      const t=i/38;
      return path(`M${210-t*72} ${189+143*t}Q300 ${138+143*t} 393 ${288+190*t}`,i%5?milk:paper,.92,.64);
    })+repeat(93,()=>disc(rand()*276+133,159+rand()*284,rand()*2,paper,.9)));
    d+=group(side===1?"translate(0 0)":"translate(800 0) scale(-1 1)",sheets+text+stroke(page(23),paper,.8));
  }
  const sphere=glow(0,0,150,"ember",.67)+ring(0,0,93,paper,1.6,.93,"#1a120d")+
    repeat(8,i=>group(`rotate(${i*22.5})`,oval(0,0,92,37,paper,.8,.62)))+
    repeat(3,i=>group(`rotate(${-36+i*49})`,oval(0,0,146,46,milk,1.1,.88)+spark(-146,0,.6)))+
    glow(0,0,83,"lit",.52)+spark(0,0,2.5);
  return d+move(400,181,sphere)+stroke("M400 304V485",milk,1.15)+spark(400,479,1.3);
}

// Two facing dishes, with individual packets visible on the optical axis.
function transit(){
  const pale="#a0dbff",cyan="#3eaeff";
  let d="";
  for(const side of [0,1]){
    const rim=side?orange:pale;
    const body=glow(190,320,218,side?"ember":"blue",.5)+
      repeat(48,i=>{
        const a=i*PI/24;
        return path(samples(65,t=>{
          const r=191*pow(1-t,2.6)+13;
          return [131+197*t+cos(a)*r*.38,320+sin(a)*r];
        }),rim,i%4?.8:1.5,i%4?.45:.85);
      })+
      repeat(56,i=>{const t=i/55,r=191*pow(1-t,2.6)+13;
        return oval(131+197*t,320,r*.38,r,rim,i%8?.85:2,.88);
      })+
      repeat(68,i=>{const a=i*PI/34;
        return disc(131+cos(a)*77.5,320+sin(a)*204,i%4?1.5:3,milk,.94);
      })+oval(131,320,85,221,rim,.9,.87)+spark(131,116,1.1)+spark(131,524,.9);
    d+=group(side?"translate(800 0) scale(-1 1)":"translate(0 0)",body);
  }
  d+=stroke("M63 320H737",cyan,.68)+
    repeat(4,i=>path(`M115 320C317 ${263-i*19} 464 ${405+i*9} 693 320`,pale,1,.65))+
    repeat(17,i=>{const x=155+i*30;
      return i===8?ring(x,320,12,orange,1.5):glow(x,320,31,i>8?"ember":"blue",.8)+disc(x,320,3.4,milk);
    })+spark(310,320,1.08)+spark(492,320,1.16);
  return group("rotate(-16 400 320)",d);
}

function drive(){
  const yellow="#ffba69";
  const globe=radial("dusk",[[0,"#ffffca"],[.42,"#ffbf62"],[1,"#f95b20"]],.45,.04,.89)+
    glow(400,301,300,"ember",.85)+disc(400,314,127,url("dusk"))+
    repeat(40,i=>path(`M260 ${247+i*3.9}h277`,"#731c18",i*.043,.72));
  let d=globe+repeat(124,i=>group(`rotate(${-124+2*i} 400 324)`,
    path(`M400 57v${i%10===0?29:i%5===0?17:9}`,i>90?"#ff6848":milk,1.85,.84)))+
    path("M184 426A239 239 0 1 1 616 426",yellow,1.35,.84);
  for(let k=0;k<5;k++){
    const ridge=samples(184,t=>{
      const x=t*800;
      const h=abs(t-.5)*2;
      return [x,318+21*k-255*h*h*(.53+sin(t*21+k)*.24+.13*cos(t*33))+sin(45*t+9*k)*12+rand()*8];
    });
    d+=path(ridge+"V652H-1Z",k<2?"#f49650":"#5c3c43",.9,1,["#7e3d2a","#5c2c21","#351f22","#28181b","#120f15"][k]);
    for(let j=0;j<9;j++)d+=move(0,j*3,path(ridge,orange,.42,.26));
  }
  const road=(f)=>samples(144,t=>{
    const width=(3+202*t*t)*f;
    return [392+sin(11*t-1.7)*(35+120*t)+width,320+336*t*t];
  });
  d+=fill(road(-1)+road(1).split(/(?=[LM])/).reverse().join("").replace("M","L")+"Z","#120f15",.8);
  d+=repeat(56,i=>path(road(-1+i/27.5),i<28?"#ff7437":"#7d9fb6",i%8?.7:1.8,.53));
  for(const f of [-1,-.87,.86,1]){
    d+=stroke(road(f),f>0?"#ff6b29":"#ffe1b7",1.15);
  }
  d+=`<path d="${road(0)}" stroke="#ffd888" stroke-width="2.8" stroke-dasharray="9 11" fill="none"/>`+
    spark(356,323,1.2)+spark(602,226,.8);
  return d;
}

function capsule(){
  const mint="#87f6d6";
  const cap="M-107 0V-119A107 107 0 0 1 107 -119V0Z";
  const base="M-107 0V119A107 107 0 0 0 107 119V0Z";
  let d=grad("shell",[[0,"#48a5a1"],[.08,"#19403c"],[.3,"#248277"],[.62,"#4ebab5"],[.72,"#9dffda"],[.84,"#5abfa7"],[1,"#163437"]])+
    grad("glass",[[0,mint,.58],[.1,"#134040",.33],[.22,mint,.1],[.6,"#103e47",.16],[.82,"#defeef",.34],[1,mint,.16]])+
    radial("pearl",[[0,"#ffffef"],[.31,"#ffe1a5"],[.64,"#ff9f47"],[1,"#6d221a"]],.3,.27,.78)+
    glow(375,301,285,"aura",.33);
  for(const side of [0,1]){
    let hex="";
    for(let i=0;i<4;i++){
      const x=125+i%2*67,y=191+i*77;
      hex+=path(samples(7,t=>[x+51*cos(t*PI*2),y+51*sin(t*PI*2)]),mint,1.25,.53)+
        ring(x+51,y,6,mint,.9)+disc(x+51,y,3,milk);
    }
    d+=group(side?"translate(800 565) rotate(180)":"translate(0 0)",hex);
  }
  const beads=repeat(10,row=>repeat(10,col=>{
    const x=-110+col*25+rand()*9,y=21+row*23+rand()*11;
    return disc(x,y,10+rand()*4,url("pearl"));
  }));
  const tube=path(base,mint,1.8,.9,"#0d2826")+clip("jar",base,beads)+
    path(base,ice,2,1,url("glass"))+path(cap,mint,2.3,1,url("shell"))+
    clip("hatch",cap,repeat(76,i=>path(`M-124 ${-232+3*i}Q0 ${-205+3*i} 124 ${-232+3*i}`,"#042a2e",1,.74)))+
    oval(0,0,107,13,ice,1.8,1,"#25645d")+oval(0,0,102,8,mint,1.4,.83)+
    path("M82 101V-109Q83 -164 43 -188",ice,5,.77)+
    path("M-91 -94V120Q-91 149 -63 177",milk,2,.82)+
    path("M-40 -85H40M0 -125V-45",milk,13)+spark(77,-141,1.26)+spark(-87,138,1.08);
  return d+group("translate(404 318) rotate(37)",tube);
}

// A proposal forks from the main line, passes through review and rejoins it.
function branches(){
  const lilac="#c6acff";
  let d=halo("violet","#905aff")+glow(416,319,270,"violet",.72)+
    radial("violet-ball",[[0,"#fff9ef"],[.24,"#e2bbff"],[.52,"#996be1"],[.8,"#472977"],[1,"#170e32"]],.25,.32,.77);
  for(let i=0;i<43;i++){
    const f=i/42, x=280+f*62;
    d+=path(`M${x} 54V586`,lilac,i%7?.75:2,.72)+
      path(`M${x} 507C${x} 411 ${497+f*68} 434 ${497+f*68} 336V241C${497+f*68} 160 ${x} 210 ${x} 114`,f>.45?orange:lilac,1.2,.68);
  }
  const orbit=(x,y,r,warm=false)=>{
    const c=warm?orange:lilac;
    return move(x,y,glow(0,0,116,warm?"ember":"violet",.9)+
      ring(0,0,r+11,c,1.3)+ring(0,0,r+15,c,.65,.66)+
      ring(0,0,r,c,1.4,1,url("violet-ball"))+
      repeat(17,i=>{const v=i/9-1,rx=r*sqrt(1-v*v);
        return path(`M-${rx} ${v*r}q${rx} ${rx*.58} ${2*rx} 0`,milk,.79,.56);})+
      oval(0,0,r+35,r*.37,c,1.34)+spark(-r*.7,-r*.65,1.1));
  };
  d+=orbit(311,510,39)+orbit(311,318,53)+orbit(531,243,46,true)+orbit(531,351,24,true)+orbit(311,114,35);
  return group("rotate(29 400 320)",d);
}

function record(){
  const rose="#ff8b80";
  let d=grad("lacquer",[[0,"#06080b"],[.11,"#55282a"],[.19,"#110f15"],[.52,"#130d13"],[.68,"#511f2c"],[.79,"#140c16"],[1,"#56323a"]],45)+
    radial("label",[[0,"#ffdf9f"],[.43,"#ef7850"],[1,"#771632"]])+
    grad("arm",[[0,"#432b22"],[.24,"#f1a57d"],[.5,"#fffada"],[.61,"#d48360"],[1,"#462d21"]],24);
  let vinyl=ring(0,0,262,rose,1,1,url("lacquer"))+
    repeat(147,i=>ring(0,0,85+i*1.18,i%21?rose:milk,i%21?.51:1.3,.2+.36*rand()));
  for(const side of [0,180]){
    vinyl+=group(`rotate(${side+40})`,repeat(150,i=>group(`rotate(${(i-75)*.4})`,
      path("M0 -260V-85",i%7?rose:milk,1,.05+pow(cos((i-75)*PI/150),7)*(.25+.55*rand())))));
  }
  vinyl+=ring(0,0,84,orange,1,1,url("label"))+
    repeat(45,i=>group(`rotate(${i*8})`,oval(0,29,15,48,"#640f28",1.3,.7)))+
    ring(0,0,64,milk,.95,.83)+disc(0,0,15,"#130d17")+disc(0,0,6,milk)+
    spark(-151,160,1.13)+spark(111,-161,.9);
  d+=move(354,318,vinyl)+glow(363,318,124,"ember",.3);
  const tone="M650 141L611 335L529 409";
  return d+ring(652,130,53,rose,1.4,.98,"#1a0e17")+dial(652,130,42,orange,60)+
    path(tone,"#06050b",26,.9)+path(tone,url("arm"),15)+path(tone,milk,2,.7)+
    ring(652,130,24,milk,1,1,url("arm"))+disc(652,130,11,"#100c12")+
    group("translate(528 409) rotate(47)",path("M-15 -24H15V27H-15Z",rose,1.3,1,"#160c15")+
      repeat(7,i=>path(`M-10 ${-18+4*i}h20`,orange,.8,.9))+fill("M-12 16H12L6 35H-6Z",rose))+
    spark(502,431,1.2);
}

// A fictional campus at blue hour. Rooflines alternate with illuminated rooms.
function campus(){
  const teal="#77e6ea";
  let d=grad("sun",[[0,"#fff2b0"],[.5,"#ffab64"],[1,"#dc5b3f"]],90)+
    grad("water",[[0,"#267e95"],[.15,"#154759"],[.65,"#071c29"],[1,"#08090b"]],90)+
    glow(393,286,287,"ember",.9)+disc(393,275,124,url("sun"))+
    repeat(40,i=>path(`M240 ${235+i*3.9}H549`,"#4b1c25",.4+i*.04,.65));
  const house=(x,w,h,roof)=>{
    const n=Math.max(1,Math.floor((w-7)/12));
    const tower=path(`M0 0V-${h}H${w}V0`,teal,.85,1,"#0c2632")+
      path(`M${w} 0V-${h}l18 13V0Z`,"#205a68",.8,1,"#071319")+
      repeat(Math.floor((h-6)/16),i=>repeat(n,j=>fill(`M${6+j*12} -${h-9-i*16}h6v9h-6Z`,rand()>.72?orange:teal,.28+.72*rand())))+
      path(`M-4 -${h}h${w+8}M0 -${h-3}h${w}`,milk,1,.94);
    const dome=path(`M0 -${h}a${w/2} ${w/2} 0 1 1 ${w} 0Z`,milk,1,.97,"#194456")+
      repeat(8,i=>path(`M${w/2} -${h+w/2}Q${i*w/7} -${h+w/2} ${i*w/7} -${h}`,teal,.93,.76))+
      path(`M${w/2} -${h+w/2}v-20`,milk,1.2);
    return move(x,413,tower+(roof?dome:""));
  };
  d+=repeat(23,i=>house(i*35,40,53+rand()*88,false));
  for(const [x,w,h,roof] of [[48,95,112],[142,59,167,true],[194,84,113],[303,160,89,true],[446,66,99],[512,90,140],[612,43,185,true],[664,96,90]]){
    d+=house(x,w,h,roof);
  }
  d+=path("M281 414V355L378 311L476 355V414Z",milk,1.55,1,"#102836")+
    path("M281 355H476M281 362H476M284 348L378 305L476 348",orange,1.6)+
    repeat(11,i=>path(`M${292+i*17} 364v50`,teal,4.2))+
    fill("M0 413H800V640H0Z",url("water"))+
    repeat(1120,()=>{const t=rand(),x=rand()*800;
      return path(`M${x} ${414+t*185}h${3+rand()*47}`,abs(x-365)<68+rand()*50?orange:teal,(1-t)*1.3,rand()*.75*(1-t));});
  for(const [x,y,tx,ty,h] of [[169,196,633,185,147],[381,227,633,185,81],[169,196,381,227,96]]){
    d+=path(`M${x} ${y}Q${(x+tx)/2} ${y-h} ${tx} ${ty}`,teal,1.45,.98)+spark(x,y,1.03)+spark(tx,ty,.93);
  }
  return d;
}

const images={
  "logz-fraudec":["#ee563a",logz], "cr3m3-brul33":["#45eac2",chip],
  "tutoring-manager":["#ffa662",atlas], lumen:["#7acbff",lumen],
  "sockets-tp":["#60acff",transit], "driveguard-ai":["#ff8042",drive],
  "pharmacy-management":["#56d2be",capsule], devify:["#bc96ff",branches],
  drose:["#ff6941",record], "campus-connect":["#45e9eb",campus],
};

async function print(id){
  const [colour,scene]=images[id];
  seed=Array.from(id).reduce((v,c)=>Math.imul(v,31)+c.charCodeAt(0),819);
  const width=1600,height=1280,channels=3;
  const svg=`<svg width="${width}" height="${height}" viewBox="0 0 800 640" xmlns="http://www.w3.org/2000/svg">
    <rect width="800" height="640" fill="#08090b"/>${sky(colour)}${scene()}</svg>`;
  const raw={width,height,channels};
  const pixels=await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
  // Scatter the brightest lines into their neighbours before adding paper grain.
  const lights=pixels.map(v=>Math.max(0,v-117));
  const bloom=await sharp(lights,{raw}).blur(11).raw().toBuffer();
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const fade=Math.min(x/226,(width-x)/226,y/128,(height-y)/138,1);
    const grain=(rand()+rand()-1)*15;
    for(let c=0;c<3;c++){
      const i=(y*width+x)*3+c,base=[8,9,11][c];
      const value=pixels[i]+bloom[i]*(id==="devify" ? .64 : 1.07)+grain*.74;
      pixels[i]=Math.max(0,Math.min(255,base+(value-base)*fade*fade*(3-2*fade)));
    }
  }
  const file=await sharp(pixels,{raw}).webp({quality:82}).toFile("public/plates/"+id+".webp");
  console.log(id, Math.round(file.size/1024)+" KiB");
}

(async()=>{
  const selected=process.argv.slice(2);
  require("node:fs").mkdirSync("public/plates",{recursive:true});
  for(const key of selected.length?selected:Object.keys(images))await print(key);
})();
