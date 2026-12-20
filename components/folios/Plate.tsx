import Image from "next/image";
import { ArtViewer } from "../ArtViewer";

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
  const src = `/plates/${id}.webp`;
  return (
    <ArtViewer id={id} src={src} alt={alt} title={title}>
      <Image src={src} alt={alt} width={1600} height={1280} unoptimized draggable={false} loading="eager" />
      <svg viewBox="0 0 800 640" aria-hidden="true">
        <path pathLength="1" d={trace} transform={transform} />
      </svg>
    </ArtViewer>
  );
}
