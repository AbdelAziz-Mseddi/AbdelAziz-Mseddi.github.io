import { campus } from "./Campus";
import { playlist } from "./Playlist";
import { review } from "./Review";
import { signals } from "./Signals";
import { structure } from "./Structure";
import type { PlateId } from "./Plate";

const folios = { ...campus, ...playlist, ...review, ...signals, ...structure };

const actions: Record<PlateId, string> = {
  "logz-fraudec": "Inspect a claim",
  "cr3m3-brul33": "Measure a pulse",
  "tutoring-manager": "Book a lesson",
  lumen: "Compare the signals",
  "sockets-tp": "Replay the test",
  "driveguard-ai": "Test a score",
  "pharmacy-management": "Compare orders",
  devify: "Rank reviewers",
  drose: "Compare the queues",
  "campus-connect": "Follow a ride",
};

export function getFolio(id: string) {
  if (!Object.hasOwn(folios, id)) return;
  const key = id as keyof typeof folios;
  return { id: key, action: actions[key], ...folios[key] };
}
