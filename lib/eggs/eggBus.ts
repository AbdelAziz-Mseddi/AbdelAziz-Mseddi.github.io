export type EggEvent = "terminal-open";

export function fireEgg(name: EggEvent) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(`egg:${name}`));
}

export function onEgg(name: EggEvent, handler: (event: Event) => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(`egg:${name}`, handler);
  return () => window.removeEventListener(`egg:${name}`, handler);
}
