"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

type Props = {
  angle: number;
  roll: number;
  playing: boolean;
  active: boolean;
  captures?: number;
  flare?: boolean;
  speed?: number;
  pause?: () => void;
  failed: () => void;
};

export function Accretion({angle, roll, playing, active, captures, flare = false, speed = 1, pause, failed}: Props) {
  const host = useRef<HTMLSpanElement>(null);
  const position = useRef<HTMLInputElement>(null);
  const degrees = useRef<HTMLOutputElement>(null);
  const engine = useRef<Worker | null>(null);
  const lastAngle = useRef(0);
  const visible = useRef(false);
  const settings = useRef({playing, active, speed, flare, angle});

  useEffect(() => {
    const box = host.current!;
    function update() {
      const options = settings.current;
      const inView = options.active && visible.current && !document.hidden;
      if (!inView) {
        engine.current?.postMessage({playing:false});
        return;
      }
      const running = options.playing;
      if (!engine.current && !running && !options.flare) return;
      const changed = options.angle !== lastAngle.current;
      if (changed) box.removeAttribute("data-ready");
      const payload = {
        playing: running, speed: options.speed, flare: options.flare,
        angle: changed ? options.angle : undefined,
      };
      lastAngle.current = options.angle;
      if (engine.current) {
        engine.current.postMessage(payload);
        return;
      }
      const layer = document.createElement("canvas");
      layer.width = Math.min(window.innerWidth < 740 ? 736 : 1152, Math.max(560, Math.round(box.clientWidth / 8) * 8));
      layer.height = layer.width * .75;
      try {
        const screen = layer.transferControlToOffscreen();
        const worker = new Worker("/accretion.js");
        worker.onmessage = ({data}) => {
          if (data.ready && data.angle === lastAngle.current) box.setAttribute("data-ready", "");
          if (data.orbit !== undefined && position.current && degrees.current) {
            position.current.value = String(data.orbit);
            degrees.current.value = String(data.orbit).padStart(3,"0") + "°";
          }
        };
        worker.onerror = () => {
          worker.terminate();
          engine.current = null;
          box.removeAttribute("data-ready");
          layer.remove();
          failed();
        };
        engine.current = worker;
        box.appendChild(layer);
        worker.postMessage({...payload, canvas:screen}, [screen]);
      } catch {
        failed();
      }
    }
    const observer = new IntersectionObserver(entries => {
      visible.current = entries[0].isIntersecting;
      update();
    });
    observer.observe(box);
    document.addEventListener("visibilitychange", update);
    box.addEventListener("flowchange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      box.removeEventListener("flowchange", update);
      engine.current?.terminate();
      engine.current = null;
      lastAngle.current = 0;
      box.querySelector("canvas")?.remove();
    };
  }, [failed]);

  useEffect(() => {
    settings.current = {playing, active, angle, flare, speed};
    host.current!.dispatchEvent(new Event("flowchange"));
  }, [playing, active, angle, flare, speed]);

  useEffect(() => {
    if (captures) engine.current?.postMessage({capture: true});
  }, [captures]);

  return (<>
    <span className={"accretion" + (flare ? " tracking-flare" : "")} ref={host} aria-hidden="true" style={{rotate: roll + "deg"}}>
      <Image alt="" src={"/orbit-" + angle + ".webp"} width={2560} height={1920} unoptimized loading="eager" fetchPriority="high" draggable={false} />
    </span>
    {flare && <label className="orbit-control">
      <span>Orbit</span>
      <input ref={position} type="range" aria-label="Flare position in degrees" min="0" max="359" defaultValue="86"
        onInput={event => {
          pause?.();
          engine.current?.postMessage({playing:false, seek:Number(event.currentTarget.value)});
        }} />
      <output aria-live="off" ref={degrees}>086°</output>
    </label>}
  </>);
}

export function Playback({playing, toggle, subject = "disk motion"}: {playing: boolean; toggle: () => void; subject?: string}) {
  return (
    <button className="flow-switch" type="button" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} ${subject}`}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d={playing ? "M4 3h2.5v10H4ZM9.5 3H12v10H9.5Z" : "M4 2L14 8 4 14Z"} />
      </svg>
      <span>{playing ? "Pause" : "Play"}</span>
    </button>
  );
}
