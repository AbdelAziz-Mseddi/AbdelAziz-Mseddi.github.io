import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

type Track = { cover: string; trackId: string; title: string; artist: string };
type Playback = { isPaused: boolean; isBuffering: boolean; position: number; duration: number };
type Controller = {
  addListener(event: "ready" | "playback_started", listener: () => void): void;
  addListener(event: "playback_update", listener: (event: { data: Playback }) => void): void;
  play(): void;
  resume(): void;
  pause(): void;
  destroy(): void;
};
type SpotifyAPI = {
  createController(
    slot: HTMLElement,
    options: { uri: string; width: string; height: number },
    callback: (controller: Controller) => void,
  ): void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyAPI) => void;
  }
}

// Spotify calls the global once per script. Share that result across client
// navigations, but let a later attempt recover from a blocked or failed load.
let apiPromise: Promise<SpotifyAPI> | undefined;
let extendLoad: (() => void) | undefined;
const loadTimeout = 12_000;

function loadSpotify() {
  if (!navigator.onLine) return Promise.reject(new Error("Offline"));
  if (apiPromise) {
    // Switching frames should reuse a pending script without inheriting
    // the previous frame's nearly expired timer.
    extendLoad?.();
    return apiPromise;
  }

  apiPromise = new Promise<SpotifyAPI>((resolve, reject) => {
    let timeout: number;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;

    function cleanup() {
      window.clearTimeout(timeout);
      extendLoad = undefined;
      window.removeEventListener("offline", fail);
      script.onerror = null;
      delete window.onSpotifyIframeApiReady;
    }

    function fail() {
      cleanup();
      script.remove();
      apiPromise = undefined;
      reject(new Error("Spotify unavailable"));
    }

    extendLoad = () => {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(fail, loadTimeout);
    };
    extendLoad();
    window.addEventListener("offline", fail);
    script.onerror = fail;
    window.onSpotifyIframeApiReady = api => {
      cleanup();
      resolve(api);
    };
    document.body.append(script);
  });
  return apiPromise;
}

function destroyPlayer(player: Controller | null) {
  try {
    player?.destroy();
  } catch {
    // A content blocker may have already removed the frame. Clear the host below.
  }
}

type Status = "loading" | "starting" | "playing" | "paused" | "blocked" | "offline" | "unavailable";

// Keep the complete release cover upright while the grooves turn around it.
export function Vinyl({ cover }: { cover: string }) {
  return (
    <span className="photo-vinyl" aria-hidden="true">
      <span className="vinyl-disc"/>
      <span className="vinyl-label" style={{ backgroundImage: `url(${cover})` }}/>
    </span>
  );
}

