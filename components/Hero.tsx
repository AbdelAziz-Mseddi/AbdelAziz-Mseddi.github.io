"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LightPath } from "./LightPath";
import { Accretion, Playback } from "./Accretion";
import { useReducedMotion } from "@/lib/useReducedMotion";

const views = [6, 15, 29, 52, 82];
const time = new Intl.DateTimeFormat("en-GB", {timeZone: "Africa/Tunis", timeStyle: "medium"});

function TunisTime() {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    function tick() { setCurrent(time.format(new Date())); }
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);
  return <span className="clock"><b /> Tunis, TN <span>/</span> {current || "––:––:––"}</span>;
}

function Sky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const sky = canvas.current!;
    function paint() {
      const density = Math.min(2, window.devicePixelRatio || 1);
      const width = sky.clientWidth, height = sky.clientHeight;
      sky.width = Math.round(width * density);
      sky.height = Math.round(height * density);
      const brush = sky.getContext("2d");
      if (!brush) return;
      brush.scale(density, density);
      let seed = 2001;
      const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
      for (let index = 0; index < width * height / 734; index++) {
        const left = random() * width;
        const top = random() * height;
        const intensity = random() ** 5;
        brush.fillStyle = random() > .7 ? "#ffd6b4" : "#dce6ff";
        brush.globalAlpha = (.18 + intensity * .72) * (left < width * .44 ? .65 : 1);
        const radius = .3 + random() * .45 + intensity * .42;
        brush.beginPath();
        brush.arc(left, top, radius, 0, Math.PI * 2);
        brush.fill();
        if (intensity > .965 && radius > .86) {
          brush.globalAlpha *= .65;
          brush.fillRect(left - 3.7, top - .25, 7.4, .5);
          brush.fillRect(left - .25, top - 3.7, .5, 7.4);
        }
      }
    }
    const observer = new ResizeObserver(paint);
    observer.observe(sky);
    return () => observer.disconnect();
  }, []);
  return <canvas className="sky" ref={canvas} aria-hidden="true" />;
}

export function Hero() {
  const lens = useRef<HTMLDialogElement>(null);
  const [angle, setAngle] = useState(6);
  const [roll, setRoll] = useState(-14);
  const [exploring, setExploring] = useState(false);
  const [trace, setTrace] = useState(false);
  const reduced = useReducedMotion();
  const [motion, setMotion] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const [tracking, setTracking] = useState(false);
  const [speed, setSpeed] = useState(1);
  const playing = !failed && (motion ?? !reduced);
  const stop = useCallback(() => {setFailed(true); setTracking(false);}, []);
  const playback = !failed && <Playback playing={playing} toggle={() => setMotion(!playing)} />;
  function begin() {
    setTrace(false);
    setExploring(true);
    lens.current?.showModal();
  }
  return (
    <section className="horizon" id="top" aria-labelledby="name">
      <Sky />
      <div className="haze" />
      <button className="gravity" onClick={begin} aria-label="Explore the black hole visualization"
        onPointerMove={event => {
          if (event.pointerType !== "mouse") return;
          const area = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--shift", ((event.clientY - area.top) / area.height - .5) * 3 + "deg");
        }}
        onPointerLeave={event => event.currentTarget.style.removeProperty("--shift")}>
        <Accretion angle={angle} roll={roll} playing={playing} active={!exploring} failed={stop} />
        <svg className="focus-ring" viewBox="0 0 600 600" fill="none" aria-hidden="true">
          <circle cx="300" cy="300" r="274" stroke="currentColor" strokeWidth="5" pathLength="720" strokeDasharray=".44 3.56"/>
          <circle cx="300" cy="300" r="274" stroke="currentColor" strokeWidth="13" pathLength="720" strokeDasharray=".65 29.35"/>
          <g stroke="currentColor" strokeWidth=".85">
            <path d="M300 6v45 M300 549v45 M6 300h45 M549 300h45"/>
            <circle cx="300" cy="300" r="252" opacity=".4"/>
          </g>
          <g transform={"rotate(" + roll + " 300 300)"}>
            <path d="M12 300h56M532 300h56" stroke="#ffc78f" strokeWidth="2"/>
            <circle cx="574" cy="300" r="5.5" fill="#ffc78f"/>
          </g>
        </svg>
      </button>
      <div className="shell introduction">
        <div className="copy">
          <div className="technical"><span className="spark" aria-hidden="true">✳</span> AI Engineer <span className="slash">/</span> Software Engineering Student</div>
          <h1 id="name">Abdel<span className="cap">A</span>ziz<br />Mseddi<span>.</span></h1>
          <p>I’m a part-time AI engineer at <strong>Rém Data &amp; AI</strong>.<br className="role-break"/> I study software engineering at <strong>INSAT</strong> in Tunis.</p>
          <div className="actions">
            <a className="solid" href="#work">Selected work <span aria-hidden="true">↓</span></a>
            <a className="external" href="https://github.com/AbdelAziz-Mseddi" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>
      <div className="shell console">
        <TunisTime />
        <div className="flow-tools">
        {playback}
        <button type="button" onClick={begin} className="tool">
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
            <circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="11.5" ry="3" transform="rotate(-30 12 12)" />
          </svg>
          Lens study <span>+</span>
        </button>
        </div>
      </div>
      <dialog ref={lens} className="lens" onClose={() => setExploring(false)} aria-labelledby="lens-title">
        <div className="study-mode">
          <button aria-pressed={!trace} onClick={() => setTrace(false)}>Observe</button>
          <button aria-pressed={trace} onClick={() => setTrace(true)}>Trace a ray</button>
          <button className="close-study" aria-label="Close lens study" onClick={() => lens.current?.close()}>×</button>
        </div>
        <div className="instruments">
          {trace ? <LightPath /> : <>
          <div className="preview-disk">
            {exploring && <Accretion angle={angle} roll={roll} playing={playing} active speed={speed} flare={tracking} pause={() => setMotion(false)} failed={stop} />}
            <div className="lens-playback">
              {playback}
              {!failed && [.25,1,2].map(rate => <button key={rate} aria-pressed={rate === speed} onClick={() => setSpeed(rate)}>{rate}×</button>)}
            </div>
          </div>
          <div className="optics">
            <span className="technical">Light study / 01</span>
            <h2 id="lens-title">{tracking ? "One orbit." : "One disk, two sides."}</h2>
            <p>{tracking ? "Drag the orbit slider to freeze the flare. Look for a second image of the same light below the shadow. Try 82° for a nearly face-on view." : "The arch above the shadow is the far side of the same disk. Gravity bends that light back into view."}</p>
            {!failed && <button type="button" className="track" aria-pressed={tracking} onClick={() => setTracking(!tracking)}>{tracking ? "Return to full disk" : "Follow one flare"} →</button>}
            <label>View above disk <output>{angle}°</output>
              <input type="range" aria-label="View above disk" aria-valuetext={angle + " degrees"} min="0" max="4" value={views.indexOf(angle)} onChange={event => setAngle(views[Number(event.target.value)])} />
            </label>
            <label>Camera roll <output>{roll}°</output>
              <input type="range" aria-label="Camera roll" aria-valuetext={roll + " degrees"} min="-90" max="90" value={roll} onChange={event => setRoll(Number(event.target.value))} />
            </label>
            <button onClick={() => {setRoll(-14); setAngle(6); setSpeed(1); setTracking(false);}}>Reset view ↺</button>
            <p className="aside">Numerical light paths around a non-rotating black hole. Plasma, color and time are illustrative.</p>
          </div>
          </>}
        </div>
      </dialog>
    </section>
  );
}
