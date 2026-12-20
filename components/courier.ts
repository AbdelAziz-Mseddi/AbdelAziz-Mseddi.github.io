import { createAirframe, tidalPoint } from "./airframe";

type Vertex = [number, number, number];
const engines = [-1, 1];

const { sin, cos, hypot, PI } = Math;
const smooth = (a: number, b: number, t: number) => {
  const u = Math.max(0,Math.min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
};

// Illustrative orbit in units of the projected shadow radius. Angular
// momentum carries the ship around the rim. As it tips into the shadow,
// limit the turn rate and let the radial fall overtake the sideways drift.
export const captureTime = 8.5;
export const flightDuration = captureTime + .8;
const samples = 120;
const range = (t: number) => {
  const approach = hypot(Math.max(0,2.4-.7*t),1.54);
  const decay = .025*t + .013*Math.max(t-4,0)**2;
  const fall = Math.max(0,(t-5.8)/(captureTime-5.8))**7;
  return approach - decay - 1.055*fall;
};
const turnRate = (r: number) => 1.26 / Math.max(.91,r)**2;
const azimuth = new Float64Array(captureTime*samples+2);
azimuth[0]=2.56;
for (let i=1; i<azimuth.length; i++) {
  azimuth[i] = azimuth[i-1]-turnRate(range((i-.5)/samples))/samples;
}

function pose(time: number, span: number) {
  time = Math.max(0,Math.min(time,captureTime));
  const f = time*samples;
  const k = Math.floor(f);
  const a = azimuth[k]+(azimuth[k+1]-azimuth[k])*(f-k);
  const r = range(time), w = turnRate(r);
  const tilt = .84 - .15*smooth(.335,.352,span)*(1-smooth(4,6,time));
  const x = r*cos(a), y = r*sin(a)*tilt;
  const dr = (range(time+.001)-range(time-.001))*500;
  const tangent = Math.atan2((dr*sin(a)-w*x)*tilt,dr*cos(a)+w*r*sin(a));
  const inward = Math.atan2(-y,-x) - tangent;
  // The nose leads the bank into the fall. Use the shortest angular arc
  // through ±π so it cannot spin when the projected velocity changes sign.
  const heading = tangent + Math.atan2(sin(inward),cos(inward))*.76*smooth(6.56,8.36,time);
  const bank = -.48 + .52*sin(time*1.29-1.44) - .51*smooth(3,4.8,time) + .67*smooth(5,7,time);
  const plunge = smooth(0,.86,1.29-r)**.64;
  const pitch = .24 + .39*smooth(1.6,6.2,time) - .52*plunge;
  // The nose and tail project beyond the 100-unit wingspan during the bank.
  const scale = .64*span/114 * (1-.39*smooth(1.15,6.6,time));
  return {x,y,heading,scale,bank,pitch,plunge};
}

type Pose = ReturnType<typeof pose>;
type Brush = CanvasRenderingContext2D;

function project(p: Pose, point: Vertex): Vertex {
  const [x,y,z] = tidalPoint(point,p.plunge);
  const across = y*cos(p.bank)+z*sin(p.bank);
  const up = z*cos(p.bank)-y*sin(p.bank);
  const front = x*cos(p.pitch)+up*sin(p.pitch);
  const depth = up*cos(p.pitch)-x*sin(p.pitch);
  const scale = p.scale*270/(270-depth);
  return [p.x+(front*cos(p.heading)-across*sin(p.heading))*scale,
          p.y+(front*sin(p.heading)+across*cos(p.heading))*scale,depth];
}

function glow(ctx: Brush, x: number, y: number, radius: number, color: string) {
  const fade = ctx.createRadialGradient(x,y,0,x,y,radius);
  fade.addColorStop(0,color+"ec");
  fade.addColorStop(.20,color+"77");
  fade.addColorStop(1,color+"00");
  ctx.fillStyle=fade;
  ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
}

let render: ReturnType<typeof createAirframe> | undefined;

function drawHull(ctx: Brush, p: Pose, t: number) {
  render ??= createAirframe();
  const {surface,length} = render(p.bank, p.pitch, Math.atan2(-p.y,-p.x)-p.heading,p.plunge);
  ctx.save();
  ctx.translate(p.x,p.y);
  ctx.rotate(p.heading);
  ctx.scale(p.scale*length,p.scale);
  ctx.drawImage(surface,-68,-68,136,136);
  ctx.restore();

  // Light catches the canopy, then grazes the edges of the vanes.
  const [x,y] = project(p,[13,-2,10]);
  const glint = Math.exp(-((t-2.18)**2)/.045)+Math.exp(-((t-5.84)**2)/.035);
  if (glint>.01) {
    glow(ctx,x,y,p.scale*(3+26*glint),"#ffefbc");
    ctx.fillStyle="#ffffec";
    ctx.fillRect(x-22*p.scale*glint,y-.002,44*p.scale*glint,.004);
  }
  for (const side of engines) {
    const [tipX,tipY] = project(p,[31,side*50,8]);
    glow(ctx,tipX,tipY,4*p.scale,"#ffe5b1");
    const [u,v] = project(p,[-40,side*21,0]);
    glow(ctx,u,v,19*p.scale,p.plunge>.33 ? "#ff551d" : "#ff9840");
    glow(ctx,u,v,7*p.scale,"#fffbd6");
  }

  // At phone scale the stretched nose becomes subpixel. Carry the last
  // light along the keel, tapering to a point without widening the wings.
  if (p.plunge > 0) {
    const [ax,ay] = project(p,[-37,0,0]);
    const [bx,by] = project(p,[61,0,0]);
    const heat = ctx.createLinearGradient(ax,ay,bx,by);
    heat.addColorStop(0,"#ff4d1400");
    heat.addColorStop(.35,"#ff541b");
    heat.addColorStop(.68,"#ffdb94");
    heat.addColorStop(1,"#ff772a00");
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha *= p.plunge;
    ctx.strokeStyle = heat;
    ctx.beginPath();
    ctx.moveTo(ax,ay);
    ctx.lineTo(bx,by);
    ctx.lineWidth = Math.max(.007,p.scale*6);
    ctx.stroke();
    ctx.globalAlpha *= .16;
    ctx.lineWidth *= 3;
    ctx.stroke();
    ctx.restore();
  }
}

function wake(ctx: Brush, t: number, pathAt: (time: number) => Pose) {
  const count=58;
  const lag=.51+.28*smooth(4,7,t);
  const history = Array.from({length:count+1},(_,i)=>pathAt(t-lag*i/count));
  ctx.lineCap="round";
  for (const side of engines) {
    const path = history.map(p=>project(p,[-40,21*side,0]));
    for (let j=count-1; j>=0; j--) {
      const age=j/count, p=history[j];
      const light = (1-age)**1.8*(1-smooth(captureTime-.15,captureTime,t-age*lag));
      if (light<.01) continue;
      ctx.beginPath();
      ctx.moveTo(path[j+1][0],path[j+1][1]);
      ctx.lineTo(path[j][0],path[j][1]);
      const warmth = Math.max(smooth(.04,.5,age),smooth(.1,.65,p.plunge));
      ctx.lineWidth=p.scale*(11+age*9);
      ctx.strokeStyle="rgba(255,96,29,"+(.072*light)+")";
      ctx.stroke();
      ctx.lineWidth=Math.max(.003,p.scale*(1.75+3*Math.exp(-20*age)));
      ctx.strokeStyle=`rgba(255,${240-130*warmth},${181-142*warmth},${light})`;
      ctx.stroke();
    }
  }
}

// A faint reflection along the opposite lip trails the bend into shadow.
function echo(ctx: Brush,p: Pose,t: number) {
  const a=Math.atan2(p.y,p.x);
  const intensity=.61*smooth(5.6,7.75,t)*(1-smooth(7.9,8.9,t));
  if (!intensity) return;
  ctx.save();
  ctx.globalCompositeOperation="lighter";
  for (let i=0;i<38;i++) {
    const u=i/38;
    const b=a+PI+u*(.32+1.3*p.plunge);
    ctx.beginPath();
    ctx.arc(0,0,1.006,b,b+.032);
    ctx.lineWidth=.008;
    ctx.strokeStyle="rgba(255,111,39,"+intensity*(1-u)*.46+")";
    ctx.stroke();
  }
  glow(ctx,-cos(a),-sin(a),.19*intensity+.001,"#fb5b1e");
  ctx.restore();
}

export function drawPass(ctx: Brush, time: number, radius: number) {
  const t = Math.min(time,flightDuration);
  // The projected wings span at most .64 × 68 CSS pixels on approach.
  const span = Math.min(.38, .31 + 4/radius, 68/radius);
  const p = pose(t,span);
  ctx.save();
  ctx.globalAlpha=smooth(0,radius < 120 ? .94 : .65,t)*(1-smooth(captureTime,flightDuration,t));
  echo(ctx,p,t);
  wake(ctx,t,time=>pose(time,span));
  ctx.globalAlpha*=1-smooth(captureTime-.21,captureTime,t);
  if(ctx.globalAlpha>0) drawHull(ctx,p,t);
  ctx.restore();
}
