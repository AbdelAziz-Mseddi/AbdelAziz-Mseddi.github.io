import { useState } from "react";

const outcomes = [
  { name: "All available", missing: -1, stop: false, summary: "All six tracks finish." },
  { name: "Stop on error", missing: 2, stop: true, summary: "Track 3 fails. The last three tracks never start." },
  { name: "dRose", missing: 2, stop: false, summary: "Track 3 fails. dRose continues with track 4 and saves five of the six tracks." },
];

function Playlist() {
  const [mode, select] = useState(outcomes[2]);
  const done = mode.stop ? mode.missing : mode.missing < 0 ? 6 : 5;
  return (
    <figure className="experiment">
      <figcaption><span>Playlist queue</span><small>Six example tracks</small></figcaption>
      <svg viewBox="0 0 560 260" role="img" aria-label={mode.summary}>
        <g stroke="currentColor" strokeWidth="2">
          {Array.from({ length: 6 }, (_, i) => {
            const error = i === mode.missing;
            const pending = mode.stop && i > mode.missing;
            return (
              <g key={i} transform={`translate(${55 + i * 90} 104)`} opacity={pending ? .38 : 1}>
                <circle r="39" strokeDasharray={pending ? "4 4" : undefined}/>
                {error ? <path d="M-13 -13L13 13M-13 13L13 -13" strokeWidth="4"/> :
                  !pending && <>
                    {[34, 30, 26, 22].map(r => <circle key={r} r={r} strokeWidth=".9"/>)}
                    <circle r="15" fill="currentColor" stroke="none"/>
                    <circle r="3" fill="var(--background)" stroke="none"/>
                  </>}
                <text textAnchor="middle" y="75">0{i + 1}</text>
                <path d="M-37 102H37" strokeWidth="5" opacity={error || pending ? .25 : 1}/>
              </g>
            );
          })}
          <path d="M17 30H542" opacity=".3"/>
        </g>
        <text x="280" y="247" textAnchor="middle">{done} of 6 saved</text>
      </svg>
      <div className="choices" role="group" aria-label="Queue behaviour">
        {outcomes.map(item => <button key={item.name} type="button" aria-pressed={item === mode}
          onClick={() => select(item)}>{item.name}</button>)}
      </div>
      <output>{mode.summary}</output>
    </figure>
  );
}

export const playlist = {
  drose: {
    label: "Personal · Python CLI · v1.2.0",
    prompt: "The third track is missing.",
    intro: "I wanted my playlists offline. I wrote a small Python command line tool for the job, then spent a lot of time on what happens when one song in the middle of a playlist fails.",
    question: "Why should track four care?",
    insight: "If an error ends the whole batch, every track after the missing one has to wait for me to intervene. So I changed dRose to handle the failure on that track and move on.",
    note: "I added a spinner and a song counter so I could check progress at a glance. The operating system check runs at startup. An incompatible setup would affect every track, so that’s a good reason to stop the whole queue.",
    Figure: Playlist,
  },
} as const;
