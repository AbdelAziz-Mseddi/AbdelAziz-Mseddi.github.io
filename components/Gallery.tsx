"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const frames = [
  {
    src: "/frames/cat-balcony.jpg",
    caption: "Paw forward, blue sky",
    title: "Stronger",
    artist: "Kanye West",
    trackId: "0j2T0R9dR9qdJYsB7ciXhf",
  },
  {
    src: "/frames/cat-hallway.jpg",
    caption: "Watching the door",
    title: "Runaway",
    artist: "Kanye West",
    trackId: "3DK6m7It6Pw857FcQftMds",
  },
  {
    src: "/frames/coast-dusk.jpg",
    caption: "Coast road, last light",
    title: "Nightcall",
    artist: "Kavinsky",
    trackId: "0U0ldCRmgCqhVvD6ksG63j",
  },
  {
    src: "/frames/beach-dusk.jpg",
    caption: "Crescent at dusk",
    title: "Sea of Dreams",
    artist: "Oberhofer",
    trackId: "1RxdDVp148rnofeCFRqeSG",
  },
  {
    src: "/frames/cat-golden-hour.jpg",
    caption: "Golden hour, unbothered",
    title: "Salvatore",
    artist: "Lana Del Rey",
    trackId: "21qg0IBZf8R12qHd9A3AA4",
  },
  {
    src: "/frames/carport-light.jpg",
    caption: "One light, no reason",
    title: "Brain Damage",
    artist: "Pink Floyd",
    trackId: "05uGBKRCuePsf43Hfm0JwX",
  },
];

export function Gallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<number | null>(null);
  const [index, setIndex] = useState(3);
  const frame = frames[index];
  function move(amount: number) {
    setIndex(previous => (previous + amount + frames.length) % frames.length);
  }
  const swipe={
    onTouchStart:(e: React.TouchEvent)=> {start.current=e.touches[0].clientX;},
    onTouchEnd:(e: React.TouchEvent)=> {
      if(start.current===null)return;
      const dx=e.changedTouches[0].clientX-start.current;
      if(Math.abs(dx)>50)move(dx<0?1:-1);
      start.current=null;
    }
  };
  const song = <a className="needle-link" href={"https://open.spotify.com/track/"+frame.trackId} target="_blank" rel="noreferrer">
    <span aria-hidden="true">♫</span> {frame.title} · {frame.artist} ↗
  </a>;
  return (
    <section id="gallery" className="reel" aria-labelledby="reel-heading" aria-roledescription="carousel" onKeyDown={event=>{
      if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
        event.preventDefault();
        move(event.key==="ArrowLeft"?-1:1);
      }
    }}>
      <div key={frame.src} className="wash" style={{backgroundImage:"url("+frame.src+")"}} aria-hidden="true"/>
      <div className="shell chapter reel-inner">
        <div className="reel-head">
          <p className="eyeline">04 / Photographs</p>
          <h2 id="reel-heading">After hours.</h2>
          <p>Six photographs I took and the songs I’d play with them.</p>
        </div>
        <button type="button" className="still" aria-label={"Enlarge "+frame.caption}
          onClick={()=>dialog.current?.showModal()} {...swipe}>
          <Image key={frame.src} src={frame.src} width={768} height={1024} unoptimized alt={frame.caption}/>
          <span aria-hidden="true">↗</span>
        </button>
        <div className="reel-info">
          <div className="film-nav">
            <button aria-label="Previous frame" onClick={()=>move(-1)}>←</button>
            <span>0{index+1} / 06</span>
            <button aria-label="Next frame" onClick={()=>move(1)}>→</button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <span className="sr-only">Photograph {index+1} of {frames.length}</span>
            <h3>{frame.caption}</h3>
            {song}
          </div>
          <div className="film-strip" role="group" aria-label="Photographs">
            {frames.map((photo, position) => (
              <button type="button" key={photo.src} aria-pressed={position===index} onClick={() => setIndex(position)}>
                <Image src={photo.src} width={90} height={120} unoptimized alt={photo.caption}/>
              </button>
            ))}
          </div>
        </div>
      </div>
      <dialog ref={dialog} aria-label="Photo viewer" className="viewer" {...swipe}>
        <button className="close-study" aria-label="Close photograph" onClick={() => dialog.current?.close()}>×</button>
        <Image key={frame.src} src={frame.src} width={1536} height={2048} unoptimized alt={frame.caption} />
        <div className="viewer-controls">
          <button aria-label="Previous photograph" onClick={() => move(-1)}>←</button>
          <div aria-live="polite"><p>{frame.caption}</p>{song}</div>
          <button aria-label="Next photograph" onClick={() => move(1)}>→</button>
        </div>
      </dialog>
    </section>
  );
}
