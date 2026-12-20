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

function frameNumber(value: number) {
  return String(value).padStart(2, "0");
}

export function Gallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(3);
  const frame = frames[index];

  function select(position: number) {
    const next = (position + frames.length) % frames.length;
    setIndex(next);
    if (strip.current?.contains(document.activeElement)) {
      strip.current.querySelectorAll("button")[next].focus({ preventScroll: true });
    }
  }

  function navigate(event: React.KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowLeft") select(index - 1);
    else if (event.key === "ArrowRight") select(index + 1);
    else if (!dialog.current?.open && !strip.current?.contains(event.target as Node)) return;
    else if (event.key === "Home") select(0);
    else if (event.key === "End") select(frames.length - 1);
    else return;
    event.preventDefault();
  }

  const swipe = {
    onTouchStart(event: React.TouchEvent) {
      const touch = event.touches[0];
      start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchCancel() { start.current = null; },
    onTouchEnd(event: React.TouchEvent) {
      if (!start.current) return;
      const { clientX, clientY } = event.changedTouches[0];
      const dx = clientX - start.current.x;
      const dy = clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) <= Math.max(40, Math.abs(dy) * 1.6)) return;
      // Suppress the tap synthesized after a horizontal swipe.
      if (event.cancelable) event.preventDefault();
      select(index + (dx < 0 ? 1 : -1));
    },
  };

  const print = frames.map((photo, position) => (
    <Image key={photo.src} src={photo.src} width={1536} height={2048} unoptimized
      alt={photo.caption} aria-hidden={position !== index} draggable={false} />
  ));
  const count = <span className="frame-count">{frameNumber(index + 1)} / {frameNumber(frames.length)}</span>;
  const song = (
    <a className="needle-link" href={`https://open.spotify.com/track/${frame.trackId}`}
      target="_blank" rel="noreferrer">
      <span aria-hidden="true">♫</span> {frame.title} · {frame.artist}
      <span className="sr-only"> on Spotify, opens in a new tab</span> <span aria-hidden="true">↗</span>
    </a>
  );
  const previous = <button type="button" aria-label="Previous frame" onClick={() => select(index - 1)}>←</button>;
  const next = <button type="button" aria-label="Next frame" onClick={() => select(index + 1)}>→</button>;

  return (
    <section id="gallery" className="reel" aria-labelledby="reel-heading"
      aria-roledescription="carousel" onKeyDown={navigate}>
      <div className="wash" style={{ backgroundImage: `url(${frame.src})` }} aria-hidden="true" />
      <div className="shell chapter reel-inner">
        <div className="reel-head">
          <p className="eyeline">04 / Photographs</p>
          <h2 id="reel-heading">After hours.</h2>
          <p>Six photographs I took and the songs I’d play with them.</p>
        </div>
        <button type="button" className="still" aria-label={`Enlarge ${frame.caption}`} aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()} {...swipe}>
          {print}
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7" />
          </svg>
        </button>
        <div className="reel-info">
          <div className="film-nav">{previous}{count}{next}</div>
          <div aria-live="polite" aria-atomic="true">
            <span className="sr-only">Photograph {index + 1} of {frames.length}</span>
            <h3>{frame.caption}</h3>
            {song}
          </div>
          <div className="film-strip" role="group" aria-label="Photographs" ref={strip}>
            {frames.map((photo, position) => (
              <button type="button" key={photo.src} aria-pressed={position === index}
                tabIndex={position === index ? 0 : -1} onClick={() => select(position)}>
                <Image src={photo.src} width={90} height={120} unoptimized alt={photo.caption} />
                <span aria-hidden="true">{frameNumber(position + 1)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <dialog ref={dialog} aria-label="Photo viewer" className="viewer" closedby="any">
        <div className="viewer-head">
          {count}
          <button type="button" className="close-study" aria-label="Close photograph"
            onClick={() => dialog.current?.close()}>×</button>
        </div>
        <div className="viewer-print" {...swipe}>{print}</div>
        <div className="viewer-controls">
          {previous}
          <div aria-live="polite" aria-atomic="true"><p>{frame.caption}</p>{song}</div>
          {next}
        </div>
      </dialog>
    </section>
  );
}
