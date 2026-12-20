"use client";

import { fireEgg } from "@/lib/eggs/eggBus";

export function TerminalHint() {
  return (
    <button type="button" className="terminal-hint" onClick={() => fireEgg("terminal-open")}
      aria-label="Open command terminal" aria-keyshortcuts="Control+k Meta+k" title="Terminal · Ctrl K / ⌘ K">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
        <path d="m3 5 7 7-7 7m9-1h9" stroke="currentColor" strokeWidth="1.65"/>
      </svg>
    </button>
  );
}
