import { useState } from "react";

function LessonClock() {
  const [minute, setMinute] = useState(30);
  const valid = minute < 30;
  const remaining = (valid ? 30 : 60) - minute;
  const duration = remaining === 1 ? "one minute" : `${remaining} minutes`;

  return (
    <figure className="experiment">
      <figcaption><span>One lesson</span><small>Example · minutes</small></figcaption>
      <svg viewBox="0 0 560 260" role="img" aria-label={`Minute ${minute} of 60. The token expires at minute 30.`}>
        <g transform="translate(280 226)" stroke="currentColor" textAnchor="middle">
          <path d="M-174 0A174 174 0 0 1 174 0H132A132 132 0 0 0-132 0Z" strokeWidth="2"/>
          <path d="M-174 0A174 174 0 0 1 0-174V-132A132 132 0 0 0-132 0Z" fill="currentColor" fillOpacity=".16"/>
          {Array.from({ length: 61 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 3})`}>
              <path d={i % 5 ? "M-178 0h-7" : "M-178 0h-15"} strokeWidth={i % 5 ? 1.5 : 3}/>
              {i < 30 && <path d="M-137 0h-32" strokeOpacity=".55"/>}
            </g>
          ))}
          <g transform="scale(1.15)">
            <text x="-190" y="7">0</text>
            <text x="-134" y="-126">15</text>
            <text y="-177">30</text>
            <text x="134" y="-126">45</text>
            <text x="190" y="7">60</text>
          </g>
          <g transform={`rotate(${minute * 3})`}>
            <path d="M-194 0h77" strokeWidth="4"/>
            <circle cx="-153" r="9" fill="currentColor"/>
          </g>
          <path d="M-190 6H190M-178 11H178" strokeOpacity=".5"/>
          <text transform="translate(0 -67) scale(1.15)">Token</text>
          <text transform="translate(0 -24) scale(1.55)">{valid ? "Valid" : "Expired"}</text>
        </g>
      </svg>
      <label>
        Time in class <span aria-hidden="true">· {minute} min</span>
        <input type="range" min="0" max="60" value={minute} aria-valuetext={`${minute} of 60 minutes`}
          onChange={event => setMinute(event.target.valueAsNumber)}/>
      </label>
      <output>
        {valid ? `The token expires in ${duration}.`
          : minute === 60 ? "Class is over. The token expired halfway through."
          : `The token has expired. Class ends in ${duration}.`}
      </output>
    </figure>
  );
}

const deliveries = [
  { label: "First four", fifth: null, result: "Three of four deliveries arrived on time. Add a fifth delivery to the tally." },
  { label: "Fifth on time", fifth: true, result: "Both counts go up. Four of five deliveries arrived on time." },
  { label: "Fifth late", fifth: false, result: "Only the total goes up. Three of five deliveries arrived on time." },
];

function SupplierTally() {
  const [scenario, setScenario] = useState(deliveries[0]);
  const record = [true, true, false, true, scenario.fifth];
  const onTime = record.filter(Boolean).length;
  const total = record.filter(item => item !== null).length;

  return (
    <figure className="experiment">
      <figcaption><span>Supplier deliveries</span><small>Illustrative tally</small></figcaption>
      <svg viewBox="0 0 560 260" role="img" aria-label={`Each bottle marks one delivery. ${onTime} of ${total} arrived on time.`}>
        <g stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          {record.map((punctual, i) => (
            <g key={i} transform={`translate(${72 + i * 104} 0)`}>
              <g strokeDasharray={punctual === null ? "5 6" : undefined} opacity={punctual === null ? .55 : 1}>
                <rect x="-25" y="26" width="50" height="22" rx="4"/>
                <path d="M-20 48V59C-20 72-37 68-37 90V174Q-37 186-25 186H25Q37 186 37 174V90C37 68 20 72 20 59V48Z"
                  fill="currentColor" fillOpacity={punctual === null ? 0 : i === 4 ? .23 : .06}/>
              </g>
              {punctual === null ? <path d="M-12 126H12M0 114V138" strokeWidth="3"/> : <>
                <path d="M-18 37H21" strokeWidth="15" strokeDasharray="2 4"/>
                <path d="M-20 55H20M-37 94H37M-37 158H37M-27 166V171Q-27 176-22 176H-10"/>
                {punctual ? <path d="M-15 125L-5 136L16 114" strokeWidth="5"/> :
                  <><circle cy="126" r="17" strokeWidth="3"/><path d="M0 114V126L9 131" strokeWidth="3"/></>}
              </>}
            </g>
          ))}
          <path d="M14 187H546M24 194H536M280 209V241"/>
        </g>
        <g textAnchor="middle" transform="translate(280 233) scale(1.25)">
          <text x="-107">On time {onTime}</text>
          <text x="107">Total {total}</text>
        </g>
      </svg>
      <div className="choices">
        {deliveries.map(item => (
          <button key={item.label} type="button" aria-pressed={scenario === item} onClick={() => setScenario(item)}>
            {item.label}
          </button>
        ))}
      </div>
      <output>{scenario.result}</output>
    </figure>
  );
}

const layers = [
  {
    name: "View",
    drawing: "M-44 -14H44V9H-16L-30 18V9H-44ZM-32 -6H28M-32 1H6",
    detail: "The view would show the comment beside the change under review.",
  },
  {
    name: "Controller",
    drawing: "M-62 0H-28Q-17 0-10-7T8-14H44M-28 0Q-17 0-10 7T8 14H44M34-20L44-14L34-8M34 8L44 14L34 20",
    detail: "The controller would pass the submitted text and the chosen pull request to the model.",
  },
  {
    name: "Model",
    drawing: "M-54 -12H-16V12H-54ZM16 -12H54V12H16ZM-16 0H16M-46-4H-24M-46 4H-34M24-4H46M24 4H36",
    detail: "The model would keep track of which pull request the comment belongs to.",
  },
];

function ReviewSketch() {
  const [focus, setFocus] = useState(layers[1]);

  return (
    <figure className="experiment">
      <figcaption><span>One review comment</span><small>MVC sketch</small></figcaption>
      <svg viewBox="0 0 560 260" role="img" aria-label={`Three proposed layers for a review comment. ${focus.name} selected.`}>
        <g stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M44 50V210M316 50V210" strokeDasharray="3 6" strokeOpacity=".35"/>
          {layers.map((layer, i) => {
            const active = focus === layer;
            return (
              <g key={layer.name} transform={`translate(180 ${50 + i * 80})`}>
                <g strokeOpacity={active ? 1 : .55}>
                  <path d="M-136 0L0-34L136 0L0 34Z" strokeWidth={active ? 3 : 1.5}
                    fill="currentColor" fillOpacity={active ? .18 : .03}/>
                  <path d="M-136 0V6L0 40L136 6V0M0 34V40"/>
                  <path d={layer.drawing} strokeWidth={active ? 3 : 2}/>
                  <path d="M136 0H176" strokeDasharray={active ? undefined : "4 5"}/>
                  <circle cx="176" r={active ? 6 : 3} fill={active ? "currentColor" : "none"}/>
                </g>
                <text transform="translate(196 8) scale(1.15)" fontWeight={active ? 700 : 400}>{layer.name}</text>
              </g>
            );
          })}
        </g>
      </svg>
      <div className="choices">
        {layers.map(layer => (
          <button key={layer.name} type="button" aria-pressed={focus === layer} onClick={() => setFocus(layer)}>
            {layer.name}
          </button>
        ))}
      </div>
      <output>{focus.detail}</output>
    </figure>
  );
}

export const structure = {
  "tutoring-manager": {
    label: "Spring Boot API · 2026",
    prompt: "A lesson can outlast a login.",
    intro: "Tutoring Manager tracks students, classes, enrollments and payments. When I built the user endpoints for its Spring Boot API, I had to think about two kinds of sessions. A tutoring session can keep going after a user’s login expires.",
    question: "Which clock decides access?",
    insight: "The API uses a JSON Web Token to identify the user. In this example, the token is valid at minute 29. At minute 30 it expires, with half the lesson still ahead.",
    note: "I set up the Maven project, organized the service layers and handled session expiry at login. To test the cutoff, I’d send the same request twice, once just before expiry and once exactly at it.",
    Figure: LessonClock,
  },
  "pharmacy-management": {
    label: "Group coursework · 2026",
    prompt: "One delivery can change two numbers.",
    intro: "Our group used Java and MySQL to track prescriptions and stock moving in and out of a pharmacy. My part was to control how the rest of the program could change a supplier’s performance record.",
    question: "Five on time out of four deliveries?",
    insight: "Imagine two editable fields for total deliveries and deliveries that arrived on time. Five is a perfectly good value for either field. You only spot the mistake when you read the two together.",
    note: "I restricted direct access to the fields in the Java model. In this example, the only way to change the tally is to record a delivery. The object can then update both counts together and keep them consistent.",
    Figure: SupplierTally,
  },
  devify: {
    label: "INSAT · Design study · 2026",
    prompt: "Where does a review comment belong?",
    intro: "Devify was an INSAT software design project for people reviewing pull requests together. I set up the initial project structure around the model, view and controller, then reworked the layout. The project stopped at design and scaffolding.",
    question: "What if the comment moves?",
    insight: "Imagine moving a comment from the margin of a code change to a panel below it. The view would change. The comment would still belong to the same pull request in the model.",
    note: "I’d check the split on paper by listing what the controller needs when a reviewer hits Send. The text and the pull request both matter. The position of the comment box belongs entirely to the view.",
    Figure: ReviewSketch,
  },
} as const;
