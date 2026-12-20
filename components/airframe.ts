// The courier is only a few dozen pixels across during most of its flight.
// Rasterize it into a small depth buffer so the vanes, ribs and tinted glass
// can pass in front of one another without opening another WebGL context.
type Point = [number, number, number];
type Vertex = {
  pos: Point; normal: Point; pigment: Point;
  x: number; y: number; z: number; r: number; g: number; b: number;
};
type Face = [Vertex, Vertex, Vertex];
const vertices: Vertex[] = [];
const faces: Face[] = [];
const lacquer = 0xdb3820, oxblood = 0x72181b, shell = 0xe8c98c;
const steel = 0x777579, carbon = 0x272731, brass = 0xe9a355, ivory = 0xfff2d3;
const glass = 0x123346, seal = 0x141727;

function vertex(pos: Point, normal: Point, color: number) {
  const pigment: Point = [color >> 16, (color >> 8) & 255, color & 255];
  const v = { pos, normal, pigment, x:0, y:0, z:0, r:0, g:0, b:0 };
  vertices.push(v);
  return v;
}

function unit(x: number,y: number,z: number): Point {
  const len = Math.hypot(x,y,z) || 1;
  return [x/len,y/len,z/len];
}

// Stations run from nose to tail. Each section describes the axial distance,
// half beam, half height, centre height and paint up to the next seam.
type Station = [number,number,number,number,number?];
function body(y: number, stations: Station[], sides = 14) {
  for (let i=1;i<stations.length;i++) {
    const [x0,w0,h0,z0,color] = stations[i-1];
    const [x1,w1,h1,z1] = stations[i];
    const rings: Vertex[][] = [[],[]];
    for (let j=0;j<sides;j++) {
      const a = Math.PI*2*j/sides;
      const u = Math.cos(a), v = Math.sin(a);
      const n = unit(((w1-w0)*u*u+(h1-h0)*v*v+(z1-z0)*v)/(x0-x1),u,v);
      rings[0].push(vertex([x0,y+w0*u,z0+h0*v],n,color!));
      rings[1].push(vertex([x1,y+w1*u,z1+h1*v],n,color!));
    }
    const [front,back] = rings;
    for (let j=0;j<sides;j++) {
      const next=(j+1)%sides;
      faces.push([front[j],back[j],back[next]], [front[j],back[next],front[next]]);
    }
  }
}

function sheet(paint: number, ...points: Point[]) {
  const [a,b,c]=points;
  const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2];
  const u=c[0]-a[0], v=c[1]-a[1], w=c[2]-a[2];
  const n=unit(y*w-z*v,z*u-x*w,x*v-y*u);
  if(n[2]<0) for(let i=0;i<3;i++) n[i]*=-1;
  const strip=points.map(p=>vertex(p,n,paint));
  for (let i=2;i<strip.length;i++) faces.push([strip[0],strip[i-1],strip[i]]);
}

// Long glazed nose, inset instrument cowl, tapering central keel and tail.
body(0,[[64,0,0,0,steel],[54,.7,.7,0,brass],[52,1.1,1,0,seal],
  [50,1.6,1.2,0,steel],[48,2.5,1.8,0,shell],[46,2.8,2.2,0,lacquer],
  [33,5.6,4,.2,lacquer],[18,7.2,6,.5,lacquer],[0,8.3,7,0,oxblood],
  [-4,8,6.8,0,carbon],[-5,8,6.8,0,brass],[-6,8,6.8,0,lacquer],[-16,6.75,6,0,oxblood],
  [-18,6.3,5.5,.1,steel],[-20,6,5,.1,seal],
  [-23,5,4,0,carbon],[-30,3,3,0,brass],[-31,3,3,0,seal],[-33,.1,.1,0]]);
body(0,[[33,0,0,4,brass],[29,2.9,2.2,5,seal],[26,4.2,3.6,5,glass],
  [16,5.6,5.3,5,glass],[10,5.6,5.5,5,brass],[9,5.6,5.5,5,glass],
  [4,4.9,4.5,5,seal],[3,4.9,4.5,5,lacquer],[-6,2,1,6]]);
