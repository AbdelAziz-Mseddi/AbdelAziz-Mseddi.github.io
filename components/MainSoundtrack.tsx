"use client";

import { useEffect, useRef } from "react";
import { score } from "@/lib/audio/score";
import {
  registerAudioElement,
  playMain,
  setMainPlaying,
  isEnabled,
} from "@/lib/audio/mainTrack";

/**
 * The site's soundtrack. Strictly opt-in — landing on the page is silent,
 * and nothing plays until the toggle is used. The only thing that starts
 * playback automatically is a stored preference from a previous visit,
 * and even then the browser may hold it until the first gesture, so that
 * case retries once on the page's first click/keydown.
 */
export function MainSoundtrack() {
  const ref = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    registerAudioElement(el);

    function onPlay() {
      setMainPlaying(true);
    }
    function onPause() {
      setMainPlaying(false);
    }
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);

    // Restore a previous visit's choice only — never start unasked.
    if (isEnabled()) playMain(false);

    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
    };
  }, []);

  useEffect(() => {
    function onFirstInteraction(event: Event) {
      // The toggle owns this click. A restore on pointerdown would turn a
      // first attempt to start music into a pause on the following click.
      const toggle = event.target instanceof Element && event.target.closest("[data-score-toggle]");
      if (!toggle && isEnabled()) playMain(false);
      window.removeEventListener("pointerdown", onFirstInteraction);
      window.removeEventListener("keydown", onFirstInteraction);
    }
    window.addEventListener("pointerdown", onFirstInteraction);
    window.addEventListener("keydown", onFirstInteraction);
    return () => {
      window.removeEventListener("pointerdown", onFirstInteraction);
      window.removeEventListener("keydown", onFirstInteraction);
    };
  }, []);

  return (
    <audio
      ref={ref}
      src={score.src} title={score.title}
      loop
      preload="none"
    />
  );
}
