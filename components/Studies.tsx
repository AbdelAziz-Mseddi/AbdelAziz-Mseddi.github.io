import { Benchmark, Permissions, Railway } from "./Figures";

export const studies = {
  audito: {
    label: "TuniHack 12.0 · Winner",
    prompt: "One false alarm survived every run.",
    intro: "Our team built Audito to help Tunisian software teams prepare for security audits. I designed a blind test to see whether language models could catch issues our rules missed.",
    question: "What did 96 model calls change?",
    insight: "On this test, every mode returned the same 32 findings. The detectors alone found all 31 labeled issues. The council made 96 model calls and raised the same extra alert.",
    note: "I froze the protocol before the final run and kept the labels separate. Five of the 14 synthetic repositories were hardened copies. The extra alert came from one of those five. That put us over our 15% false-alarm target, though a single repository moves the rate by 20 percentage points. I’d want more clean examples before drawing a wider conclusion.",
    evidence: "Read the benchmark tables",
    href: "https://github.com/KallelMohamedAmine/Audito/blob/HEAD/benchmark/results/2026-11-28T120552137462Z_unseen_all-modes/tables.md",
    Figure: Benchmark,
  },
  qrail: {
    label: "Vectors in Orbit · Top 11 of 85",
    prompt: "Where does the delay go next?",
    intro: "A dispatcher can wait or intervene. Our prototype compares three possible responses with what happens if the dispatcher waits. I worked on predicting how the delay would spread.",
    question: "Has the next train already left?",
    insight: "Forest Station has ten direct connections. Local Stop A has one. Even at a busy junction, a delay can only affect a connection if the timing lines up.",
    note: "I built the first LSTM encoder and trained the graph and time-series models together. I also added a classifier to flag conflicting responses and wrote a tool to replay historical incidents so we could check the predictions. The diagram shows the synthetic network we used for testing.",
    evidence: "See the network data",
    href: "https://github.com/nourchachia/QRail/tree/main/data/network",
    Figure: Railway,
  },
  insativity: {
    label: "INSAT · Campus events",
    prompt: "One calendar, many clubs.",
    intro: "The same person can organize a talk for one club and attend a workshop at another. I made that distinction part of the way INSATivity handles event permissions.",
    question: "Who gets to publish an event?",
    insight: "A moderator can write and update events for their own club. An administrator decides what gets published. The dashboard reflects that split, and the server checks it again on each request.",
    note: "In the PHP version I linked moderators to clubs, checked the owner of the event on edits and made the review queue update in place after a decision. I also migrated the events module to Supabase and brought the Symfony rewrite together end to end.",
    evidence: "See the PHP permission changes",
    href: "https://github.com/AbdelAziz-Mseddi/Web-Dev-Project/commit/49c4b27a41b24b4c03f1702e808596abe6ab341b",
    Figure: Permissions,
  },
};

export function getStudy(id: string) {
  return Object.hasOwn(studies, id) ? studies[id as keyof typeof studies] : undefined;
}