body(0,[[27,0,0,7,brass],[16,.25,.26,10.3,steel],[8,.19,.19,10.5]],6);
// Folded ivory Z in the red spine.
sheet(shell,[-7,-3.6,7.05],[-7,3.6,7.05],[-8.6,3.6,6.96],[-8.6,-3.6,6.96]);
sheet(shell,[-7,1.4,7.1],[-7,3.6,7.1],[-15,-1.4,6.37],[-15,-3.6,6.37]);
sheet(shell,[-14,-3.6,6.44],[-14,3.6,6.44],[-15.5,3.6,6.36],[-15.5,-3.6,6.36]);
for(const sign of [-1,1]) {
  const vane=(color:number,...v:Point[])=>sheet(color,...v.map(([x,y,z]): Point=>[x,sign*y,z]));
  // Two swept scimitars join the engine outriggers. In plan view the open
  // slots between the blades and spine let the light of the disk through.
  const spans = [
    [4,15,-21,1.6,lacquer], [10,10,-25,1.2,oxblood], [12,7,-26,.6,steel],
    [17,-2,-27,-.6,lacquer], [24,-4,-25,-1,lacquer], [30,-1,-21,-1,shell],
    [32,1,-19,-.75,oxblood], [35,4,-16,.1,lacquer], [40,10,-9,2,lacquer],
    [46,21,5,5,lacquer], [49,29,20,8,ivory], [50,34,32,9,ivory],
  ];
  for (let i=1;i<spans.length;i++) {
    const [y,x,b,z,c]=spans[i-1], [j,f,a,h]=spans[i];
    const d=x*.72+b*.28, e=f*.72+a*.28;
    vane(c,[x,y,z],[f,j,h],[e,j,h+1.6],[d,y,z+1.6]);
    vane(c,[d,y,z+1.6],[e,j,h+1.6],[a,j,h],[b,y,z]);
    vane(oxblood,[b,y,z],[a,j,h],[a,j,h-1],[b,y,z-1]);
    vane(c===shell ? ivory : brass,[x,y,z+.15],[f,j,h+.15],[f-.75,j,h+.6],[x-.75,y,z+.6]);
  }
  // Recessed control surfaces with gold hinges, visible in the bank.
  vane(oxblood,[-19,26,-.25],[-8,39,2.32],[-10,39,1.84],[-22,26,-.50]);
  vane(carbon,[-17,26,.25],[-6,39,2.6],[-7.2,39,2.36],[-18,26,.14]);
  vane(carbon,[1,10,2.6],[-18,11,2.2],[-17,16,1.5],[-2,16,1.4]);
  for (let x=-15; x<0; x+=3) {
    vane(steel,[x,10,2.8],[x+.9,10,2.85],[x-1,16,1.78],[x-2,16,1.78]);
  }
  const y=sign*21;
  // Turbine shrouds, three exposed cooling ribs and a flared ceramic bell.
  body(y,[[13,0,0,-1,carbon],[11,3.9,3.3,-1,brass],[10,4.2,3.6,-1,steel],
    [9,4.5,3.7,-1,seal],[7,4.5,3.7,-1,lacquer],[-3,5.9,5.1,0,oxblood],
    [-4,6,5.1,0,steel],[-5,6,5.1,0,lacquer],[-11,6,5.1,0,shell],
    [-12,6,5.1,0,seal],[-13,5.9,5,0,oxblood],[-18,5.9,5,0,carbon],
    [-21,5.9,5,0,steel],[-23,5,4.5,0,carbon],[-31,4.5,4,0,brass],
    [-33,5,4.5,0,seal],[-35,5,4.6,0,steel],[-39,5.6,5,0,carbon],[-40,0,0,0]]);
  for(const x of [-24,-26.5,-29]){
    body(y,[[x,5,4.7,0,steel],[x-.95,5.35,5,0,carbon],[x-1.4,4.6,4.1,0]],10);
  }
  for(const x of [-6,-8,-10]) {
    vane(seal,[x,18,4.8],[x,24,4.8],[x-1,24,5.45],[x-1,18,5.45]);
  }
  vane(oxblood,[-8,21,4],[-20,21,4],[-37,24,15],[-32,24,15]);
  vane(lacquer,[-7,21,4],[-33,24,15],[-30,24,15]);
  vane(ivory,[-26,23,11],[-30,23,11],[-34,24,13],[-30,24,13]);
  body(sign*9,[[24,0,0,0,brass],[17,.35,.35,0,steel],[6,1,1,1,carbon],[-7,1.3,1,1]],7);
  vane(carbon,[-15,8,0],[-24,15,-1],[-30,14,0],[-23,6,0]);
  // Inlaid flash on each cheek.
  vane(shell,[39,4,1],[26,6.4,2],[16,7.4,1],[24,6,3.6]);
}

