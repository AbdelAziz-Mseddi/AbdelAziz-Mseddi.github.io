import { campus } from "./Campus";
import { playlist } from "./Playlist";
import { review } from "./Review";
import { signals } from "./Signals";
import { structure } from "./Structure";
import type { PlateId } from "./Plate";

const folios = { ...campus, ...playlist, ...review, ...signals, ...structure };

const actions: Record<PlateId, string> = {
  "logz-fraudec": "Compare the clocks",
  "cr3m3-brul33": "Measure a pulse",
  "tutoring-manager": "Move the clock",
  lumen: "Compare the signals",
  "sockets-tp": "Inspect the reads",
  "driveguard-ai": "Replay the drive",
  "pharmacy-management": "Log a delivery",
  devify: "Trace a comment",
  drose: "Compare the queues",
  "campus-connect": "Try the last dock",
};

export function getFolio(id: string) {
  if (!Object.hasOwn(folios, id)) return;
  const key = id as keyof typeof folios;
  return { id: key, action: actions[key], ...folios[key] };
}
