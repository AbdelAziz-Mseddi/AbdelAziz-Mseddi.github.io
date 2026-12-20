"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function Contact() {
  const section = useRef<HTMLElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const [play, setPlay] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const moving = play ?? !reduced;

  useEffect(() => {
    const host = section.current!;
    const photo = image.current!;
    const sky = host.querySelector<HTMLElement>(".rosette-sky")!;
    let worker: Worker | undefined;
    let active = true, started = false, inside = false;
    const prefersStill = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      worker?.terminate();
      sky.replaceChildren();
      host.removeAttribute("data-live");
    };
    const fail = () => {
      stop();
      if (active) setFailed(true);
    };
    const visible = () => inside && !document.hidden && host.dataset.motion === "on";
    const update = () => {
      if (visible() && !started) void start();
      worker?.postMessage({ run: visible() });
    };
    async function start() {
      started = true;
      try {
        await photo.decode();
        if (!active) return;
        const layer = document.createElement("canvas");
        const width = Math.round(Math.min(innerWidth <= 740 ? 1220 : 1920, Math.max(photo.clientWidth * Math.min(1.35, devicePixelRatio), 1000)));
        layer.width = width;
        layer.height = Math.round(width * photo.naturalHeight / photo.naturalWidth);
        const canvas = layer.transferControlToOffscreen();
        const source = await createImageBitmap(photo);
        if (!active) return source.close();
        worker = new Worker("/rosette.js");
        worker.onerror = fail;
        worker.onmessage = ({ data }) => {
          if (data.failed) fail();
          if (data.ready && active) {
            host.dataset.live = data.ready;
            sky.appendChild(layer);
          }
        };
        worker.postMessage({ canvas, source, run:visible() }, [canvas, source]);
      } catch { fail(); }
    }
    const observer = new IntersectionObserver(([entry]) => {
      inside = entry.isIntersecting;
      update();
    });
    const reset = () => worker?.postMessage({ x:0, y:0 });
    const aim = (e: PointerEvent) => {
      if (!worker || !visible()) return;
      const rect = sky.getBoundingClientRect();
      const axis = (n:number) => Math.max(-1,Math.min(1,n*3.4));
      worker.postMessage({
        x:axis((e.clientX - rect.left) / rect.width - .5),
        y:axis((e.clientY - rect.top) / rect.height - .5),
      });
    };
    const onPreference = () => setPlay(null);
    observer.observe(host);
    host.addEventListener("motionchange", update);
    host.addEventListener("pointermove", aim, {passive:true});
    host.addEventListener("pointerleave", reset);
    host.addEventListener("pointercancel", reset);
    document.addEventListener("visibilitychange",update);
    prefersStill.addEventListener("change", onPreference);
    return () => {
      active = false;
      observer.disconnect();
      host.removeEventListener("motionchange",update);
      host.removeEventListener("pointermove",aim);
      host.removeEventListener("pointerleave",reset);
      host.removeEventListener("pointercancel",reset);
      document.removeEventListener("visibilitychange",update);
      prefersStill.removeEventListener("change",onPreference);
      stop();
    };
  }, []);

  useEffect(() => { section.current?.dispatchEvent(new Event("motionchange")); }, [moving]);

  return (
    <section ref={section} data-motion={moving ? "on" : "off"} id="contact" className="closing" aria-labelledby="contact-title">
      <figure className="rosette-field">
        <Image ref={image} src="/rosette.webp" width={3591} height={2127} alt="The Rosette Nebula around the young stars of NGC 2244" unoptimized />
        <span className="rosette-sky" aria-hidden="true" />
        <svg viewBox="0 0 820 486" aria-hidden="true" fill="none" stroke="#ffe1bd">
          <g transform="translate(411 234)" strokeWidth=".52">
            <circle r="173" opacity=".32"/>
            <circle r="176" strokeWidth="2.7" strokeDasharray=".45 2.622" opacity=".42"/>
            <circle r="176" strokeWidth="6" strokeDasharray=".55 30.168" opacity=".55"/>
            <path d="M0 -183v16 M0 183v-16 M183 0h-16 M-183 0h16"/>
          </g>
        </svg>
      </figure>
      <div className="shell stellar-contact">
        <div>
          <p className="eyeline">05 / Contact</p>
          <h2 id="contact-title">Get in <br/>touch<span>.</span></h2>
          <a className="email" href="mailto:abdelazizmseddi@gmail.com">abdelazizmseddi@gmail.com <span aria-hidden="true">↗</span></a>
          <div className="outbound">
            <a href="https://github.com/AbdelAziz-Mseddi">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/abdelaziz-mseddi/">LinkedIn ↗</a>
          </div>
        </div>
        <div className="endline">
          <a href="#top" aria-label="Back to top"><span>Back to </span>top ↑</a>
          <div className="rosette-controls">
            {!failed && <button className="sky-play" type="button" onClick={()=>setPlay(!moving)}
              aria-label={moving ? "Pause nebula motion" : "Play nebula motion"}>
              <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true">
                <path d={moving ? "M5 4h3v12H5zM12 4h3v12h-3z" : "M6 3L17 10L6 17Z"} />
              </svg>
            </button>}
            <a className="object-credit" href="https://commons.wikimedia.org/wiki/File:Rosette-nebula-true-colour.png" target="_blank" rel="noreferrer">
              <strong>Rosette Nebula <span>↗</span></strong>
              <small>Monoceros / Photo by Alexpz23</small>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
