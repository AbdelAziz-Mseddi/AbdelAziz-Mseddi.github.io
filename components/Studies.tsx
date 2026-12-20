import { ClubEvent } from "./ClubEvent";
import { AuditoDemo } from "./AuditoDemo";
import { Benchmark, Permissions, Railway } from "./Figures";

export const studies = {
  audito: {
    label: "TuniHack 12.0 · Winner",
    action: "Compare versions",
    prompt: "What should we fix before the audit?",
    intro: "We built Audito to help Tunisian teams prepare for an ANCS cybersecurity audit. It maps services, cites the source code behind each finding and ranks fixes by urgency. I built the demo shop and designed our blind evaluation.",
    Demo: AuditoDemo,
    question: "How did Audito perform on unseen projects?",
    insight: "I built 14 synthetic repositories and kept the answer key separate until we froze the evaluation process. Each of Audito’s four modes found all 31 labeled issues. All 34 citations we checked in the AI council’s report were valid.",
    note: "The test gave us a concrete fix, too. Audito treated a one-time backup job as a service that should always be running. We corrected that behavior after the test and kept the original result in the report, including the one false alarm.",
    evidence: "Read the benchmark tables",
    href: "https://github.com/KallelMohamedAmine/Audito/blob/HEAD/benchmark/results/2026-11-28T120552137462Z_unseen_all-modes/tables.md",
    notesId: "benchmark",
    Figure: Benchmark,
  },
  qrail: {
    label: "Vectors in Orbit · Top 11 of 85",
    action: "Delay a train",
    prompt: "Should we hold the next train?",
    intro: "QRail simulates the next 40 minutes on a 50-station railway. Dispatchers can compare three responses to a disruption and see what happens if they wait. I built the first LSTM encoder, training tools and a classifier for eight types of operational conflict.",
    question: "A three-minute wait at North Terminal",
    insight: "The express is due at 08:38. If it arrives 20 minutes late, passengers have two minutes to catch the 09:00 to Cross Station. Allow five minutes to change trains and that departure moves to 09:03. The 09:07 to Forest Station can still leave on time.",
    note: "Forest Station has ten direct links. Local Stop A has one. The same incident can play out differently at each. Our prototype searches over 800 simulated incidents in Qdrant. My classifier combines the incident description, track layout and recent activity to flag potential conflicts.",
    evidence: "See my conflict classifier",
    href: "https://github.com/nourchachia/QRail/commit/5a91c71f737ba5a885ef8ef61a0e64ddc8762e4d",
    Figure: Railway,
  },
  insativity: {
    label: "INSAT · Campus events",
    action: "Follow an event",
    prompt: "One calendar, many clubs.",
    intro: "We built a shared calendar for INSAT. Students can find a workshop, check which club is running it and leave feedback afterwards. I built the club dashboard and moved club and event records from JSON files to PostgreSQL on Supabase.",
    question: "Who gets to edit the calendar?",
    insight: "A robotics club moderator should be able to update their own workshop while browsing another club’s talks as a student. In the PHP version, I added a moderator role and checked which club owns the event on every edit.",
    note: "The dashboard shows the controls each person can use. The server checks the same boundary even when a request comes directly to the API. A moderator editing another club’s event gets a 403. Administrators can edit across clubs and approve publication.",
    evidence: "See the PHP permission changes",
    href: "https://github.com/AbdelAziz-Mseddi/Web-Dev-Project/commit/49c4b27a41b24b4c03f1702e808596abe6ab341b",
    Demo: ClubEvent,
    notesId: "permissions",
    Figure: Permissions,
  },
} as const;

export function getStudy(id: string) {
  return Object.hasOwn(studies, id) ? studies[id as keyof typeof studies] : undefined;
}
