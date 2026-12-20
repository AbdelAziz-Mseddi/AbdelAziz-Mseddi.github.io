import { useState } from "react";

function LessonClock() {
  const [duration, setDuration] = useState(60);
  const [paid, setPaid] = useState(false);
  const end = 16 * 60 + duration;
  const finish = `${Math.floor(end / 60)}:${String(end % 60).padStart(2, "0")}`;

  return (
    <figure className="experiment">
      <figcaption><span>Algebra lesson</span><small>Example booking</small></figcaption>
      <svg viewBox="0 0 560 260" role="img" aria-label={`A ${duration}-minute session from 16:00 to ${finish}.`}>
        <g transform="translate(280 226)" stroke="currentColor" textAnchor="middle">
          <path d="M-174 0A174 174 0 0 1 174 0H132A132 132 0 0 0-132 0Z" strokeWidth="2"/>
          <path d="M-153 0A153 153 0 0 1 153 0" pathLength="120" strokeWidth="42" strokeDasharray={`${duration} 120`} opacity=".16"/>
          {Array.from({ length: 61 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 3})`}>
              <path d={i % 5 ? "M-178 0h-7" : "M-178 0h-15"} strokeWidth={i % 5 ? 1.5 : 3}/>
              {i * 2 < duration && <path d="M-137 0h-32" strokeOpacity=".55"/>}
            </g>
          ))}
          <g transform="scale(1.15)">
            <text x="-190" y="7">0</text>
            <text x="-134" y="-126">30</text>
            <text y="-177">60</text>
            <text x="134" y="-126">90</text>
            <text x="197" y="7">120</text>
          </g>
          <g transform={`rotate(${duration * 1.5})`}>
            <path d="M-194 0h77" strokeWidth="4"/>
            <circle cx="-153" r="9" fill="currentColor"/>
          </g>
          <path d="M-190 6H190M-178 11H178" strokeOpacity=".5"/>
          <text transform="translate(0 -67) scale(1.15)">Ends at</text>
          <text transform="translate(0 -24) scale(1.55)">{finish}</text>
        </g>
      </svg>
      <label>
        Start 16:00 <span aria-hidden="true">· {duration} min</span>
        <input type="range" min="15" max="120" step="15" value={duration} aria-label="Lesson duration"
          aria-valuetext={`${duration} minutes`} onChange={event => setDuration(event.target.valueAsNumber)}/>
      </label>
      <div className="choices" role="group" aria-label="Payment record">
        <button type="button" aria-pressed={!paid} onClick={() => setPaid(false)}>Lesson only</button>
        <button type="button" aria-pressed={paid} onClick={() => setPaid(true)}>Link payment</button>
      </div>
      <output>Algebra · 16:00–{finish}. {paid ? "Payment 07 is linked to this lesson." : "The lesson can be saved before a payment is recorded."}</output>
    </figure>
  );
}

const orders = [
  { label: "On time", result: "The fifth order arrives as planned. Neither count changes." },
  { label: "Late", result: "The shipment arrives after the due date. The report adds a delay." },
  { label: "Cancelled", result: "The order is cancelled. The pharmacy still needs to source those medicines." },
] as const;

function SupplierTally() {
  const [scenario, setScenario] = useState<(typeof orders)[number]>(orders[1]);
  const record = ["On time", "Cancelled", "Late", "On time", scenario.label];
  const late = record.filter(status => status === "Late").length;
  const cancelled = record.filter(status => status === "Cancelled").length;

  return (
    <figure className="experiment">
      <figcaption><span>Supplier orders</span><small>Illustrative tally</small></figcaption>
      <svg viewBox="0 0 560 260" role="img" aria-label={`Five orders. ${late} late, ${cancelled} cancelled.`}>
        <g stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          {record.map((status, i) => (
            <g key={i} transform={`translate(${72 + i * 104} 0)`}>
              <g strokeDasharray={status === "Cancelled" ? "5 6" : undefined} opacity={status === "Cancelled" ? .55 : 1}>
                <rect x="-25" y="26" width="50" height="22" rx="4"/>
                <path d="M-20 48V59C-20 72-37 68-37 90V174Q-37 186-25 186H25Q37 186 37 174V90C37 68 20 72 20 59V48Z"
                  fill="currentColor" fillOpacity={status === "Cancelled" ? 0 : i === 4 ? .23 : .06}/>
              </g>
              {status === "Cancelled" ? <path d="M-14 112L14 140M14 112L-14 140" strokeWidth="3"/> : <>
                <path d="M-18 37H21" strokeWidth="15" strokeDasharray="2 4"/>
                <path d="M-20 55H20M-37 94H37M-37 158H37M-27 166V171Q-27 176-22 176H-10"/>
                {status === "On time" ? <path d="M-15 125L-5 136L16 114" strokeWidth="5"/> :
                  <><circle cy="126" r="17" strokeWidth="3"/><path d="M0 114V126L9 131" strokeWidth="3"/></>}
              </>}
            </g>
          ))}
          <path d="M14 187H546M24 194H536M280 209V241"/>
        </g>
        <g textAnchor="middle" transform="translate(280 233) scale(1.25)">
          <text x="-107">Late {late}</text>
          <text x="107">Cancelled {cancelled}</text>
        </g>
      </svg>
      <div className="choices" role="group" aria-label="Fifth order">
        {orders.map(item => (
          <button key={item.label} type="button" aria-pressed={scenario === item} onClick={() => setScenario(item)}>
            {item.label}
          </button>
        ))}
      </div>
      <output>{scenario.result}</output>
    </figure>
  );
}

// DEVIFY proposes four weighted terms. Everyone here has active reviews,
// and equal points and badges, so only the two terms shown affect the rank.
const reviewers = [
  { name: "Amal", reviews: 4, rating: 4.9 },
  { name: "Yassine", reviews: 2, rating: 4.7 },
  { name: "Rim", reviews: 1, rating: 4.1 },
];

function ReviewSketch() {
  const [weight, setWeight] = useState(2);
  const ranked = reviewers.map(person => ({
    ...person, score: person.rating + weight / person.reviews,
  })).sort((a, b) => b.score - a.score);

  return (
    <figure className="experiment">
      <figcaption><span>Reviewer shortlist</span><small>Sample weights</small></figcaption>
      <svg viewBox="0 0 560 260" role="img" aria-label={ranked.map(r =>
        `${r.name}, rating ${r.rating}, ${r.reviews} open, score ${r.score.toFixed(2)}`).join(". ")}>
        <text x="0" y="26">Reviewer</text>
        <text x="205" y="26" textAnchor="middle">Rating</text>
        <text x="321" y="26" textAnchor="middle">Open</text>
        <text x="554" y="26" textAnchor="end">Score</text>
        {ranked.map(({name, rating, reviews, score}, i) => (
          <g key={name} transform={`translate(0 ${72 + i * 74})`}>
            <text y="5">{name}</text>
            <text x="205" y="5" textAnchor="middle">{rating}</text>
            <text x="321" y="5" textAnchor="middle">{reviews}</text>
            <text x="554" y="5" textAnchor="end" fill="currentColor">{score.toFixed(2)}</text>
            <path d="M0 25H556" stroke="currentColor" opacity=".17"/>
            <path d={`M0 25H${rating * 80}`} stroke="currentColor" strokeWidth="4" opacity=".55"/>
            <path d={`M${rating * 80} 25H${score * 80}`} stroke="currentColor" strokeWidth="6"/>
            <circle cx={score * 80} cy="25" r="5" fill="currentColor"/>
          </g>
        ))}
      </svg>
      <div className="choices" role="group" aria-label="Workload weight">
        {["Rating only", "Weight 1", "Weight 2"].map((name, i) => (
          <button key={name} type="button" aria-pressed={weight === i} onClick={() => setWeight(i)}>{name}</button>
        ))}
      </div>
      <output>{ranked[0].name} ranks first. {weight === 0 ? "Only the reviewer rating counts." :
        `Each reviewer gets a bonus of ${weight} divided by their number of open reviews.`}</output>
    </figure>
  );
}

export const structure = {
  "tutoring-manager": {
    label: "Tutoring platform · Backend",
    prompt: "A tutor’s day, from enrollment to payment.",
    intro: "I built the Spring Boot API behind our tutoring app. Tutors can enroll a student, schedule lessons and link them to payments. I added sign-in and ownership checks so each tutor can manage their own records.",
    question: "How do you book a lesson before it’s paid for?",
    insight: "Every lesson needs an enrollment, which ties a student to a class. The payment reference is optional. That lets a tutor book a session today and attach the payment when it comes in.",
    note: "I made the lesson service follow the enrollment back to the student to check who owns the record. Each booking carries its own start time and duration, with an hour as the default.",
    evidence: "See the lesson service",
    href: "https://github.com/AbdelAziz-Mseddi/Tutoring_Manager-Server/blob/0c8e53f3bbc2614f820f5550778752c54376450a/src/main/java/server/service/TutoringSessionService.java",
    Figure: LessonClock,
  },
  "pharmacy-management": {
    label: "Java desktop application · 2026",
    prompt: "Which suppliers can a pharmacy count on?",
    intro: "Our team built a desktop app for sales, stock alerts and supplier orders. I worked on the supplier report, connecting the figures returned by MySQL to the table pharmacy staff see in Java Swing.",
    question: "What happened to the fifth order?",
    insight: "Of the first four orders, one was late and one was cancelled. Change the outcome of the fifth. A delay means the medicines arrived eventually. A cancellation leaves the pharmacy with a gap to fill.",
    note: "Our report keeps those counts separate for each supplier. I moved them behind methods on the Java model and updated both the database reader and the table to use them.",
    evidence: "See my reporting changes",
    href: "https://github.com/AbdelAziz-Mseddi/Pharmacy-Management-System-PMS-/commit/8bc27cdd2c955105492ec9db8f814bde0ea6d689",
    Figure: SupplierTally,
  },
  devify: {
    label: "INSAT · UML design study",
    prompt: "Who should review the next pull request?",
    intro: "We designed a code review platform that weighs a reviewer’s experience against their current workload. I mapped out how the controllers and data repositories would exchange reviewer assignments, decisions and rewards.",
    question: "When should a lighter workload win?",
    insight: "Our design ranks available reviewers by workload, rating, points and badges, then suggests up to five people. In this example, everyone has the same points and badges. The brighter part of each line shows the bonus for having fewer open reviews.",
    note: "Start with rating alone and Amal leads. Give workload more weight and Rim moves ahead with a single open review. The example uses invented profiles and weights to show how the UML design would behave.",
    evidence: "See the selection algorithm",
    href: "https://github.com/AbdelAziz-Mseddi/DEVIFY/blob/df1a63870e3011c8dfcc1959adc759c853cb85f6/diagrammes/sources/diagrammes_activite.puml",
    Figure: ReviewSketch,
  },
} as const;
