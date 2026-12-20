// A visible scene can claim a flight before the site-wide fallback runs.
export type EggEvent = "fly" | "terminal-open";

export function fireEgg(name: EggEvent) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(`egg:${name}`, {cancelable:true}));
}

export function onEgg(name: EggEvent, handler: (event: Event) => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(`egg:${name}`, handler);
  return () => window.removeEventListener(`egg:${name}`, handler);
}
