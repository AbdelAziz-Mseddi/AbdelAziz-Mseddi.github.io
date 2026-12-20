import { useLayoutEffect, useRef, useState, type RefObject } from "react";

type Track = { trackId: string; title: string; artist: string };
type Playback = { isPaused: boolean; isBuffering: boolean; position: number; duration: number };
type Controller = {
  addListener(event: "ready" | "playback_started", listener: () => void): void;
  addListener(event: "playback_update", listener: (event: { data: Playback }) => void): void;
  play(): void;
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
const loadTimeout = 6_000;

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

export function GalleryPlayer({ track, playOnReadyRef }: { track: Track; playOnReadyRef: RefObject<boolean> }) {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "offline" | "unavailable">("loading");
  const [attempt, setAttempt] = useState(0);
  const name = `${track.title} by ${track.artist}`;

  // Keyed by track. A late ready event must never play a previous photo's song.
  useLayoutEffect(() => {
    const container = host.current!;
    let disposed = false;
    let ready = false;
    let wasPlaying = false;
    // The script and the iframe share one deadline, even on a cold open.
    const timeout = window.setTimeout(fail, loadTimeout);

    function dispose() {
      if (disposed) return;
      disposed = true;
      window.clearTimeout(timeout);
      window.removeEventListener("offline", fail);
      destroyPlayer(controller.current);
      controller.current = null;
      container.replaceChildren();
    }

    function fail() {
      if (disposed) return;
      dispose();
      setStatus(navigator.onLine ? "unavailable" : "offline");
    }

    window.addEventListener("offline", fail);
    loadSpotify().then(api => {
      if (disposed) return;
      // Spotify replaces the slot. React keeps ownership of its parent.
      const slot = document.createElement("div");
      container.append(slot);
      const options = { uri: `spotify:track:${track.trackId}`, width: "100%", height: container.clientHeight };
      api.createController(slot, options, player => {
        if (disposed) {
          destroyPlayer(player);
          return;
        }
        controller.current = player;
        // Only a transition from playing to paused carries over. Ignore the
        // embed's initial state, buffering and the end of a preview.
        function playing() {
          if (disposed || !ready) return;
          wasPlaying = true;
          playOnReadyRef.current = true;
        }
        player.addListener("playback_started", playing);
        player.addListener("playback_update", ({ data }) => {
          if (disposed || data.isBuffering) return;
          if (!data.isPaused) return playing();
          if (!wasPlaying) return;
          wasPlaying = false;
          const ended = data.duration > 0 && data.position >= data.duration;
          if (!ended) playOnReadyRef.current = false;
        });
        player.addListener("ready", async () => {
          if (disposed || ready) return;
          ready = true;
          window.clearTimeout(timeout);
          const iframe = container.querySelector("iframe");
          if (iframe) iframe.title = `Spotify player for ${name}`;
          setStatus("ready");
          if (!playOnReadyRef.current || !container.closest("dialog")?.open) return;
          try {
            await player.play();
          } catch {
            // Keep Spotify's own play button available when autoplay is denied.
          }
        });
      });
    }).catch(fail);
    return dispose;
  }, [attempt, name, playOnReadyRef, track.trackId]);

  function retry() {
    // Retry disappears on success, so keep the arrow keys in the viewer.
    host.current?.closest("dialog")?.querySelector<HTMLButtonElement>(".close-study")?.focus({ preventScroll: true });
    setStatus("loading");
    setAttempt(value => value + 1);
  }

  return (
    <div className="viewer-audio">
      <div className="spotify-slot">
        <div ref={host} className="spotify-embed" inert={status !== "ready"} />
        {status !== "ready" && (
          <div className="spotify-placeholder">
            <p>{track.title} · {track.artist}</p>
            <div role="status">
              {status === "loading" ? "Loading Spotify…" : (
                <>
                  {status === "offline" ? "You’re offline" : "Player unavailable"}
                  <button type="button" onClick={retry}>Retry</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <a href={`https://open.spotify.com/track/${track.trackId}`} target="_blank" rel="noreferrer"
        onClick={() => { playOnReadyRef.current = false; controller.current?.pause(); }}>
        Open in Spotify <span aria-hidden="true">↗</span>
        <span className="sr-only"> {name}, opens in a new tab</span>
      </a>
    </div>
  );
}