function time(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

// Decorative grooves, not a recording of the audio. The playhead follows
// the position reported by Spotify, including the end of a short preview.
const bars = Array.from({ length: 62 }, (_, i) => {
  const height = 3 + Math.abs(Math.sin(i * .84) * 7 + Math.sin(i * .32) * 8 + Math.cos(i * 2.36) * 5);
  return <path key={i} d={`M${i * 4 + 2} ${12 - height / 2}v${height}`} />;
});

type PlayerProps = {
  track: Track;
  playOnReadyRef: RefObject<boolean>;
  onEnded: () => void;
};

export function GalleryPlayer({ track, playOnReadyRef, onEnded }: PlayerProps) {
  const host = useRef<HTMLDivElement>(null);
  const commands = useRef<{ play: () => void; pause: () => void } | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
  const [cursor, setCursor] = useState({ position: 0, duration: 0 });
  const [trackId, setTrackId] = useState(track.trackId);
  const name = `${track.title} by ${track.artist}`;

  // Reset before paint without remounting the focused button or the tonearm.
  if (trackId !== track.trackId) {
    setTrackId(track.trackId);
    setCursor({ position: 0, duration: 0 });
    setStatus("loading");
  }

  // Each frame owns one controller. A late ready or playback event from
  // another photograph must never start music or move this record.
  useLayoutEffect(() => {
    const container = host.current!;
    let controller: Controller | null = null;
    let disposed = false;
    let ready = false;
    let playing = false;
    let position = 0;
    let pending: number | undefined;
    const timeout = window.setTimeout(fail, loadTimeout);

    function dispose() {
      if (disposed) return;
      disposed = true;
      window.clearTimeout(timeout);
      window.clearTimeout(pending);
      window.removeEventListener("offline", fail);
      commands.current = null;
      destroyPlayer(controller);
      container.replaceChildren();
    }

    function fail() {
      if (disposed) return;
      dispose();
      setStatus(navigator.onLine ? "unavailable" : "offline");
    }

    function blocked() {
      if (disposed || playing || !playOnReadyRef.current) return;
      setStatus("blocked");
    }

    function play() {
      if (!controller || !ready || disposed || !container.closest("dialog")?.open) return;
      playOnReadyRef.current = true;
      setStatus("starting");
      // Some browsers decline an autoplay request without rejecting it.
      window.clearTimeout(pending);
      pending = window.setTimeout(blocked, 4000);
      try {
        const request = position ? controller.resume() : controller.play();
        Promise.resolve(request).catch(blocked);
      } catch {
        blocked();
      }
    }

    function pause() {
      playOnReadyRef.current = false;
      window.clearTimeout(pending);
      playing = false;
      controller?.pause();
      setStatus("paused");
    }

    function started() {
      if (disposed || !ready) return;
      if (!playOnReadyRef.current || !container.closest("dialog")?.open) {
        controller?.pause();
        return;
      }
      if (playing) return;
      window.clearTimeout(pending);
      playing = true;
      setStatus("playing");
    }

    window.addEventListener("offline", fail);
    loadSpotify().then(api => {
      if (disposed) return;
      const slot = document.createElement("div");
      container.append(slot);
      api.createController(slot, { uri: `spotify:track:${track.trackId}`, width: "1", height: 1 }, player => {
        if (disposed) {
          destroyPlayer(player);
          return;
        }
        controller = player;
        commands.current = { play, pause };
        player.addListener("playback_started", started);
        player.addListener("playback_update", ({ data }) => {
          if (disposed || !ready || data.isBuffering) return;
          if (data.duration > 0 && Number.isFinite(data.position)) {
            // Spotify can finish a preview with isPaused still false. Only a
            // playing record can advance, and disposal ignores duplicate ends.
            if (data.position >= data.duration) {
              if (playing && playOnReadyRef.current) {
                dispose();
                onEnded();
              }
              return;
            }
            position = Math.max(0, data.position);
            setCursor({ position, duration: data.duration });
          }
          if (!data.isPaused) started();
          else if (playing) {
            playing = false;
            playOnReadyRef.current = false;
            setStatus("paused");
          }
        });
        player.addListener("ready", () => {
          if (disposed || ready) return;
          ready = true;
          window.clearTimeout(timeout);
          if (playOnReadyRef.current) play();
          else setStatus("paused");
        });
      });
    }).catch(fail);
    return dispose;
  }, [attempt, onEnded, playOnReadyRef, track.trackId]);

  const failed = status === "offline" || status === "unavailable";
  const busy = status === "starting" || status === "loading";
  const active = status === "playing";
  const action = failed ? "Retry" : active ? "Pause" : "Play";
  const message = status === "offline" ? "Offline" : failed ? "Unavailable"
    : status === "blocked" ? "Press play" : busy ? "Loading" : "";
  const { position, duration } = cursor;
  const progress = duration > 0 ? position / duration : 0;

  function toggle() {
    if (busy) return;
    if (failed) {
      playOnReadyRef.current = true;
      setCursor({ position: 0, duration: 0 });
      setStatus("loading");
      setAttempt(n => n + 1);
    } else if (active) commands.current?.pause();
    else commands.current?.play();
  }

  return (
    <div className="viewer-audio" data-status={status}>
      <div ref={host} className="spotify-embed" inert aria-hidden="true"/>
      <div className="turntable" aria-hidden="true">
        <Vinyl cover={track.cover}/>
        <svg viewBox="0 0 100 100" className="pickup" style={{ "--tonearm": `${-6 + progress * 22}deg` } as CSSProperties}>
          <circle cx="91" cy="9" r="7" fill="#151417" stroke="#897361"/>
          <path d="M91 9V42L86 48" fill="none" stroke="#110c09" strokeWidth="5"/>
          <path d="M91 9V42L86 48" fill="none" stroke="#d6c5b6" strokeWidth="2.3"/>
          <circle cx="91" cy="9" r="3.5" fill="#ffd19c"/>
          <path d="M88 45l-6 8" stroke="#f3a86a" strokeWidth="5"/>
        </svg>
      </div>
      <div className="record-sleeve" key={track.trackId}>
        <strong>{track.title}</strong>
        <span>{track.artist}</span>
      </div>
      <button className="vinyl-toggle" type="button" onClick={toggle} aria-disabled={busy}
        aria-label={`${busy ? "Loading" : action} ${name}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          {busy ? <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="34 18"/>
            : failed ? <path d="M4 10a8 8 0 1 1 0 5M4 4v6h6" strokeWidth="2" stroke="currentColor" fill="none"/>
            : active ? <path d="M6 5h4v14H6zm8 0h4v14h-4z"/> : <path d="M7 4v16l13-8z"/>}
        </svg>
      </button>
      <div className="vinyl-timeline">
        <div className="sound-grooves">
          <progress className="sr-only" aria-label="Song progress" max={duration || 1} value={position}/>
          <svg aria-hidden="true" viewBox="0 0 248 24" preserveAspectRatio="none">{bars}</svg>
          <svg aria-hidden="true" viewBox="0 0 248 24" preserveAspectRatio="none"
            style={{clipPath:`inset(0 ${100 - progress * 100}% 0 0)`}}>{bars}</svg>
        </div>
        <span className="record-time">{message || time(position)}</span>
        <span className="sr-only" role="status">{failed ? "Preview unavailable. Retry or open in Spotify." : status === "blocked" ? "Press play to start the song." : ""}</span>
      </div>
      <a className="record-link" href={`https://open.spotify.com/track/${track.trackId}`} target="_blank" rel="noreferrer"
        onClick={() => { playOnReadyRef.current = false; commands.current?.pause(); }}>
        Spotify <span aria-hidden="true">↗</span>
        <span className="sr-only"> {name}, opens in a new tab</span>
      </a>
    </div>
  );
}
