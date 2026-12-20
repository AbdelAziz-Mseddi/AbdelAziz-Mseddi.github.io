"use strict";

// The outline is registered to the portrait crop in a 594-unit drawing.
// Paths trace the actual curls, collar, ear and jacket. Keep the rest of the room off the plate.
const silhouette = `
M 60 487 Q 92 445 169 441 L 214 433 Q 214 423 223 412 L 228 403
C 226 395 220 386 220 370 Q 216 342 225 316 L 226 304
Q 219 291 227 277 Q 227 255 235 232
Q 210 226 213 201 Q 209 184 227 177 Q 228 163 247 158
Q 255 156 261 148 Q 271 140 281 146 Q 286 141 292 149
Q 296 135 309 142 Q 327 138 344 149 Q 360 146 369 161
Q 377 172 398 168 L 397 174 L 407 176 L 405 181 Q 409 185 410 192
Q 444 199 435 258 Q 435 281 423 300
C 446 325 418 383 398 364 L 390 390
Q 414 388 442 408 L 463 419 L 467 433 Q 485 439 523 448
L 555 580 L 60 580 Z`;

const clamp = n => Math.min(1, Math.max(0,n));
const smooth = t => (t=clamp(t),t*t*(3-2*t));
const wave = (phase,width) => {
  const d = Math.abs(phase - Math.floor(phase) - .5);
  return smooth((width*.5 - d)*6.4 + .5);
};

