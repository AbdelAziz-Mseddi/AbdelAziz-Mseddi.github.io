"use client";

import { useKenzProgress } from "@/lib/eggs/kenz";
import { fireEgg } from "@/lib/eggs/eggBus";
import { useSingleTakeMode, setSingleTake } from "@/lib/eggs/singleTake";

export function Footer() {
  const { allFound } = useKenzProgress();
  const singleTake = useSingleTakeMode();

  return (
    <footer className="border-t border-border py-5">
      <div className="shell grid grid-cols-[1fr_auto] items-center text-xs text-muted-dim sm:grid-cols-[1fr_auto_1fr]">
        <p>
          © {new Date().getFullYear()} AbdelAziz Mseddi.
          <button
            type="button"
            disabled={!allFound}
            onClick={() => setSingleTake(!singleTake)}
            aria-hidden={!allFound}
            aria-label="Single-take mode"
            aria-pressed={singleTake}
            className="relative ml-2 inline-block h-[3px] w-[3px] rounded-full bg-current opacity-30 after:absolute after:-inset-3 enabled:hover:opacity-100 focus-visible:opacity-100 disabled:pointer-events-none aria-pressed:text-accent aria-pressed:opacity-100"
          />
        </p>
        <button type="button" onClick={() => fireEgg("terminal-open")} className="min-h-11 font-mono hover:text-accent" aria-label="Open command terminal" aria-keyshortcuts="Control+k Meta+k">
          &gt;_ Ctrl K
        </button>
        <p className="col-span-2 font-mono sm:col-span-1 sm:justify-self-end">
          {"// see you, space cowboy."}
        </p>
      </div>
    </footer>
  );
}
