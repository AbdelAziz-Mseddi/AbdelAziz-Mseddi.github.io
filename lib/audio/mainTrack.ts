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

/** Yield to another player without changing the listener's preference. */
export function suspendMain(giveBack?: () => void) {
  const session = { resume: suspension?.resume ?? (audioEl?.paused === false), giveBack };
  suspension = session;
  audioEl?.pause();
  return () => {
    if (suspension !== session) return;
    suspension = null;
    if (session.resume && isEnabled()) playMain(false);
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
