"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import photo from "../public/portrait.jpg";

// A static import gives each photograph its own URL, even when a preview port is reused.
// A square in source pixels shared by the photo, engraving and hover window.
const crop = { x: 257, y: 394, side: 862 };
const photographStyle = {
  width: (photo.width / crop.side * 100) + "%",
  height: (photo.height / crop.side * 100) + "%",
  left: (-crop.x / crop.side * 100) + "%",
  top: (-crop.y / crop.side * 100) + "%",
};

// Drawn in the same 594-unit space as the study for the plate.
function Inscription() {
  return (
    <svg viewBox="0 0 594 594" className="inscription" aria-hidden="true">
      <g transform="translate(187 463) rotate(-9)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path strokeWidth="2.35" d="M-3 8Q-6 5 1 3Q14 0 35 2C29 8 6 22 0 31C12 25 18 26 32 30Q40 32 45 29
          M41 12C37 17 27 33 44 20L49 16M45 5l1 -2
          M47 16Q56 10 63 12L45 26Q52 24 60 26Q64 27 70 20
          M78 12C70 7 59 31 72 25C82 20 81 10 77 13Q74 20 86 14
          M89 12Q75 40 101 13Q91 36 116 19"/>
        <path strokeWidth="1.15" d="M14 38C32 34 71 33 98 35M4 30Q12 24 33 4M106 35h2"/>
      </g>
    </svg>
  );
}

export function Portrait() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [original, setOriginal] = useState(false);
  const [printed, setPrinted] = useState(false);
  const photoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const source = photoRef.current!;
    let active = true;
    let worker: Worker | undefined;
    async function draw() {
      try {
        await source.decode();
        if (!active || !window.OffscreenCanvas || !window.Worker) return;
        const image = await createImageBitmap(source, crop.x, crop.y, crop.side, crop.side);
        if (!active) return image.close();
        worker = new Worker("/engraving.js");
        worker.onmessage = ({ data }) => {
          const screen = canvas.current?.getContext("2d");
          if (active && screen) {
            // Filter fine cuts at device resolution before the browser scales the disc.
            const width = screen.canvas.clientWidth;
            const size = width >= 350 ? data.width : Math.min(data.width, Math.max(196, Math.round(width * devicePixelRatio)));
            screen.canvas.width = screen.canvas.height = size;
            screen.imageSmoothingQuality = "high";
            screen.drawImage(data, 0, 0, size, size);
            setPrinted(true);
          }
          data.close();
          worker?.terminate();
        };
        worker.onerror = () => worker?.terminate();
        worker.postMessage({ image, size: 960, compact: (canvas.current?.clientWidth ?? 480) < 350 }, [image]);
      } catch {
        // The native photograph is already in the disc.
        worker?.terminate();
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void draw();
    }, {rootMargin:"520px"});
    observer.observe(source);
    return () => { active = false; observer.disconnect(); worker?.terminate(); };
  }, []);

  return (
    <figure className="orbit-portrait">
      <button type="button" id="portrait-view" disabled={!printed}
        aria-labelledby={printed ? "portrait-action" : undefined}
        className={"portrait-disc" + (original ? " is-photo" : "")}
        onClick={event => {
          delete event.currentTarget.dataset.peek;
          setOriginal(value => !value);
        }}
        onPointerLeave={event => { delete event.currentTarget.dataset.peek; }}
        onPointerMove={event => {
          if (!printed || original || event.pointerType !== "mouse") return;
          const disc = event.currentTarget;
          const rect = disc.getBoundingClientRect();
          disc.style.setProperty("--dx", event.clientX - rect.left + "px");
          disc.style.setProperty("--dy", event.clientY - rect.top + "px");
          disc.toggleAttribute("data-peek", true);
        }}>
        <Image unoptimized src={photo} style={photographStyle}
          alt="AbdelAziz Mseddi in a black jacket, looking to the side"
          ref={photoRef} />
        <canvas className={printed ? "inked" : ""} ref={canvas} width={960} height={960} aria-hidden="true" />
        {printed && <Inscription />}
        <span className="contact-print" aria-hidden="true">
          <Image unoptimized src={photo}
            style={photographStyle} alt="" />
        </span>
      </button>
      <svg className="astrolabe" viewBox="0 0 600 600" fill="none" aria-hidden="true">
        <defs>
          <clipPath id="orbit-ends">
            <path clipRule="evenodd" d="M-40 -40H640V640H-40Z M540 300a240 240 0 1 0 -480 0a240 240 0 1 0 480 0Z"/>
          </clipPath>
          <path id="nameplate" d="M300,300 m-262,0 a262,262 0 1,1 524,0 a262,262 0 1,1 -524,0"/>
        </defs>
        <circle cx="300" cy="300" r="247" stroke="#ffa866" strokeOpacity=".6" />
        <circle cx="300" cy="300" r="254" stroke="#fec89d" strokeWidth="5" strokeDasharray=".8 3.2" pathLength="1440" opacity=".7"/>
        <circle cx="300" cy="300" r="283" stroke="#ffd1a9" strokeWidth=".6" strokeOpacity=".22" />
        <text fill="#ffcb9f" letterSpacing="2.6" fontSize="12">
          <textPath href="#nameplate" startOffset="4%">ABDELAZIZ MSEDDI</textPath>
          <textPath href="#nameplate" startOffset="54%">TUNIS, TUNISIA</textPath>
        </text>
        <g transform="rotate(-23,300,300)">
          <path d="M -12 300 A 312 83 0 0 1 52 250 M 548 250 A 312 83 0 0 1 612 300" stroke="#ffe7d1" opacity=".6" />
          <path clipPath="url(#orbit-ends)" d="M -12 300 A 312 83 0 0 0 612 300" stroke="#ffcfaa" opacity=".54" />
          <circle cx="583" cy="335" r="9" fill="#ffb77e"/>
          <circle cx="583" cy="335" r="17" stroke="#ffae6a" opacity=".45"/>
        </g>
        <path d="M300 2v25 M300 573v25 M2 300h25 M573 300h25" stroke="#fdc98c"/>
        <path d="M506 51l3 14 14 3-14 3-3 14-3-14-14-3 14-3Z" fill="#ffcca3" />
      </svg>
      {printed && (
        <figcaption>
          <label id="portrait-action" htmlFor="portrait-view">
            {original ? "Show engraving" : "See photograph"} <span aria-hidden="true">↔</span>
          </label>
        </figcaption>
      )}
    </figure>
  );
}
