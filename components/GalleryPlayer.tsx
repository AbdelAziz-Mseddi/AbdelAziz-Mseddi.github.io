import { useLayoutEffect, useRef, useState } from "react";

type Track = { trackId: string; title: string; artist: string };
type Controller = {
  addListener(event: "ready", listener: () => void): void;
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

function loadSpotify() {
  if (!navigator.onLine) return Promise.reject(new Error("Offline"));
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<SpotifyAPI>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    const timeout = window.setTimeout(fail, 10000);

    function fail() {
      window.clearTimeout(timeout);
      script.onerror = null;
      script.remove();
      delete window.onSpotifyIframeApiReady;
      apiPromise = undefined;
      reject(new Error("Spotify unavailable"));
    }

    script.onerror = fail;
    window.onSpotifyIframeApiReady = api => {
      window.clearTimeout(timeout);
      script.onerror = null;
      delete window.onSpotifyIframeApiReady;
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

export function GalleryPlayer({ track }: { track: Track }) {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);
  const autoplay = useRef(true);
  const [status, setStatus] = useState<"loading" | "ready" | "offline" | "unavailable">("loading");
  const [attempt, setAttempt] = useState(0);
  const name = `${track.title} by ${track.artist}`;

  // Keyed by track. A late ready event must never play a previous photo's song.
  useLayoutEffect(() => {
    const container = host.current!;
    let disposed = false;
    let timeout: number;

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
      timeout = window.setTimeout(fail, 10000);
      const options = { uri: `spotify:track:${track.trackId}`, width: "100%", height: container.clientHeight };
      api.createController(slot, options, player => {
        if (disposed) {
          destroyPlayer(player);
          return;
        }
        controller.current = player;
        player.addListener("ready", async () => {
          if (disposed) return;
          window.clearTimeout(timeout);
          const iframe = container.querySelector("iframe");
          if (iframe) iframe.title = `Spotify player for ${name}`;
          setStatus("ready");
          if (!autoplay.current || !container.closest("dialog")?.open) return;
          autoplay.current = false;
          try {
            await player.play();
          } catch {
            // Keep Spotify's own play button available when autoplay is denied.
          }
        });
      });
    }).catch(fail);
    return dispose;
  }, [attempt, name, track.trackId]);

  function retry() {
    // Retry disappears on success, so keep the arrow keys in the viewer.
    host.current?.closest("dialog")?.querySelector<HTMLButtonElement>(".close-study")?.focus({ preventScroll: true });
    autoplay.current = true;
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
        onClick={() => { autoplay.current = false; controller.current?.pause(); }}>
        Open in Spotify <span aria-hidden="true">↗</span>
        <span className="sr-only"> {name}, opens in a new tab</span>
      </a>
    </div>
  );
}
