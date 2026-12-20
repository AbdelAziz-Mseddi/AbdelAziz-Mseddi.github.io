"use client";

import { useEffect, useRef } from "react";
import { drawPass, flightDuration } from "./courier";

export function CourierPass({ playing, launch }: { playing: boolean; launch: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef({ seconds: -.55, launch });

  useEffect(() => {
    const layer = ref.current!;
    const ctx = layer.getContext("2d");
    if (!ctx) return;
    const flight = clock.current;
    if (launch !== flight.launch) {
      flight.launch = launch;
      flight.seconds = 0;
    }

    let visible = false, frame = 0, last = 0, timer = 0;
    let cssRadius = 1;
    const draw = () => {
      const {width,height} = layer;
      ctx.resetTransform();
      ctx.clearRect(0,0,width,height);
      if (flight.seconds<0 || flight.seconds>=flightDuration) return;
      ctx.translate(width/2,height/2);
      // The plasma image is 7.6 shadow radii across. This canvas spans 70%.
      const radius = width / (7.6 * .7);
      ctx.scale(radius,radius);
      drawPass(ctx,flight.seconds,cssRadius);
    };

    function tick(now: number) {
      if (last) flight.seconds += Math.min(.1,(now-last)/1000);
      last = now;
      draw();
      if (flight.seconds >= flightDuration) {
        flight.seconds = -22;
        last = 0;
        run();
      } else {
        frame = requestAnimationFrame(tick);
      }
    }

    function stop() {
      if (timer) {
        clearTimeout(timer);
        timer = 0;
        flight.seconds = Math.min(0,flight.seconds+(performance.now()-last)/1000);
      }
      cancelAnimationFrame(frame);
      last = 0;
    }
    function run() {
      stop();
      if (!playing || !visible || document.hidden) return;
      if (flight.seconds<0) {
        last = performance.now();
        timer = window.setTimeout(() => {
          last = timer = flight.seconds = 0;
          frame = requestAnimationFrame(tick);
        }, -flight.seconds*1000);
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    observer.observe(layer.closest(".gravity") ?? layer);
    const resize = new ResizeObserver(()=>{
      const width = layer.clientWidth;
      cssRadius = width / (7.6 * .7);
      layer.width = Math.min(1920, Math.round(width*Math.max(1.5,Math.min(2,window.devicePixelRatio))));
      layer.height = Math.round(layer.width*.75);
      draw();
    });
    resize.observe(layer);
    document.addEventListener("visibilitychange",run);
    return ()=>{
      stop();
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange",run);
    };
  },[playing,launch]);

  return <canvas ref={ref} className="courier-pass" aria-hidden="true" />;
}
