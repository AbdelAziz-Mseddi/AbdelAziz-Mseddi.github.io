import Image from "next/image";
import { useRef, useState } from "react";

// The glints follow strokes in the matching 800 × 640 drawings in tools/folios.cjs.
const plates = {
  "logz-fraudec": ["A red cross-section passes through a landscape of traces.", "M437 541V199L528 112H620"],
  "cr3m3-brul33": ["An exploded microchip with a pulsing signal on the die.", "M356 230L370 237L395 225L414 234L371 255L392 266L435 244L454 254L429 266L446 275"],
  "tutoring-manager": ["A miniature celestial sphere rises from an open atlas.", "M400 485V304C400 249 485 260 491 181A91 91 0 1 0 309 181"],
  lumen: ["A ray splits into a spectrum inside a glass prism.", "M-50 425L257 326L525 319L607 346L805 308", "rotate(-9 400 320)"],
  "sockets-tp": ["Two wireframe dishes exchange a line of bright packets.", "M63 320H737", "rotate(-16 400 320)"],
  "driveguard-ai": ["A winding highway disappears into a sunset framed by a speedometer.", "M184 426A239 239 0 1 1 616 426"],
  "pharmacy-management": ["Golden beads inside a translucent capsule.", "M82 101V-109Q83 -164 43 -188", "translate(404 318) rotate(37)"],
  devify: ["A branching orbit splits and rejoins around five small planets.", "M311 510C311 411 531 434 531 336V241C531 160 311 210 311 114", "rotate(29 400 320)"],
  drose: ["A copper record with a rosette etched into the label.", "M354 62A256 256 0 1 1 353.99 62"],
  "campus-connect": ["Light arcs over an imagined campus at sunset.", "M169 196Q275 100 381 227Q507 146 633 185"],
} as const;

export type PlateId = keyof typeof plates;

export function Plate({ id, title }: { id: PlateId; title: string }) {
  const [alt, trace, transform] = plates[id];
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLButtonElement>(null);
  const focus = useRef({ x: .5, y: .5 });
  const drag = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  const dragged = useRef(false);
  const [zoom, setZoom] = useState(false);
  const artwork = <Image src={`/plates/${id}.webp`} alt={alt} width={1600} height={1280} unoptimized draggable={false} loading="eager" />;

  function pan(x: number, y: number) {
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    focus.current = { x: clamp(x), y: clamp(y) };
    image.current!.style.setProperty("--focus", `${clamp(x) * 100}% ${clamp(y) * 100}%`);
  }
  function aim(x: number, y: number) {
    const bounds = image.current!.getBoundingClientRect();
    pan((x - bounds.left) / bounds.width, (y - bounds.top) / bounds.height);
  }
  return (
    <div className="project-plate">
      <button type="button" className="plate-open" aria-label={`Enlarge ${title} illustration`}
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {artwork}
        <svg viewBox="0 0 800 640" aria-hidden="true">
          <path pathLength="1" d={trace} transform={transform} />
        </svg>
        <span aria-hidden="true">+</span>
      </button>
      <dialog className="plate-view" ref={dialog} closedby="any" aria-label={`${title} illustration`}
        onClose={() => setZoom(false)}>
        <div>
          <p>{title}</p>
          <button type="button" className="close-study" aria-label="Close illustration"
            onClick={() => dialog.current?.close()}>×</button>
        </div>
        <button ref={image} type="button" className="plate-zoom" aria-label="Magnify illustration" aria-pressed={zoom}
          aria-describedby="pan-help"
          onKeyDown={event => {
            if (!zoom || !event.key.startsWith("Arrow")) return;
            event.preventDefault();
            const dx = event.key === "ArrowLeft" ? -.15 : event.key === "ArrowRight" ? .15 : 0;
            const dy = event.key === "ArrowUp" ? -.15 : event.key === "ArrowDown" ? .15 : 0;
            pan(focus.current.x + dx, focus.current.y + dy);
          }}
          onPointerDown={event => {
            dragged.current = false;
            if (!zoom || event.pointerType === "mouse") return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { ...focus.current, startX: event.clientX, startY: event.clientY };
          }}
          onLostPointerCapture={() => { drag.current = null; }}
          onPointerMove={event => {
            if (!zoom) return;
            if (event.pointerType === "mouse") return aim(event.clientX, event.clientY);
            const start = drag.current;
            if (!start) return;
            const dx = event.clientX - start.startX, dy = event.clientY - start.startY;
            if (Math.hypot(dx, dy) < 5) return;
            dragged.current = true;
            // At 2.25× the excess image spans 1.25 times the viewport.
            pan(start.x - dx / (1.25 * event.currentTarget.clientWidth),
              start.y - dy / (1.25 * event.currentTarget.clientHeight));
          }}
          onClick={event => {
            if (event.detail && dragged.current) return;
            if (event.detail) aim(event.clientX, event.clientY);
            else pan(.5, .5);
            setZoom(!zoom);
          }}>
          {artwork}
        </button>
        <span className="sr-only" id="pan-help">When magnified, drag or use the arrow keys to explore.</span>
      </dialog>
    </div>
  );
}
