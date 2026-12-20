"use client";

import Image from "next/image";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { suspendMain } from "@/lib/audio/mainTrack";
import { GalleryPlayer, Vinyl } from "./GalleryPlayer";

// Each cover is the thumbnail_url returned by Spotify oEmbed for this track ID.
const frames = [
  {
    src: "/frames/cat-balcony.jpg",
    caption: "Paw forward, blue sky",
    note: "A paw as big as a face.",
    title: "Stronger",
    artist: "Kanye West",
    trackId: "0j2T0R9dR9qdJYsB7ciXhf",
    cover: "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0226f7f19c7f0381e56156c94a",
  },
  {
    src: "/frames/cat-hallway.jpg",
    caption: "Watching the door",
    note: "One long sock, one short.",
    title: "Runaway",
    artist: "Kanye West",
    trackId: "3DK6m7It6Pw857FcQftMds",
    cover: "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02d9194aa18fa4c9362b47464f",
  },
  {
    src: "/frames/coast-dusk.jpg",
    caption: "Coast road, last light",
    note: "I spot the swimmers last.",
    title: "Nightcall",
    artist: "Kavinsky",
    trackId: "0U0ldCRmgCqhVvD6ksG63j",
    cover: "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02d6d8c2eaa1f9031b62f7a3f7",
  },
  {
    src: "/frames/beach-dusk.jpg",
    caption: "Crescent at dusk",
    note: "All that sky for one sliver.",
    title: "Sea of Dreams",
    artist: "Oberhofer",
    trackId: "1RxdDVp148rnofeCFRqeSG",
    cover: "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e028c71f034556adae8d540c46f",
  },
  {
    src: "/frames/cat-golden-hour.jpg",
    caption: "Golden hour, unbothered",
    note: "I can count every whisker.",
    title: "Salvatore",
    artist: "Lana Del Rey",
    trackId: "21qg0IBZf8R12qHd9A3AA4",
    cover: "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02a3b3f48ca81acacb3ad4ec8a",
  },
  {
    src: "/frames/carport-light.jpg",
    caption: "One light, no reason",
    note: "The roof cups a dot of light.",
    title: "Brain Damage",
    artist: "Pink Floyd",
    trackId: "05uGBKRCuePsf43Hfm0JwX",
    cover: "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02db216ca805faf5fe35df4ee6",
  },
];

function frameNumber(value: number) {
  return String(value).padStart(2, "0");
}

export function Gallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const playOnReadyRef = useRef(true);
  const [{ index, automatic }, setFrame] = useState({ index: 3, automatic: false });
  const [viewing, setViewing] = useState(false);
  const frame = frames[index];
  const nextIndex = (index + 1) % frames.length;

  // Warm just the next label. The current track keeps sole ownership of audio.
  if (viewing) preload(frames[nextIndex].cover, { as: "image", fetchPriority: "low" });

  const advance = useCallback(() => {
    if (dialog.current?.open && playOnReadyRef.current) {
      setFrame({ index: nextIndex, automatic: true });
    }
  }, [nextIndex]);

  function openViewer() {
    // Opening a photo or song opts in for this viewing. Changing frames and
    // retrying the player both carry forward the last play or pause.
    playOnReadyRef.current = true;
    dialog.current?.showModal();
    setViewing(true);
  }

  // Keep a single pause across all the photographs, including while Spotify loads.
  useLayoutEffect(() => {
    if (!viewing) return;
    const viewer = dialog.current;
    const restore = suspendMain(undefined, 220);
    return () => {
      if (viewer?.open) {
        viewer.close();
        setViewing(false);
      }
      // On route exit React can clean up the parent before the iframe.
      queueMicrotask(restore);
    };
  }, [viewing]);

  function select(position: number) {
    const next = (position + frames.length) % frames.length;
    setFrame({ index: next, automatic: false });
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
          <p>Open one of my photos to play its song.</p>
        </div>
        <button type="button" className="still" aria-label={`Enlarge ${frame.caption} and play ${frame.title} by ${frame.artist}`}
          aria-haspopup="dialog" onClick={openViewer} {...swipe}>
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
            <p className="frame-note">{frame.note}</p>
            <button type="button" className="needle-link" aria-haspopup="dialog" onClick={openViewer}>
              <Vinyl cover={frame.cover}/>
              <span><span className="sr-only">Listen to </span>{frame.title} · {frame.artist}</span>
            </button>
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
      <dialog ref={dialog} aria-label="Photo viewer" className="viewer" closedby="any" data-automatic={automatic}
        onClose={event => { if (!event.currentTarget.open) setViewing(false); }}>
        <div className="viewer-head">
          {count}
          <button type="button" className="close-study" aria-label="Close photograph"
            onClick={() => dialog.current?.close()}>×</button>
        </div>
        <div className="viewer-print" {...swipe}>{print}</div>
        <div className="viewer-controls">
          {previous}
          <p aria-live="polite" aria-atomic="true">
            <span className="frame-caption" key={frame.trackId}>
              {frame.caption}
              <span className="frame-note">{frame.note}</span>
              <span className="sr-only"> {frame.title} by {frame.artist}</span>
            </span>
          </p>
          {next}
        </div>
        {viewing && <GalleryPlayer track={frame} playOnReadyRef={playOnReadyRef} onEnded={advance} />}
      </dialog>
    </section>
  );
}
