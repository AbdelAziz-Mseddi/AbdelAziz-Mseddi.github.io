"use strict";

// Treat the Rosette as a line of sight through a cloud. Separate point sources,
// diffuse emission, brighter ridges and foreground extinction once, off the main thread.
// These are artistic depth estimates from the colour plate, not measured distances.
function separate(source, w, h) {
  const photo = new OffscreenCanvas(w,h);
  const ctx = photo.getContext("2d", {willReadFrequently:true});
  ctx.drawImage(source,0,0,w,h);
  source.close();
  const raw = ctx.getImageData(0,0,w,h);
  const p = raw.data;
  const dust = ctx.createImageData(w,h);
  const ridges = ctx.createImageData(w,h), stars = ctx.createImageData(w,h);
  const bright = stars.data, lanes = dust.data, light = ridges.data;

  // Use opposite pairs to distinguish a small bright star from a long bright ridge.
  const step = Math.max(2,Math.round(.0022*w)), dy=step*w*4, dx=step*4;
  for(let y=step; y<h-step; y++) {
    for(let x=step; x<w-step; x++) {
      const i = (y*w+x)*4;
      const central = p[i+1]+p[i+2];
      const a=i-dx,b=i+dx,c=i-dy,d=i+dy;
      const floor=.25*(p[a+1]+p[a+2]+p[b+1]+p[b+2]+p[c+1]+p[c+2]+p[d+1]+p[d+2]);
      const isolated = Math.min(1,Math.max(0,(central-floor-9)/32));
      if(!isolated) continue;
      for(let k=i;k<i+3;k++) {
        const level=(p[k-dx]+p[k+dx]+p[k-dy]+p[k+dy])*.25;
        const star=Math.max(0,p[k]-level)*isolated;
        bright[k]=star;
        p[k]-=star;
      }
    }
  }
  ctx.putImageData(raw,0,0);
  // A small downsampled sheet measures local contrast without a large blur kernel.
  const mini = new OffscreenCanvas(Math.round(w/18),Math.round(h/18));
  const brush=mini.getContext("2d");
  brush.imageSmoothingQuality="high";
  brush.drawImage(photo,0,0,mini.width,mini.height);
  ctx.drawImage(mini,0,0,w,h);
  const average=ctx.getImageData(0,0,w,h).data;
  // Once contrast is measured, reuse each source pixel for the diffuse layer.
  for(let i=0;i<p.length;i+=4){
    const intensity=.48*p[i]+.39*p[i+1]+.13*p[i+2];
    const diffuse=.48*average[i]+.39*average[i+1]+.13*average[i+2];
    // An absorbing veil in front of a continuous, partially inpainted gas layer.
    const opacity=Math.min(.77,Math.max(0,(diffuse-intensity-3)*.94/(diffuse+5)));
    const emission=Math.min(.76,.12+Math.max(0,intensity-diffuse-2)*.9/(intensity+1));
    for(let k=i;k<i+3;k++) {
      const total=p[k]/(1-opacity);
      light[k]=total*emission;
      p[k]=total*(1-emission);
    }
    p[i+3]=light[i+3]=bright[i+3]=255;
    lanes[i+3]=255*opacity;
  }
  function sheet(data){
    const surface=new OffscreenCanvas(w,h);
    surface.getContext("2d").putImageData(data,0,0);
    return surface;
  }
  const starLayer=sheet(stars);
  const pen=starLayer.getContext("2d");
  // Mark the actual bright stars in the central cluster with diffraction spikes.
  pen.globalCompositeOperation="lighter";
  for(const [u,v,r] of [[408,235,7],[431,242,6],[427,195,5],[400,210,4],[376,45,5],[645,240,6]]){
    let peak=0,sx=u*w/820,sy=v*h/486;
    for(let y=Math.round(v*h/486)-7;y<Math.round(v*h/486)+8;y++){
      for(let x=Math.round(u*w/820)-7;x<Math.round(u*w/820)+8;x++){
        const i=(y*w+x)*4, energy=bright[i]+bright[i+1]+bright[i+2];
        if(energy>peak){ peak=energy;sx=x+.5;sy=y+.5; }
      }
    }
    const length=r*w/820;
    const halo=pen.createRadialGradient(sx,sy,0,sx,sy,3*length);
    halo.addColorStop(0,"#e8efffa1");
    halo.addColorStop(.18,"#a2caff35");
    halo.addColorStop(1,"#678dff00");
    pen.fillStyle=halo;
    pen.fillRect(sx-length*3,sy-length*3,length*6,length*6);
    pen.save();
    pen.translate(sx,sy);
    pen.scale(length,length);
    pen.fillStyle="#fff8dfaa";
    pen.rotate(-.15);
    pen.fill(new Path2D("M0 -1.4L.075 -.09L1.12 0L.075 .09L0 1.4L-.075 .09L-1.12 0L-.075 -.09Z"));
    pen.restore();
  }
  return [sheet(raw),sheet(ridges),sheet(dust),starLayer];
}

