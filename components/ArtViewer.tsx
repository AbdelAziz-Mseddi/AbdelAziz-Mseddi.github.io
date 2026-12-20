import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { modelCaptions } from "./models/captions";
import { bindControls, type View } from "./models/controls";
import type { ModelId } from "./models/scene";

type Artwork = { id: ModelId; title: string; src: string; alt: string };

export function ArtViewer({ children, ...art }: Artwork & { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <div className="project-plate">
      <button type="button" className="plate-open" aria-label={`Explore in 3D — ${art.title}`}
        aria-haspopup="dialog"
        onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
        {children}
        <span className="plate-action">Explore in 3D <span className="plate-plus" aria-hidden="true">+</span></span>
      </button>
      <dialog className="plate-view" ref={dialog} closedby="any" aria-label={`${art.title} illustration`}
        onClose={event => { if (!event.currentTarget.open) setOpen(false); }}>
        {open && <Viewer {...art} close={() => dialog.current?.close()}/>}
      </dialog>
    </div>
  );
}

function Viewer({id, title, src, alt, close}: Artwork & {close: () => void}) {
  const [print, setPrint] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [ready, setReady] = useState(false);
  const [about, setAbout] = useState(false);
  const [zoom, setZoom] = useState(1);
  const reduced = useReducedMotion();
  const [rotationChoice, setRotationChoice] = useState<boolean>();
  const spinning = !about && (rotationChoice ?? !reduced);
  const spinLabel = spinning ? "Pause automatic rotation" : "Start automatic rotation";
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useRef<View | null>(null);

  useEffect(() => {
    const surface = stage.current!;
    const screen = canvas.current;
    let alive = true;
    let scene: ReturnType<typeof import("./models/scene").makeScene> = null;

    function fallback() {
      if (!alive) return;
      setAbout(false);
      setUnavailable(true);
      setPrint(true);
    }
    async function load() {
      try {
        if (!print && screen) {
          const { makeScene } = await import("./models/scene");
          if (!alive) return;
          scene = makeScene(screen, id);
          if (!scene) return fallback();
          screen.addEventListener("webglcontextlost", fallback);
        }
        camera.current = bindControls(surface, scene, factor => {
          setZoom(factor);
          if (scene && factor > 1) setRotationChoice(false);
        });
      } catch (error) {
        if (print) throw error;
        return fallback();
      }
      setReady(true);
      setZoom(1);
      surface.focus({preventScroll: true});
    }
    void load();
    return () => {
      alive = false;
      camera.current?.dispose();
      camera.current = null;
      screen?.removeEventListener("webglcontextlost", fallback);
      scene?.dispose();
    };
  }, [id, print]);

  useEffect(() => {
    if (ready && !print) camera.current?.setMotion(spinning, reduced || about);
  }, [about, print, ready, reduced, spinning]);

  useEffect(() => {
    if (!about) return;
    const dialog = stage.current!.closest("dialog")!;
    function dismissNote(event: Event) {
      event.preventDefault();
      setAbout(false);
    }
    dialog.addEventListener("cancel", dismissNote);
    return () => dialog.removeEventListener("cancel", dismissNote);
  }, [about]);

  function switchMode(next: boolean) {
    if (next === print) return;
    setAbout(false);
    setReady(false);
    setPrint(next);
  }
  const ico = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg>;
  return (
    <>
      <div className="plate-head">
        <p>{title}</p>
        {unavailable ? <small role="status">3D unavailable</small> :
          <div role="group" aria-label="Artwork view">
            <button type="button" aria-pressed={!print} onClick={() => switchMode(false)}>3D<span> model</span></button>
            <button type="button" aria-pressed={print} onClick={() => switchMode(true)}>Print</button>
          </div>}
        <button type="button" className="plate-close" aria-label="Close illustration" onClick={close}>
          {ico("M5 5l14 14M19 5 5 19")}
        </button>
      </div>
      <div ref={stage} className="plate-stage" tabIndex={0} role="group" aria-label={alt}
        aria-describedby="art-help" aria-busy={!ready} data-mode={print ? "print" : "model"}>
        {print ? <Image src={src} alt="" unoptimized width={1600} height={1280} draggable={false}/> :
          <>
            <div className="plate-dial" aria-hidden="true" />
            <canvas ref={canvas} aria-hidden="true"/>
            {!ready && <span role="status">Loading 3D model…</span>}
          </>}
      </div>
      {!print && <p id="art-caption" className="plate-caption" aria-live="polite">{about && modelCaptions[id]}</p>}
      <div className="plate-foot">
        <div className="plate-guide">
          {!print && <button type="button" className="plate-about" disabled={!ready}
            aria-expanded={about} aria-controls="art-caption" onClick={() => setAbout(!about)}>
            About this model {ico(about ? "M5 9l7 7 7-7" : "M5 15l7-7 7 7")}
          </button>}
          <p id="art-help">
            {print ? "Drag to pan" : "Drag to rotate"} <span aria-hidden="true">·</span> Scroll or pinch to zoom
            <span className="sr-only">Use the arrow keys, plus or minus. Shift and drag to pan. Home resets the view.</span>
          </p>
        </div>
        <div role="group" aria-label="Artwork controls">
          {!print && <>
            <button type="button" aria-label="Rotate left" title="Rotate left" disabled={!ready} onClick={() => camera.current?.turn(-Math.PI/6, 0)}>
              {ico("M7 6 3 10l4 4M3 10h12a5 5 0 0 1 0 10h-4")}
            </button>
            <button type="button" className="plate-spin" aria-label={spinLabel} title={spinLabel}
              disabled={!ready} onClick={() => { setAbout(false); setRotationChoice(!spinning); }}>
              {ico(spinning ? "M7 5h3v14H7zM14 5h3v14h-3z" : "M7 4l13 8-13 8z")}
            </button>
            <button type="button" aria-label="Rotate right" title="Rotate right" disabled={!ready} onClick={() => camera.current?.turn(Math.PI/6, 0)}>
              {ico("m17 6 4 4-4 4m4-4H9a5 5 0 0 0 0 10h4")}
            </button>
          </>}
          <button type="button" aria-label="Zoom out" disabled={!ready || zoom <= (print ? 1 : .6)} onClick={() => camera.current?.magnify(.8)}>
            {ico("M5 12h14")}
          </button>
          <output aria-label="Magnification">{Math.round(100*zoom)}%</output>
          <button type="button" aria-label="Zoom in" disabled={!ready || zoom >= 4} onClick={() => camera.current?.magnify(1.25)}>
            {ico("M5 12h14M12 5v14")}
          </button>
          <button type="button" aria-label="Reset view" title="Reset view" disabled={!ready} onClick={() => camera.current?.reset()}>
            {ico("M3 4v6h6M3.4 10a9 9 0 1 1 1 7")}
          </button>
        </div>
      </div>
    </>
  );
}
