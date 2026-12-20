import { useState, type ReactNode } from "react";
import network from "@/content/rail.json";
import timetable from "@/content/qrail-replay.json";

function minutes(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function clock(time: number) {
  return [Math.floor(time / 60), time % 60].map(n => String(n).padStart(2, "0")).join(":");
}

// QRail 37ad42a, data/network/timetable.json. Each row keeps the stops on
// either side of North Terminal. Station names match the existing diagram.
const stationIndex = (name: string) => network.points.findIndex(point => point[0] === name);
const terminal = stationIndex(timetable.station);
const schedule = timetable.trains.map(train => ({
  ...train,
  origin: stationIndex(train.origin),
  destination: stationIndex(train.next),
  start: minutes(train.start),
  arrival: minutes(train.arrival),
  planned: minutes(train.departure),
  end: minutes(train.end),
}));
const express = schedule.find(train => train.id === "EXP_015")!;
const transfer = 5;

function dispatch(delay: number, now: number) {
  const ready = express.arrival + delay + transfer;
  return schedule.map(train => {
    const inboundDelay = train === express ? delay : 0;
    const late = train === express ? delay : Math.max(0, ready - train.planned);
    const arrival = train.arrival + inboundDelay;
    const departure = train.planned + late;
    const left = now >= departure;
    const holding = train !== express && now >= train.planned;
    const state = left ? "Left" : now < arrival ? "Due" : holding ? "Held" : "At stop";
    return {
      ...train, arrival, departure, late, left, state,
      start: train.start + inboundDelay,
      end: train.end + late,
    };
  });
}

type Train = ReturnType<typeof dispatch>[number];

function TrainMarker({ train, schematic, now, berth }: {
  train: Train; schematic: number[][]; now: number; berth?: number;
}) {
  // Linear progress along each drawn link. The board reports departures at the hub.
  const [from, to, start, stop] = train.left
    ? [terminal, train.destination, train.departure, train.end]
    : [train.origin, terminal, train.start, train.arrival];
  const progress = Math.min(1, Math.max(0, (now - start) / (stop - start)));
  const [x, y] = berth === undefined
    ? schematic[from].map((v, i) => v + (schematic[to][i] - v) * progress)
    : [schematic[terminal][0] + berth, schematic[terminal][1]];
  return (
    <g className="train-marker" transform={`translate(${x} ${y})`} fill={train.late ? "#ffb478" : "#ace1ff"}>
      <circle r={berth === undefined ? 15 : 9} opacity=".2"/>
      <circle r={berth === undefined ? 8 : 6} stroke="#08090b" strokeWidth="2"/>
      <circle r="2.5" fill="#fff6dc"/>
    </g>
  );
}

export function DispatchReplay({ schematic, children }: { schematic: number[][]; children: ReactNode }) {
  const [delay, setDelay] = useState(20);
  const [now, setNow] = useState(express.arrival);
  const trains = dispatch(delay, now);
  // Advance to a change on the board, including the start and end of a hold.
  const events = trains.flatMap(train => [
    train.arrival, Math.max(train.arrival, train.planned), train.departure,
  ]);
  const next = Math.min(...events.filter(time => time > now));
  const finished = !Number.isFinite(next);
  const hub = schematic[terminal];
  const atHub = trains.filter(train => now >= train.arrival && now <= train.departure);
  const held = trains.filter(train => train.id !== express.id && train.late > 0);
  const summary = held.length === 0 ? "Both connections run on time."
    : held.length === 1 ? `The train to ${held[0].next} waits ${held[0].late} minutes.`
    : "Both connections leave late.";

  return (
    <>
      <p className="study-guide">Change the express delay and step through the departures. This simulation allows {transfer} minutes to change trains.</p>
      <p className="rail-source">{timetable.station} · Synthetic {timetable.daytype} timetable</p>
      <svg className="rail-print dispatch-map" viewBox="0 -10 636 385" role="img"
        aria-label={`Trains through ${timetable.station} at ${clock(now)}. Solid lines mark departures. ${summary}`}>
        <g opacity=".35">{children}</g>
        {trains.map(train => (
          <g key={train.id} fill="none" stroke={train.late ? "#ffb478" : "#ace1ff"}>
            <path d={`M${hub}L${schematic[train.destination]}`} strokeWidth="3.5" strokeDasharray={train.left ? undefined : "7 6"}/>
            <circle cx={schematic[train.destination][0]} cy={schematic[train.destination][1]} r="10" strokeWidth="2.5" fill="#08090b"/>
          </g>
        ))}
        <g transform={`translate(${hub})`} fill="none" stroke="#fff2d5">
          <circle r="27" strokeDasharray="1 4" strokeWidth="3"/>
          <circle r="21" strokeWidth="1.8" fill="#08090b"/>
          <path d="M0 -31V-97" strokeWidth="1.6"/>
        </g>
        {trains.map(train => {
          const position = atHub.indexOf(train);
          const berth = position < 0 ? undefined : (position - (atHub.length - 1) / 2) * 13;
          return <TrainMarker key={train.id} train={train} schematic={schematic} now={now} berth={berth}/>;
        })}
        <g stroke="#08090b" strokeWidth="8" paintOrder="stroke" strokeLinejoin="round">
          <text x="304" y="38" textAnchor="middle" fill="#fff2d5">{timetable.station}</text>
          <text x="112" y="62" textAnchor="middle">Forest Station</text>
          <text x="205" y="254" textAnchor="middle">South Junction</text>
          <text x="410" y="61">Cross Station</text>
          <text x="493" y="136" textAnchor="middle">River Station</text>
          <text x="410" y="246">Central Station</text>
        </g>
      </svg>
      <div className="dispatch-key">
        <span>Upcoming</span><span>Departed</span><span>Delayed</span>
      </div>
      <div className="study-options" role="group" aria-label="Delay the express">
        <span>Express delay</span>
        {[0, 20, 30].map(value => (
          <button key={value} type="button" aria-pressed={delay === value}
            onClick={() => {
              setDelay(value);
              setNow(express.arrival);
            }}>
            {value ? `+${value} min` : "On time"}
          </button>
        ))}
      </div>
      <div className="dispatch-clock">
        <time dateTime={clock(now)}>{clock(now)}</time>
        <input type="range" min={express.arrival} max={Math.max(...events)} value={now}
          aria-label="Replay time" aria-valuetext={clock(now)} onChange={e => setNow(Number(e.target.value))}/>
        <button type="button" onClick={() => setNow(finished ? express.arrival : next)}>
          {finished ? "Restart" : "Next event"} <span aria-hidden="true">{finished ? "↺" : "→"}</span>
        </button>
      </div>
      <output className="dispatch-reading" aria-atomic="true">
        <span className="sr-only">{clock(now)}. </span>
        Express arrival <b>{clock(express.arrival + delay)}</b>. {summary}
        <span className="sr-only">
          {trains.map(train => ` ${train.next}, ${clock(train.departure)}, ${train.state}.`)}
        </span>
      </output>
      <table className="departures">
        <caption className="sr-only">Departures from {timetable.station} in the synthetic timetable and replay</caption>
        <thead><tr><th scope="col">Next stop</th><th scope="col">Planned</th><th scope="col">Replay</th><th scope="col">State</th></tr></thead>
        <tbody>{trains.map(train => (
          <tr key={train.id} data-late={train.late > 0}>
            <th scope="row">{train.next}<small>{train.id}</small></th>
            <td>{clock(train.planned)}</td>
            <td>{clock(train.departure)}<small>{train.late ? `+${train.late} min` : "On time"}</small></td>
            <td>{train.state}</td>
          </tr>
        ))}</tbody>
      </table>
      <p className="dispatch-rule">
        Both connections wait for transferring passengers. The dots follow fixed travel times.
        The replay uses no model predictions.
      </p>
    </>
  );
}
