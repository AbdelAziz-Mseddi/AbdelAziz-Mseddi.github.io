"use client";

import { useEffect } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { onEgg } from "@/lib/eggs/eggBus";

export function Flyby() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const planes = new Set<HTMLCanvasElement>();
    let disposed = false;
    const unsubscribe = onEgg("fly", async event => {
      // Give the hero first choice of route, independent of listener order.
      await Promise.resolve();
      if (event.defaultPrevented || disposed) return;
      const {drawTransit} = await import("../courier");
      if (disposed || planes.size >= 3) return;
      const layer = document.createElement("canvas");
      const ctx = layer.getContext("2d");
      if (!ctx) return;
      layer.className = "craft-flyby fixed left-0 z-40 w-full pointer-events-none";
      layer.setAttribute("aria-hidden","true");
      layer.style.top = (15 + 50*Math.random())+"%";
      layer.width = Math.min(3200,innerWidth*2);
      // Keep the wings under 68 CSS pixels even on ultrawide monitors.
      const unit = Math.min(150 * layer.width / innerWidth,layer.width/6);
      layer.height = Math.ceil(unit*1.76);
      layer.style.height = layer.height*innerWidth/layer.width+"px";
      document.body.appendChild(layer);
      planes.add(layer);
      const start = performance.now();
      const duration = Math.min(5200, 1800+innerWidth*1.8);
      const length = layer.width/unit+3;
      const draw = (now: number) => {
        if (now-start > duration || disposed) {
          layer.remove();
          planes.delete(layer);
          return;
        }
        ctx.resetTransform();
        ctx.clearRect(0,0,layer.width,layer.height);
        ctx.translate(layer.width/2,layer.height/2);
        ctx.scale(unit,unit);
        drawTransit(ctx,2.1+((now-start)/duration-.5)*length/1.54);
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    });
    return () => {
      disposed = true;
      unsubscribe();
      for (const layer of planes) layer.remove();
    };
  },[reduced]);
  return null;
}
