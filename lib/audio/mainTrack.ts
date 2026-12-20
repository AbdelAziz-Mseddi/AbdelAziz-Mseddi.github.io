"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "soundtrack-enabled";

let audioEl: HTMLAudioElement | null = null;
let playing = false;
let suspension: { resume: boolean; giveBack?: () => void } | null = null;
let sessionEnabled = false;
let sessionOnly = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

/**
 * The soundtrack is opt-in: nothing plays until someone hits the toggle.
 * The choice is remembered so it carries across page loads — turning it on
 * once shouldn't mean turning it on again on every project page.
 */
export function isEnabled() {
  if (typeof window === "undefined") return false;
  if (sessionOnly) return sessionEnabled;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return sessionEnabled;
  }
}

function setEnabled(next: boolean) {
  if (typeof window === "undefined") return;
  sessionEnabled = next;
  if (sessionOnly) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  } catch {
    // Even if reads still work, they now return an outdated preference.
    sessionOnly = true;
  }
}

export function registerAudioElement(el: HTMLAudioElement) {
  audioEl = el;
}

/**
 * Starts playback and remembers the choice. `remember: false` is for the
 * restore-on-load path, which is acting on a stored preference rather than
 * recording a new one.
 */
export function playMain(remember = true) {
  if (remember) setEnabled(true);
  if (suspension) {
    // A first-interaction retry can arrive while the viewer owns the audio.
    suspension.resume = true;
    // Only an explicit request from the header can interrupt the Kenz variation.
    if (remember) suspension.giveBack?.();
    return;
  }
  audioEl?.play().catch(() => {
    // Autoplay blocked until a real user gesture. Only relevant when
    // restoring a stored preference — a click on the toggle is itself the
    // gesture, so that path never lands here.
  });
}

export function pauseMain() {
  setEnabled(false);
  if (suspension) suspension.resume = false;
  audioEl?.pause();
}

// Keep one envelope across rapid opens and closes. Use wall time so the
// hand-off still finishes if the tab stops drawing animation frames.
let finishFade: (() => void) | undefined;

function fadeScore(el: HTMLAudioElement, direction: "out" | "in", ms: number) {
  const volume = el.volume;
  const start = performance.now();
  const timer = window.setInterval(() => {
    const fraction = Math.min(1, (performance.now() - start) / ms);
    if (fraction === 1) finish();
    else el.volume = volume * (direction === "in" ? fraction : 1 - fraction);
  }, 16);

  function finish() {
    clearInterval(timer);
    if (direction === "out") el.pause();
    el.volume = volume;
    finishFade = undefined;
  }

  if (direction === "in") el.volume = 0;
  finishFade = finish;
}

/** Yield to another player without changing the listener's preference. */
export function suspendMain(giveBack?: () => void, fadeMs = 0) {
  finishFade?.();
  const session = { resume: suspension?.resume ?? (audioEl?.paused === false), giveBack };
  suspension = session;
  if (fadeMs && audioEl && !audioEl.paused) fadeScore(audioEl, "out", fadeMs);
  else audioEl?.pause();
  return () => {
    if (suspension !== session) return;
    finishFade?.();
    suspension = null;
    if (session.resume && isEnabled()) {
      if (fadeMs && audioEl) fadeScore(audioEl, "in", fadeMs * 2);
      playMain(false);
    }
  };
}

export function setMainPlaying(next: boolean) {
  // A native media control can start the audio without going through playMain.
  if (next && suspension) {
    audioEl?.pause();
    return;
  }
  if (playing === next) return;
  playing = next;
  notify();
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getSnapshot() {
  return playing;
}

function getServerSnapshot() {
  return false;
}

export function useMainPlaying() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
