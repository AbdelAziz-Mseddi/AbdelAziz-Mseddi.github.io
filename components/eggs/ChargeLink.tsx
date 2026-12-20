"use client";

import type Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import styles from "./ChargeLink.module.css";

const TAP_MS = 300;
const CHARGE_MS = 1300;
const DECAY_MS = 420;
const MAX_READOUT = 9001;

type Press = {
  input: number | "Enter" | " "; // Pointer ID or activation key
  start: number;
};

function levelAt(elapsed: number) {
  return Math.min(1, Math.max(0, (elapsed - TAP_MS) / (CHARGE_MS - TAP_MS)));
}

function modified(event: KeyboardEvent | PointerEvent) {
  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
}

export function ChargeLink({
  as: SectionLink,
  onClick,
  className,
  children,
  ...props
}: {
  as: "a" | typeof Link;
  href: string;
  "aria-label": string;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
  className: string;
  children: (expanded: boolean) => ReactNode;
}) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const suppressClick = useRef(false);
  const [level, setLevel] = useState(0);
  const [over, setOver] = useState(false);
  const [focused, setFocused] = useState(false);
  const expanded = over || focused;

  useEffect(() => {
    const link = anchor.current;
    if (!link) return;
    const disabled = window.matchMedia("(prefers-reduced-motion: reduce), print");
    const listeners = new AbortController();
    const { signal } = listeners;
    let press: Press | null = null;
    let frame = 0;

    function start(input: Press["input"]) {
      cancelAnimationFrame(frame);
      setLevel(0);
      const started = performance.now();
      press = { input, start: started };
      frame = requestAnimationFrame(function charge(now) {
        const level = levelAt(now - started);
        if (level > 0) setLevel(level);
        if (level < 1) frame = requestAnimationFrame(charge);
      });
    }

    // Decide on release, even if the last frame was delayed or stopped at max.
    function finish(cancelled = false) {
      if (!press) return false;
      const end = performance.now();
      const elapsed = end - press.start;
      const tap = !cancelled && elapsed < TAP_MS;
      if (typeof press.input === "number") suppressClick.current = !tap;
      press = null;
      cancelAnimationFrame(frame);
      const peak = levelAt(elapsed);
      if (peak > 0) {
        setLevel(peak);
        frame = requestAnimationFrame(function decay(now) {
          const remaining = Math.max(0, peak - Math.max(0, now - end) / DECAY_MS);
          setLevel(remaining);
          if (remaining > 0) frame = requestAnimationFrame(decay);
        });
      }
      return tap;
    }

    function reset() {
      if (typeof press?.input === "number") suppressClick.current = true;
      press = null;
      cancelAnimationFrame(frame);
      setLevel(0);
    }

    // Implicit touch capture can keep pointerleave from firing outside the mark.
    const outside = (event: PointerEvent) => {
      const box = link.getBoundingClientRect();
      return event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom;
    };

    function cancelPointer(event: PointerEvent) {
      if (event.pointerId === press?.input) finish(true);
    }

    link.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0 || press) return;
      suppressClick.current = false;
      if (!disabled.matches && !modified(event)) start(event.pointerId);
    }, { signal });
    link.addEventListener("pointermove", (event) => {
      if (event.pointerId === press?.input && outside(event)) finish(true);
    }, { signal });
    link.addEventListener("pointerup", (event) => {
      if (event.pointerId === press?.input) finish(outside(event));
    }, { signal });
    link.addEventListener("pointerleave", cancelPointer, { signal });
    link.addEventListener("pointercancel", cancelPointer, { signal });
    link.addEventListener("lostpointercapture", cancelPointer, { signal });
    link.addEventListener("contextmenu", (event) => {
      if (typeof press?.input === "number") event.preventDefault();
    }, { signal });

    // Enter normally follows the link on keydown. Defer to keyup for a tap
    // and use the real anchor so Next and same-page links keep their behavior.
    link.addEventListener("keydown", (event) => {
      if (disabled.matches || (event.key !== "Enter" && event.key !== " ")) return;
      if (modified(event) && !press) return;
      event.preventDefault();
      if (!press && !event.repeat) start(event.key);
    }, { signal });
    link.addEventListener("keyup", (event) => {
      if (press?.input === event.key && finish()) link.click();
    }, { signal });
    link.addEventListener("blur", reset, { signal });
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") finish(true);
    }, { signal });
    window.addEventListener("blur", reset, { signal });
    document.addEventListener("visibilitychange", reset, { signal });
    disabled.addEventListener("change", reset, { signal });

    return () => {
      listeners.abort();
      reset();
    };
  }, [SectionLink]);

  function activate(event: MouseEvent<HTMLAnchorElement>) {
    // A cancelled pointer might never click. Leave keyboard and assistive
    // activations alone, even when the previous gesture was cancelled.
    const native = event.nativeEvent;
    const pointer = event.detail > 0 || ("pointerType" in native && native.pointerType);
    if (suppressClick.current && pointer) {
      suppressClick.current = false;
      event.preventDefault();
      return;
    }
    onClick(event);
  }

  return (
    <>
      <SectionLink
        {...props}
        ref={anchor}
        onClick={activate}
        data-expanded={expanded || undefined}
        onPointerEnter={() => setOver(true)}
        onPointerLeave={() => setOver(false)}
        onPointerCancel={() => setOver(false)}
        onFocus={event => setFocused(event.currentTarget.matches(":focus-visible"))}
        onBlur={() => setFocused(false)}
        className={`${className} ${styles.link}${level ? " " + styles.glow : ""}`}
        style={level ? { "--charge": level } as CSSProperties : undefined}
      >
        {children(expanded)}
      </SectionLink>
      {level > 0 && (
        <samp className={styles.readout} aria-hidden="true">
          <span>{Math.floor(level * MAX_READOUT)}</span>
          {level === 1 && <span>{" // limit exceeded"}</span>}
        </samp>
      )}
    </>
  );
}