function triangle([a,b,c]: Face, depth: Float32Array, pixels: Uint8ClampedArray, width: number) {
  const dx=b.x-a.x, dy=b.y-a.y, ex=c.x-a.x, ey=c.y-a.y;
  const area=dx*ey-dy*ex;
  if (Math.abs(area)<.02) return;
  const xmin=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))), xmax=Math.min(width-1,Math.floor(Math.max(a.x,b.x,c.x)));
  const ymin=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))), ymax=Math.min(width-1,Math.floor(Math.max(a.y,b.y,c.y)));
  for (let y=ymin; y<=ymax; y++) {
    for (let x=xmin; x<=xmax; x++) {
      const s=((x-a.x)*ey-(y-a.y)*ex)/area, t=((y-a.y)*dx-(x-a.x)*dy)/area;
      if (s<0 || t<0 || s+t>1) continue;
      const k=1-s-t, z=k*a.z+s*b.z+t*c.z, i=y*width+x;
      if (depth[i]>=z) continue;
      depth[i]=z;
      pixels[4*i]=k*a.r+s*b.r+t*c.r;
      pixels[4*i+1]=k*a.g+s*b.g+t*c.g;
      pixels[4*i+2]=k*a.b+s*b.b+t*c.b;
      pixels[4*i+3]=255;
    }
  }
}

// Work in the ship's frame, with +x pointing down the final approach.
// The nose falls faster than the tail, and the two vanes pinch together.
// Project the same deformed positions for the engine trails and lamps.
export function tidalPoint(point: Point, pull: number): Point {
  if (pull === 0) return point;
  const [x,y,z] = point;
  const strain = pull * (1.35 + x / 128);
  const squeeze = 1 - pull * (.8 + x / 420);
  return [x * (1 + strain), y * squeeze, z * squeeze];
}

// A film light follows the disk. Cool fill on the shadow side keeps the
// glass and the metal distinct when the wings turn edge on.
export function createAirframe(resolution = 256) {
  const surface=document.createElement("canvas");
  surface.width=surface.height=resolution;
  const ctx=surface.getContext("2d")!;
  const image=ctx.createImageData(resolution,resolution);
  const depth=new Float32Array(resolution**2);
  return (bank:number,pitch:number,sun:number,pull:number) => {
    const cb=Math.cos(bank),sb=Math.sin(bank), cp=Math.cos(pitch),sp=Math.sin(pitch);
    const [lx,ly,lz]=unit(Math.cos(sun),Math.sin(sun),.58);
    const [hx,hy,hz]=unit(lx,ly,lz+1);
    // Keep the elongated mesh in the same small raster buffer.
    const length = 1 + 1.85 * pull;
    for(const v of vertices) {
      const [x,y,z]=tidalPoint(v.pos, pull);
      const up=z*cb-y*sb;
      v.z=up*cp-x*sp;
      const scale=(resolution/136)*270/(270-v.z);
      v.x=resolution/2+(x*cp+up*sp)*scale/length;
      v.y=resolution/2+(y*cb+z*sb)*scale;
      const [i,j,k]=v.normal;
      const n=k*cb-j*sb, nx=i*cp+n*sp, ny=j*cb+k*sb, nz=n*cp-i*sp;
      const key=Math.max(0,nx*lx+ny*ly+nz*lz);
      const highlight=Math.max(0,nx*hx+ny*hy+nz*hz)**22;
      const rim=(1-Math.abs(nz))**4 * key;
      v.r=v.pigment[0]*(.32+1.04*key)+185*highlight+122*rim;
      v.g=v.pigment[1]*(.28+.87*key)+140*highlight+79*rim;
      v.b=v.pigment[2]*(.38+.72*key)+102*highlight+51*rim+6;
    }
    depth.fill(-Infinity);
    image.data.fill(0);
    for(const face of faces) triangle(face,depth,image.data,resolution);
    ctx.putImageData(image,0,0);
    return { surface, length };
  };
}
