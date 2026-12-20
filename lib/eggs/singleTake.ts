"use client";

import { useSyncExternalStore } from "react";

let enabled = false;
// A take has a start time and a number, because a single take is a
// continuous thing: the clock keeps running across navigations, and cutting
// then rolling again starts take 2.
let startedAt = 0;
let takeNumber = 0;
// Which project the camera is currently on. Only that row carries
// view-transition-names, so a navigation animates two elements instead of
// all twenty-four on the index fighting each other.
let focused: string | null = null;
// Featured cases also have a shortcut in the directory. Only one copy
// can own a project's transition names in a given snapshot.
export type TakeSection = "work" | "directory";
let section: TakeSection | undefined;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getSnapshot() {
  return enabled;
}

function getServerSnapshot() {
  return false;
}

function notify() {
  listeners.forEach((l) => l());
}

export function setSingleTake(next: boolean) {
  if (enabled === next) return;
  enabled = next;
  if (next) {
    takeNumber += 1;
    startedAt = Date.now();
  } else {
    focused = null;
    section = undefined;
  }
  notify();
}

export function setTakeFocus(id: string | null, source?: TakeSection) {
  if (focused === id && section === source) return;
  focused = id;
  section = source;
  notify();
}

function getFocusServerSnapshot(): string | null {
  return null;
}

/** The project the take is on, so the index can re-apply names after a back
 *  navigation and the return trip morphs too. */
export function useTakeFocus(source?: TakeSection) {
  return useSyncExternalStore(
    subscribe,
    () => !source || source === section ? focused : null,
    getFocusServerSnapshot,
  );
}

/** Milliseconds the current take has been rolling, and which take it is. */
export function getTake() {
  return { startedAt, takeNumber };
}

export function isSingleTakeEnabled() {
  return enabled;
}

export function useSingleTakeMode() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
