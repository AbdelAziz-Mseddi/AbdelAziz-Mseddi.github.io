import { Benchmark, Permissions, Railway } from "./Figures";

export const studies = {
  audito: {
    label: "TuniHack 12.0 · Winner",
    action: "Compare audit runs",
    prompt: "One false alarm survived every run.",
    intro: "Our team built Audito to help Tunisian software teams prepare for security audits. I wrote 14 synthetic repositories, hid the labels and tested what language models added to our rules.",
    question: "What did 96 model calls change?",
    insight: "The detectors found all 31 labeled issues in a median of 0.134 seconds per repository. With a council of models reviewing the evidence, the median rose to 215.862 seconds. All four modes returned the same findings.",
    note: "In repository 07, the rules treated a one-shot backup job as a service that should always be running. The council kept that alert. It was the only false alarm, but it put us over our 15% target. With just five hardened repositories, one mistake moves the rate by 20 percentage points. I’d want a larger sample before generalizing.",
    evidence: "Read the benchmark tables",
    href: "https://github.com/KallelMohamedAmine/Audito/blob/HEAD/benchmark/results/2026-11-28T120552137462Z_unseen_all-modes/tables.md",
    Figure: Benchmark,
  },
  qrail: {
    label: "Vectors in Orbit · Top 11 of 85",
    action: "Delay a train",
    prompt: "Where does the delay go next?",
    intro: "I trained models to predict how a delay spreads between stations. In our prototype, dispatchers can compare three responses to a disruption and see what happens if they wait.",
    question: "Which connections have to wait?",
    insight: "At North Terminal, passengers normally have 22 minutes to change from the express to the train for Cross Station. A 20-minute delay leaves them just two. If we allow five minutes for the transfer, that train has to wait three minutes. The train to Forest Station can still leave on time.",
    note: "That simple timing rule illustrates why I trained the graph and time-series models together. The network tells us which stations connect. The timetable tells us when those links matter. I built the first LSTM encoder, added a classifier to flag conflicting responses and wrote a tool to check predictions against historical incidents.",
    evidence: "See the synthetic timetable",
    href: "https://github.com/nourchachia/QRail/blob/37ad42a815ce1c7baf0d23a37b6cda1084128914/data/network/timetable.json",
    Figure: Railway,
  },
  insativity: {
    label: "INSAT · Campus events",
    action: "Test permissions",
    prompt: "One calendar, many clubs.",
    intro: "A club moderator can organize a talk and attend another club’s workshop. I built the permissions that let them reschedule the talk while keeping the workshop off limits.",
    question: "Whose event is it?",
    insight: "The dashboard shows moderators the events they can edit. A request can also reach the server directly, so I made the PHP handler look up the club that owns the event before it reads the proposed changes.",
    note: "If the clubs don’t match, the server returns 403 and leaves the event untouched. An administrator can edit any event and has the final say on publication. I also moved the events module to Supabase and integrated the Symfony rewrite.",
    evidence: "See the PHP permission changes",
    href: "https://github.com/AbdelAziz-Mseddi/Web-Dev-Project/commit/49c4b27a41b24b4c03f1702e808596abe6ab341b",
    Figure: Permissions,
  },
};

export function getStudy(id: string) {
  return Object.hasOwn(studies, id) ? studies[id as keyof typeof studies] : undefined;
}
