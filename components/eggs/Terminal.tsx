"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { onEgg } from "@/lib/eggs/eggBus";
import { useKenzProgress } from "@/lib/eggs/kenz";
import { getMoonPhase, isRamadan } from "@/lib/eggs/moon";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useSingleTakeMode, setSingleTake } from "@/lib/eggs/singleTake";

type Line = { type: "input" | "output"; text: string };

const COMMANDS = ["fly", "kenz", "moon", "powerlevel", "whoami", "help", "exit"];
const UNLOCKED_COMMANDS = [...COMMANDS, "plan-sequence"];

function isTypingTarget(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    (el as HTMLElement).isContentEditable
  );
}

export function Terminal() {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const { foundCount, total, allFound } = useKenzProgress();
  const singleTake = useSingleTakeMode();
  const commands = allFound ? UNLOCKED_COMMANDS : COMMANDS;

  function close() {
    setOpen(false);
    // Focusing the terminal dismisses the mobile menu and hides its links.
    const previous = restoreFocusRef.current;
    const target = previous?.closest("#contents") && !previous.getClientRects().length
      ? document.querySelector<HTMLButtonElement>('[aria-controls="contents"]')
      : previous;
    target?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (open) return;
    function show(event: Event) {
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      restoreFocusRef.current = document.activeElement as HTMLElement;
      setOpen(true);
    }
    function onKeyDown(e: KeyboardEvent) {
      const isTilde = e.key === "`" || e.key === "~";
      const isCtrlK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k";
      if (isCtrlK || (isTilde && !isTypingTarget(document.activeElement))) show(e);
    }
    const unsubscribe = onEgg("terminal-open", show);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      unsubscribe();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    let listed = false;

    function onKeyDown(e: KeyboardEvent) {
      if (e.isComposing) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) {
        listed = false;
        return;
      }
      e.preventDefault();

      // Complete a partial command. A blank or complete prompt lets Tab
      // reach the transcript, the unlock link and the close button.
      const input = inputRef.current;
      if (input && document.activeElement === input && !e.shiftKey) {
        const prefix = input.value.trim().toLowerCase();
        if (prefix && !commands.includes(prefix)) {
          const matches = commands.filter((cmd) => cmd.startsWith(prefix));
          if (matches.length === 1) {
            setValue(matches[0]);
            return;
          }
          if (matches.length > 1 && !listed) {
            print(matches.join("  "));
            listed = true;
            return;
          }
        }
      }

      listed = false;
      const targets = Array.from(panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button, input, [tabindex="0"]'
      ));
      const index = targets.indexOf(document.activeElement as HTMLElement);
      targets[(index + (e.shiftKey ? -1 : 1) + targets.length) % targets.length]?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, commands]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [lines, open]);

  function print(text: string) {
    setLines((prev) => [...prev, { type: "output", text }]);
  }

  function run(raw: string) {
    const cmd = raw.trim().toLowerCase();
    setLines((prev) => [...prev, { type: "input", text: raw }]);

    switch (cmd) {
      case "fly":
        if (reducedMotion) {
          print("// grounded. reduced motion is on.");
        } else {
          print("// look for the gold ship beside my job title on the home page.");
        }
        break;
      case "kenz":
        print(
          allFound
            ? `// ${foundCount}/${total} · Kenz unlocked. Type plan-sequence to ${singleTake ? "cut" : "start"} a single take.`
            : `// Kenz · ${foundCount}/${total} glyphs found`
        );
        break;
      case "plan-sequence":
        if (!allFound) {
          print(`// locked. ${foundCount}/${total} glyphs found.`);
        } else {
          setSingleTake(!singleTake);
          if (singleTake) print("// cut.");
          else if (reducedMotion) print("// rolling. reduced motion keeps the viewfinder still.");
          else print("// rolling. the clock keeps running across pages.");
        }
        break;
      case "moon": {
        const now = new Date();
        const { name } = getMoonPhase(now);
        print(isRamadan(now) ? `${name}. Ramadan Mubarak.` : name);
        break;
      }
      case "powerlevel":
        print("// reading power level... sensor fried. try again never.");
        break;
      case "whoami":
        print("AbdelAziz Mseddi (Zizou), part-time AI engineer at Rém Data & AI.");
        print("Search, backend services, infrastructure and a soft spot for C.");
        break;
      case "help":
        print(commands.join("  "));
        break;
      case "exit":
        close();
        break;
      default:
        print("// not a command I recognize. try `help`.");
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    run(value);
    setValue("");
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto overscroll-contain bg-background/80 px-4 pt-[15dvh] pb-8 backdrop-blur-sm"
      onClick={close}
      style={reducedMotion ? undefined : { animation: "story-fade 120ms ease-out" }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command terminal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl border border-border-strong bg-[#0c0d0f] px-4 font-mono text-sm shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-2 border-b border-border text-xs text-muted">
          {allFound ? (
            <Link href="/kenz/" onNavigate={close} className="flex min-h-11 items-center text-accent hover:underline">
              {foundCount}/{total} · Kenz unlocked ↗
            </Link>
          ) : (
            <span className="tracking-wider uppercase">Terminal</span>
          )}
          <button type="button" aria-label="Close terminal" onClick={close}
            className="-mr-3 grid size-11 place-items-center hover:text-accent">
            <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" aria-hidden="true">
              <path d="m3 3 10 10M13 3 3 13" />
            </svg>
          </button>
        </div>
        <div
          ref={logRef}
          role="log"
          aria-label="Terminal output"
          aria-live="polite"
          aria-relevant="additions"
          tabIndex={lines.length ? 0 : -1}
          className="mt-3 max-h-[min(40dvh,16rem)] overflow-y-auto overscroll-contain whitespace-pre-wrap [overflow-wrap:anywhere] empty:mt-0"
        >
          {lines.map((line, i) => (
            <p key={i} className={line.type === "input" ? "text-foreground" : "text-muted"}>
              {line.type === "input" ? `> ${line.text}` : line.text}
            </p>
          ))}
        </div>
        <form onSubmit={onSubmit} className="flex items-center gap-2 py-2">
          <span className="text-accent" aria-hidden="true">{">"}</span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-foreground caret-accent outline-none sm:text-sm"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Terminal command input"
            placeholder="Type help"
          />
          {allFound && !value && (
            <button type="button" className="min-h-11 text-xs text-muted hover:text-accent"
              aria-label="Fill command plan-sequence"
              onClick={() => {
                setValue("plan-sequence");
                inputRef.current?.focus();
              }}>
              plan-sequence <span aria-hidden="true">↖</span>
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