// Each plane has a different optical depth. Project a tessellated surface through
// the virtual lens. The knotty front and rear gas ridges travel out of phase.
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec2 uv;
uniform float time, sheet;
uniform vec2 aim;
out vec2 coord;
out vec3 illumination;
void main(){
  coord=uv;
  vec2 c=vec2(.501,.482);
  vec2 p=(uv-c)*vec2(1.688,1.);
  float t=time;
  float r=length(p);
  vec2 tangent=vec2(-p.y,p.x);
  float z=sheet==0.?-.33:sheet==1.?.14:sheet==2.?.42:-.08;
  float phase=1.75*sheet;
  float near=1.+.14*sheet;
  float lobe=sin(14.*p.x+7.*p.y+.69*t+phase)
            +cos(17.*p.y-5.*p.x-.53*t+phase);
  float filament=sin(26.*p.y+19.*p.x+1.5*lobe-.61*t);
  float vibration=sin(3.9*t+phase)+.46*sin(6.3*t+phase);
  float swell=sin(t*.82-8.7*r+phase);
  float zFlow=.0075*swell+.003*lobe+.0012*filament;
  vec3 pos=vec3(p,z+zFlow);
  if(sheet<3.){
    pos.xy+=near*(p*(.017*swell+.004*filament)+tangent*(.013*lobe+.018*sin(.47*t+phase)));
    pos.xy+=near*vec2(.004*sin(.91*t+phase+p.y*12.),.004*cos(.62*t+phase+p.x*9.));
    pos.xy+=vec2(.00095,-.0007)*vibration*near;
    pos.z+=.018*lobe+.004*filament;
    float front=exp(-pow(abs(r-.22-.14*sin(.76*t))*13.,2.));
    float lift=.97+.076*lobe+.16*front+.036*filament;
    illumination=vec3(1.07,1.0,1.055)*(sheet==1.?lift*1.32:lift);
  }else{
    pos.xy+=.0035*vec2(sin(t*.38),cos(t*.42))+p*.006*sin(.41*t);
    illumination=vec3(1.29,1.34,1.5)*(.94+.18*sin(74.*p.x+38.*p.y+2.2*t)+.09*cos(98.*p.y-1.57*t));
  }
  vec2 camera=aim*.116 + vec2(.021*sin(t*.62),.015*cos(t*.73));
  // Focus on the cluster. A stationary pointer leaves a residual breathing motion.
  vec2 projected=(pos.xy*(2.-z)+camera*pos.z)/(2.-pos.z);
  vec2 screen=c+projected*vec2(1./1.688,1.);
  gl_Position=vec4((screen-.5)*vec2(2.,-2.),0.,1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 coord;
in vec3 illumination;
uniform sampler2D plate;
out vec4 colour;
void main(){
  vec4 layer=texture(plate,coord);
  colour=vec4(layer.rgb*illumination,layer.a);
}`;

// Render the same four planes with flat transforms when accelerated WebGL is absent.
function flat(canvas, layers){
  const ctx=canvas.getContext("2d",{alpha:false});
  const w=canvas.width, h=canvas.height;
  return (time,x,y)=>{
    ctx.resetTransform();
    ctx.fillStyle="#08090b";
    ctx.fillRect(0,0,w,h);
    layers.forEach((plane,i)=>{
      const z=[-.33,.14,.42,-.08][i],phase=1.75*i;
      const scale=1+(i===3?.005:.024)*Math.sin(time*.79+phase);
      ctx.save();
      ctx.translate(w/2+h*z*(.067*x+.025*Math.sin(.68*time)),h/2+h*z*(.063*y+.024*Math.cos(time*.81)));
      ctx.scale(scale,scale);
      ctx.rotate((i===3?.004:.023)*Math.sin(.64*time+phase));
      if(i===1||i===3)ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=i===0?1:.9+.1*Math.sin(time*(i===3?2:.75)+phase);
      ctx.drawImage(plane,-w*.5,-h*.5);
      ctx.restore();
    });
  };
}

function renderer(canvas, layers){
  const gl = canvas.getContext("webgl2",{alpha:false,antialias:false,depth:false,powerPreference:"low-power"});
  if(!gl) return {name:"canvas",paint:flat(canvas,layers)};
  const program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const grid=[],indices=[],cols=128,rows=76;
  for(let y=0;y<=rows;y++){
    for(let x=0;x<=cols;x++){
      grid.push(x/cols,y/rows);
      const i=y*(cols+1)+x;
      if(x<cols&&y<rows)indices.push(i,i+1,i+cols+1,i+1,i+cols+2,i+cols+1);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(grid),gl.STATIC_DRAW);
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.enableVertexAttribArray(0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  const textures=layers.map(surface=>{
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return tex;
  });
  const uTime=gl.getUniformLocation(program,"time"),uAim=gl.getUniformLocation(program,"aim"),uSheet=gl.getUniformLocation(program,"sheet");
  gl.clearColor(.03,.035,.04,1);
  gl.enable(gl.BLEND);
  canvas.addEventListener("webglcontextlost",()=>self.postMessage({failed:true}));
  return {name:"depth",paint(t,x,y){
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uTime,t);
    gl.uniform2f(uAim,x,y);
    textures.forEach((texture,i)=>{
      gl.uniform1f(uSheet,i);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.blendFunc(gl.ONE,i===2 ? gl.ONE_MINUS_SRC_ALPHA : i===0 ? gl.ZERO : gl.ONE);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    });
  }};
}

let scene, timer, last=0, time=0, x=0, y=0, aimX=0, aimY=0, first=true;
function frame(){
  const now=performance.now();
  const dt=last ? Math.min(.1,(now-last)/1000) : 0;
  time+=dt;
  last=now;
  const follow=1-Math.exp(-4.7*dt);
  x+=follow*(aimX-x);
  y+=follow*(aimY-y);
  scene.paint(time,x,y);
  if(first){
    self.postMessage({ready:scene.name});
    first=false;
  }
  timer=setTimeout(frame,Math.max(0,1000/30-(performance.now()-now)));
}
self.onmessage=({data})=>{
  if(data.canvas){
    const layers=separate(data.source,data.canvas.width,data.canvas.height);
    scene=renderer(data.canvas,layers);
  }
  if(data.x!==undefined){ aimX=data.x; aimY=data.y; }
  if(data.run!==undefined){
    clearTimeout(timer);
    last=0;
    if(data.run)frame();
  }
};
