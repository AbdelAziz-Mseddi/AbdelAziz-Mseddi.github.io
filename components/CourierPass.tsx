"use client";

import { useEffect, useRef } from "react";
import { captureTime, drawPass, flightDuration } from "./courier";

const sessionKey = "observatory:courier-flown";
let flown = false;

function hasFlown() {
  if (!flown) {
    try {
      flown = window.sessionStorage.getItem(sessionKey) === "1";
    } catch {
      // The in-memory flag still survives client-side navigation.
    }
  }
  return flown;
}

function markFlown() {
  if (flown) return;
  flown = true;
  try {
    window.sessionStorage.setItem(sessionKey, "1");
  } catch {
    // Storage may be blocked or full.
  }
}

type Props = {
  active: boolean;
  playing: boolean;
  onActiveChange: (active: boolean) => void;
  onCapture: () => void;
};

export function CourierPass({ active, playing, onActiveChange, onCapture }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const seconds = useRef(0);

  // Switching to reduced motion unmounts the canvas and ends the pass.
  useEffect(() => () => onActiveChange(false), [onActiveChange]);

  useEffect(() => {
    if (!active && (!playing || hasFlown())) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const layer = ref.current!;
    const ctx = layer.getContext("2d");
    if (!ctx) {
      if (active) onActiveChange(false);
      return;
    }

    let visible = false, disposed = false;
    let frame = 0, timer = 0, last = 0, cssRadius = 1;
    const draw = () => {
      const {width,height} = layer;
      ctx.resetTransform();
      ctx.clearRect(0,0,width,height);
      if (motion.matches || seconds.current >= flightDuration) return;
      ctx.translate(width/2,height/2);
      // The plasma image is 7.6 shadow radii across. This canvas spans 70%.
      const radius = width / (7.6 * .7);
      ctx.scale(radius,radius);
      drawPass(ctx,seconds.current,cssRadius);
    };

    function canPlay() {
      return !disposed && playing && visible && !document.hidden && !motion.matches;
    }

    function tick(now: number) {
      if (!canPlay()) return;
      const previous = seconds.current;
      if (last) seconds.current += Math.min(.1,(now-last)/1000);
      last = now;
      draw();
      if (previous < captureTime && seconds.current >= captureTime) onCapture();
      if (seconds.current >= flightDuration) {
        dispose();
        seconds.current = 0;
        onActiveChange(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    }

    function update() {
      if (disposed) return;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      last = 0;
      if (!canPlay()) return;
      if (active) {
        frame = requestAnimationFrame(tick);
      } else {
        // Only the first pass has a lead-in. A logo click cancels it.
        timer = window.setTimeout(() => {
          if (canPlay() && !hasFlown()) onActiveChange(true);
        }, 550);
      }
    }

    const observer = new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    });
    const resize = new ResizeObserver(() => {
      if (disposed) return;
      const width = layer.clientWidth;
      cssRadius = width / (7.6 * .7);
      layer.width = Math.min(1920, Math.round(width*Math.max(1.5,Math.min(2,window.devicePixelRatio))));
      layer.height = Math.round(layer.width*.75);
      draw();
    });
    function dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange",update);
    }

    if (active) {
      markFlown();
      resize.observe(layer);
    }
    observer.observe(layer.closest(".gravity") ?? layer);
    document.addEventListener("visibilitychange",update);
    return dispose;
  }, [active, playing, onActiveChange, onCapture]);

  return <canvas ref={ref} className="courier-pass" aria-hidden="true" />;
}
