"use client";

import { useCallback, useSyncExternalStore } from "react";

export const glyphProjects = new Set(["qrail", "cr3m3-brul33", "sockets-tp", "drose", "tutoring-manager", "devify"]);
export const KENZ_TOTAL = glyphProjects.size;
const STORAGE_KEY = "kenz-found";
const listeners = new Set<() => void>();

// Keep the hunt playable in this tab when the browser blocks site storage.
let sessionOnly = false;
function readRaw() {
  if (typeof window === "undefined" || sessionOnly) return null;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    sessionOnly = true;
    return null;
  }
}

function parseFound(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === "string" && glyphProjects.has(id)))];
  } catch {
    return [];
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

const EMPTY_SNAPSHOT: string[] = [];
function getServerSnapshot(): string[] {
  return EMPTY_SNAPSHOT;
}

let cachedSnapshot: string[] = EMPTY_SNAPSHOT;
let cachedRaw: string | null | undefined;
function getSnapshot(): string[] {
  const raw = readRaw();
  if (sessionOnly) return cachedSnapshot;
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSnapshot = raw ? parseFound(raw) : EMPTY_SNAPSHOT;
  }
  return cachedSnapshot;
}

function persist(next: string[]) {
  try {
    if (!sessionOnly) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    sessionOnly = true;
  }
  if (sessionOnly) cachedSnapshot = next;
  listeners.forEach((l) => l());
}

export function useKenzProgress() {
  const found = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const markFound = useCallback((id: string) => {
    const current = getSnapshot();
    if (!glyphProjects.has(id) || current.includes(id)) return;
    persist([...current, id]);
  }, []);

  return {
    found,
    foundCount: found.length,
    total: KENZ_TOTAL,
    allFound: found.length >= KENZ_TOTAL,
    markFound,
  };
}
