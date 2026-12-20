/* eslint-disable @typescript-eslint/no-require-imports */
/** Three independent procedural illustrations. Run from the project root. */
const sharp = require('sharp');
const audit = require('../content/audit.json');
const rail = require('../content/rail.json');
const chart = [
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
];;
let seed = 706;
const random = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
const repeat = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
const path = (d,color='none',width=1,opacity=1,fill='none')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" opacity="${opacity}" fill="${fill}"/>`;
const dot = (x,y,r,c,op=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${op}"/>`;
const group = (tx,content,opacity=1)=>`<g transform="${tx}" opacity="${opacity}">${content}</g>`;
const grad = (id,colors,angle=0,radial=false)=>{
  const type=radial?'radialGradient':'linearGradient';
  return `<${type} id="${id}" gradientTransform="rotate(${angle} .5 .5)">`+
  colors.map(([offset,color,opacity=1])=>`<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`).join('')+`</${type}>`;
};
const halo=(id,c)=>grad(id,[[0,c],[.14,c,.55],[.53,c,.13],[1,c,0]],0,true);
const flare=(x,y,c,size)=>group(`translate(${x} ${y}) scale(${size})`,dot(0,0,20,'url(#shine)',.6)+path('M-23 0Q-.6 .6 0 16Q.5 .5 23 0Q.6-.6 0-16Q-.6-.6 -23 0',c,.42,1,c)+dot(0,0,1.75,'white'));
const stars=()=>repeat(1150,i=>{
  const x=12+random()*776,y=12+random()*616,r=.2+random()**4*1.02;
  return i%123===1?flare(x,y,'#ffe4c5',.45):dot(x,y,r,'#f9e2ca',.12+random()*.6);
});
function scope(color){
  return group('translate(400 320)',`<g fill="none" stroke="${color}">
    <circle r="291" opacity=".17" stroke-width=".8"/>
    <circle r="283" opacity=".42" stroke-width="4" stroke-dasharray=".8 4.14"/>
    <circle r="283" opacity=".52" stroke-width="13" stroke-dasharray=".8 48.60"/>
    <path d="M0 -306v41 M0 306v-41 M306 0h-41 M-306 0h41" opacity=".9"/>
  </g>`)
}
function audito(){
  const colors=['#ffe4b5','#ff994e','#f47129'];
  const beam='M48 465L755 175';
  let d=grad('glass',[[0,'#fff5da',.88],[.04,'#ff9b50',.6],[.23,'#f36528',.1],[.54,'#491e12',.46],[.94,'#130d12',.87],[1,'#f97940',.6]],-26)+
  grad('line',[[0,'#ff7237'],[.37,'#fff7d8'],[.63,'#ff773a'],[1,'#ffdf9c']],22)+halo('amber','#ff6623')+halo('error','#ff2906')+
  dot(402,315,316,'url(#amber)',.42)+scope('#ffa761')+
  path(beam,'#ffb074',.8,.75);
  for(let i=13;i>=0;i--){
    const x=400+(i-6.5)*32, y=320-(i-6.5)*13.1;
    const sheet='M-84 -115H84V115H-84Z',flag=i===6;
    const cells=audit.repositories[i].cells;
    const toned=flag?'#ff5225':'url(#line)';
    let s=path(sheet,toned,flag?3:1.25,1,flag?'#6d140c':'url(#glass)')+
      path('M-81 -113V112H82M-81 -112H82','#fff4cb',1,.8)+
      path('M-76 -107H76V107H-76Z',toned,.85,.63)+
      repeat(36,j=>path(`M-73 ${-91+j*5.1}h${Math.floor(random()*108+15)}`,'#ffd39d',.65,.11+random()*.34))+
      repeat(92,j=>path(`M-88 ${-113+j*2.45}h${j%8?4:10}`,'#ffc494',.75,.63))+
      repeat(6,j=>{
        const val=cells[j],a=-50+j*20;
        return group(`translate(${a} 0)`,path('M0 -91V91','#ffb685',.7,.53)+
          repeat(42,()=>{const h=(random()**3)*76+4;return path(`M${(random()-.5)*11} -${h}v${h*2}`,val<0?'#ff3621':colors[j%3],.7,val ? .18 : .025)})+
          dot(0,0,val?4:1.4,val<0?'red':'#fff4bc'));
      });
    d+=group(`translate(${x} ${y}) skewY(28)`,s,i===0?1:.85);
    d+=group(`translate(${x-84} ${y-162}) scale(1.5 .5)`,dot(0,0,flag?94:52,flag?'url(#error)':'url(#amber)',.85));
    if(i%3===1)d+=flare(x-84,y-162,'#fff7ca',.75);
    if(flag)d+=dot(x-82,y-155,67,'url(#error)',.8)+path(`M${x-84} ${y-163}v234`,'#ff340b',3);
  }
  d+=path(beam,'#ff8231',11,.17)+path(beam,'#ff7c27',3,.48)+path(beam,'#fff6c0',.9,.98);
  d+=group('translate(190 406) rotate(-22) scale(1 .22)',dot(0,0,141,'url(#amber)'))+flare(190,406,'#ffe7b5',1.76)+flare(482,287,'#ffbe65',.65);
  return d;
}
function qrail(){
  const blue='#84deff';
  let d=halo('blue','#1198fb')+halo('warm','#ff862e')+dot(395,300,315,'url(#blue)',.36)+scope('#9dd8fb');
  // Orthographic relief hatch. The relief is illustrative, the edges are from the project.
  function ground(x,y){
    const u=x/75, v=y/50;
    return Math.sin(u*.8+v*.51)*10+Math.cos(u*1.4-v*.45)*16+
    Math.sin(v*2.3+u*.5)*4+Math.sin(u*3+v)*2+52*Math.exp(-((x-140)**2+(y-120)**2)/16000);
  }
  for(let i=0;i<147;i++){
    const z=i/146;
    const line=repeat(144,j=>{
      const x=39+j*5+95*(z-.5),y=135+z*392-.12*(x-400)+ground(x,280*z);
      return (j?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
    });
    d+=path(line+'V710H-80Z',blue,.75,.3,'#041222');
  }
  const stations=chart.map(([x,y])=>[400+(x-318)*1.04+(y-185)*.37,300+(y-185)*.8-(x-318)*.21]);
  const forest=rail.points.findIndex(([s])=>s==='Forest Station');
  for(const focus of [false,true]){
    const ink=focus?'#ffaf6a':blue;
    for(const [a,b] of rail.edges){
      if((a===forest||b===forest)!==focus)continue;
      const edge=`M${stations[a]}L${stations[b]}`;
      d+=path(edge,ink,8,.11)+path(edge,ink,2,.87)+path(edge,'#fff',.55,.72);
    }
  }
  stations.forEach(([x,y],i)=>{
    const n=rail.edges.filter(edge=>edge.includes(i)).length;
    const bright=i===forest, size=bright?6:1+n*.72,h=bright?85:12+n*5;
    const c=bright?'#ffb77f':blue;
    d+=group(`translate(${x} ${y}) scale(1 .47)`,dot(0,0,38+size*2,'url(#blue)',.77)+
      `<circle r="${size*2.5}" stroke="${c}" fill="none" opacity=".9"/>`);
    d+=dot(x,y,size,c)+path(`M${x} ${y}v-${h}`,c,bright?2:1,.88)+dot(x,y-h,size*6,bright?'url(#warm)':'url(#blue)',.78)+dot(x,y-h,size*.73,'white');
    if(n>4)d+=flare(x,y-h,c,bright?1.1:.67);
  });
  return d;
}
function insativity(){
  let d=halo('sun','#fe7235')+halo('mist','#35afab')+
    grad('sunface',[[0,'#fff7c0'],[.55,'#ffa351'],[1,'#ee5524']],90)+
    grad('stone',[[0,'#07171d'],[.45,'#144852'],[1,'#69a39a']],90)+
    grad('floor',[[0,'#ff9151'],[.37,'#214444'],[1,'#03080c']],90)+
    grad('inside',[[0,'#102433'],[.72,'#296067'],[1,'#f19357']],0)+
    scope('#9ee1cf')+dot(430,286,274,'url(#sun)',.87)+dot(430,286,117,'url(#sunface)');
  d+=repeat(62,i=>path(`M289 ${249+i*2.52}H572`,'#47100e',i*.027,.4));
  d+=path('M120 387H676L811 650H-10Z','none',0,1,'url(#floor)');
  for(let i=0;i<29;i++)d+=path(`M430 387L${400+(i-14)*68} 628`,'#ffa56e',.7,.53);
  for(let i=0;i<28;i++)d+=path(`M70 ${390+i*1.5+i*i*.31}H743`,'#f2aa75',.7,.58);
  // A pair of arcades, disappearing towards an open courtyard.
  for(const side of [-1,1]){
    let colonnade='';
    for(let k=5;k>=0;k--){
      const s=1/(1+.45*k),x=400+293*s,y=379+148*s;
      const arch='M-92 0V-250A92 92 0 0 1 92 -250V0H64V-250A64 64 0 0 0 -64 -250V0Z';
      const wall='M-99 0V-366H99V0H68V-247A68 68 0 0 0 -68 -247V0Z';
      let body=path(arch,'#e8b282',1,1,'url(#inside)')+
        group('translate(14 7)',path(wall,'#70a594',1.2,1,'url(#stone)')+
        repeat(6,j=>{const r=70+j*3;return path(`M-${r} 0V-247a${r} ${r} 0 0 1 ${r*2} 0V0`,'#e7c18d',.7,.75)})+
        repeat(41,j=>group(`rotate(${-4.5*j} 0 -247)`,path('M70 -247H88','#081c22',1,.8)))+
        repeat(22,j=>path(`M-97 ${-362+j*2}H97`,'#6caaa7',.8,.59))+
        path('M-99 0V-366H99','#ffce8f',2,.95));
      colonnade+=group(`translate(${x} ${y}) matrix(${s*.95} ${-s*.36} 0 ${s*1.2} 0 0)`,body);
    }
    d+=group(side<0?'translate(800 0) scale(-1 1)':'translate(0 0)',colonnade);
  }
  d+=group('translate(420 426) scale(1.4 .21)',dot(0,0,147,'url(#sun)',.5))+flare(516,156,'#ffd592',.73);
  return d;
}
(async()=>{
 for(const [id,draw] of Object.entries({audito,qrail,insativity})){
   const svg=`<svg width="1600" height="1280" viewBox="0 0 800 640" xmlns="http://www.w3.org/2000/svg">${halo('shine','#ffeace')}<rect width="800" height="640" fill="#08090b"/>${stars()}${draw()}</svg>`;
   const channels=3,width=1600,height=1280;
   const data=await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
   for(let y=0;y<height;y++)for(let x=0;x<width;x++){
     const fade=Math.min(x/200,(width-x)/200,y/130,(height-y)/130,1);
     const grain=(random()+random()-1)*14;
     for(let k=0;k<3;k++){
       const idx=(y*width+x)*3+k,base=[8,9,11][k];
       data[idx]=Math.max(0,Math.min(255,base+(data[idx]-base+grain)*fade*fade*(3-2*fade)));
     }
   }
   await sharp(data,{raw:{width,height,channels}}).webp({quality:83}).toFile('public/'+id+'.webp');
 }
})();
