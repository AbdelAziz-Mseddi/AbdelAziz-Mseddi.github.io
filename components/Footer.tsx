"use client";

import { useKenzProgress } from "@/lib/eggs/kenz";
import { fireEgg } from "@/lib/eggs/eggBus";
import { useSingleTakeMode, setSingleTake } from "@/lib/eggs/singleTake";

export function Footer() {
  const { allFound } = useKenzProgress();
  const singleTake = useSingleTakeMode();

  return (
    <footer className="site-footer border-t border-border py-5">
      <div className="shell grid grid-cols-[1fr_auto] items-center text-xs text-muted-dim sm:grid-cols-[1fr_auto_1fr]">
        <p className="grid w-fit grid-cols-[auto_44px] items-center">
          <span className="col-start-1 row-start-1">© {new Date().getFullYear()} AbdelAziz Mseddi.</span>
          {allFound && (
            <button
              type="button"
              className="footer-take"
              onClick={() => setSingleTake(!singleTake)}
              aria-label="Single-take mode"
              aria-pressed={singleTake}
              aria-describedby="take-description"
            >
              <span>
                Single-take mode · {singleTake ? "On" : "Off"}
                <span id="take-description" className="block text-muted">One shot across project pages.</span>
              </span>
            </button>
          )}
        </p>
        <button type="button" onClick={() => fireEgg("terminal-open")} className="min-h-11 font-mono hover:text-accent" aria-keyshortcuts="Control+k Meta+k">
          <span aria-hidden="true">&gt;_ </span>Ctrl K<span className="sr-only"> · Open command terminal</span>
        </button>
        <p className="col-span-2 font-mono sm:col-span-1 sm:justify-self-end">
          {"// see you, space cowboy."}
        </p>
      </div>
    </footer>
  );
}