function draw(image,size,compact) {
  const canvas = new OffscreenCanvas(size,size);
  const pen = canvas.getContext("2d",{willReadFrequently:true});
  pen.drawImage(image,0,0,size,size);
  image.close();
  const pixels = pen.getImageData(0,0,size,size);
  const rgb = pixels.data;
  const unit = size / 475.2;
  pen.filter = "blur(3px)";
  pen.drawImage(canvas,0,0);
  pen.filter = "none";
  const local = pen.getImageData(0,0,size,size).data;
  pen.setTransform(unit,0,0,unit,-unit*59.4,-unit*59.4);
  pen.fillStyle = "#101013";
  pen.fillRect(0,0,594,594);
  const mask = new Path2D(silhouette);
  const light = pen.createRadialGradient(306,295,35,306,295,238);
  light.addColorStop(0,"#eda565");
  light.addColorStop(.66,"#bd7047");
  light.addColorStop(1,"#63352a");
  pen.fillStyle=light;
  pen.fillRect(0,0,594,594);
  let seed=1889;
  const random = () => (seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  // Two off-centre families of lines, like the curves of a rose engine.
  for(let a=0;a<(compact?55:74);a++){
    pen.beginPath();
    pen.arc(296,285,58+a*(compact?5.3:3.88),0,Math.PI*2);
    pen.strokeStyle=a%8===0?"#f6ba7550":"#170c0b99";
    pen.lineWidth=a%8===0?.72:1.32;
    pen.stroke();
  }
  for(let a=0;a<42;a++){
    pen.beginPath();
    pen.arc(385,367,88+a*7.55,0,Math.PI*2);
    pen.strokeStyle=compact?"#ffddab24":"#ffddab44";
    pen.lineWidth=.6;
    pen.stroke();
  }
  for(let i=0;i<255;i++){
    const x=random()*470+62,y=random()*470+62;
    const r=.28+random()**5*1.1;
    pen.beginPath();
    pen.arc(x,y,r,0,Math.PI*2);
    pen.fillStyle=random()<.45?"#ffe6b9c2":"#241416b0";
    pen.fill();
  }
  for(const [x,y,r] of [[142,285,11],[173,220,4],[469,275,5],[179,354,3],[392,129,4]]){
    pen.save();
    pen.translate(x,y);
    pen.scale(r,r);
    pen.fillStyle="#ffe5b9";
    pen.fill(new Path2D("M0 -1.24 Q.06 -.07 1 0 Q.06 .07 0 1.24 Q-.06 .07 -1 0 Q-.06 -.07 0 -1.24"));
    pen.restore();
  }
  pen.lineJoin="round";
  const rim = pen.createLinearGradient(218,168,401,430);
  rim.addColorStop(0,"#ffbf76a8");
  rim.addColorStop(.42,"#ffcf9080");
  rim.addColorStop(.61,"#c0835344");
  rim.addColorStop(1,"#de975424");
  pen.lineWidth=2.4;
  pen.strokeStyle=rim;
  pen.stroke(mask);
  pen.lineWidth=1.15;
  pen.strokeStyle="#392018";
  pen.stroke(new Path2D(`M213 202Q207 188 225 178 M252 163Q276 125 293 155
     M252 166Q271 133 286 150 M292 148Q304 119 316 148 M294 151Q304 126 325 149
     M312 142Q338 147 355 151M339 152Q369 140 366 166 M402 192Q430 186 437 230`));
  const plate = pen.getImageData(0,0,size,size);
  pen.clearRect(0,0,594,594);
  pen.fillStyle="#fff";
  pen.fill(mask);
  const stencil = pen.getImageData(0,0,size,size).data;
  for(let y=0;y<size;y++){
    const v = y/unit+59.4;
    for(let x=0;x<size;x++){
      const i=(y*size+x)*4;
      const grain=(random()-.5)*18;
      const m=stencil[i+3]/255;
      let red=0,green=0,blue=0;
      if(m){
        const u=x/unit+59.4;
        const L=.32*rgb[i]+.58*rgb[i+1]+.1*rgb[i+2];
        const avg=.32*local[i]+.58*local[i+1]+.1*local[i+2];
        const ear = smooth((u - 370)/36)*smooth((v-260)/50);
        const value = clamp((L - 13 + .94*(L-avg))/216);
        const light = .8*value + .2*smooth(value);
        const skin = smooth((v-208)/48) * smooth((456-v)/55) * smooth((392-u)/32);
        const tone = (.04+.95*light + skin*.062 - .095*ear)*(.98+.03*random());
        const cheek=smooth((v-286)/65)*smooth((402-v)/64);
        const jaw=smooth((v-368)/89);
        const dx=u-299;
        const jitter=.032*Math.sin(v*.67+u*.14) + .078*(random()-.5);
        const hair = 1-smooth((v-185-.003*dx*dx)/44);
        const curl = Math.sin(.095*u+.055*v)+Math.sin(.18*v-.067*u);
        // Short interrupted cuts through the hair, wider curves over the cheek and jaw.
        const contour=v-.16*dx-.0016*dx*dx
          +cheek*8*Math.sin((u-256)*.029)+jaw*(.35*dx+.002*dx*dx)
          +hair*(4*curl+2*Math.sin(u*.135));
        const cuts = wave(contour/(compact?4.8:3.96)+jitter,clamp(tone*1.04));
        const cross = wave((u+.46*v+.002*(v-360)**2)/4.69+jitter,.54+tone);
        const edge=smooth(Math.abs(L-avg)/23);
        const eyes = smooth((v-246)/35)*smooth((320-v)/21);
        const lips = smooth((v-338)/21)*smooth((394-v)/14)*smooth((323-u)/33);
        const weight=(compact?.34:.39)*(1-.63*edge)*(1-.72*eyes-.65*lips)
          *(1-.35*hair-.31*ear)*smooth(tone*5.4)*smooth((1-tone)*5);
        const ink=(1-weight)*tone+weight*(cuts*(.67+.33*cross));
        red=12+241*ink+23*ink*(1-ink);
        green=12+204*ink-73*ink*(1-ink);
        blue=15+153*ink-92*ink*(1-ink);
      }
      const out=plate.data;
      out[i]=out[i]*(1-m)+red*m+grain;
      out[i+1]=out[i+1]*(1-m)+green*m+grain;
      out[i+2]=out[i+2]*(1-m)+blue*m+grain;
    }
  }
  pen.putImageData(plate,0,0);
  return canvas.transferToImageBitmap();
}
self.onmessage=({data})=>{
  const bitmap=draw(data.image,data.size,data.compact);
  self.postMessage(bitmap,[bitmap]);
};
