"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMainPlaying, pauseMain, playMain } from "@/lib/audio/mainTrack";

const sections = [
  ["work", "Work"], ["about", "About"], ["notes", "Course notes"], ["gallery", "Frames"],
];

export function Nav() {
  const playing = useMainPlaying();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState("");
  useEffect(() => {
    const items = [...sections,["contact"]].map(([id])=>document.getElementById(id)).filter(Boolean);
    let frame = 0;
    function update() {
      frame = 0;
      setScrolled(window.scrollY>60);
      const active = items.filter(item=>item!.getBoundingClientRect().top<window.innerHeight*.38);
      setSection(active.at(-1)?.id ?? "");
    }
    function queue() {if (!frame) frame=requestAnimationFrame(update);}
    update();
    window.addEventListener("scroll",queue,{passive:true});
    window.addEventListener("resize",queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll",queue);
      window.removeEventListener("resize",queue);
    };
  },[]);
  useEffect(() => {
    if (!open) return;
    const menu = document.getElementById("contents");
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus({preventScroll:true});
    }
    function leave(event: Event) {
      const target = event.target as Node;
      if (!menu?.contains(target) && !toggle.current?.contains(target)) setOpen(false);
    }
    menu?.querySelector("a")?.focus({preventScroll:true});
    window.addEventListener("keydown", dismiss);
    document.addEventListener("focusin",leave);
    document.addEventListener("pointerdown",leave);
    return () => {
      window.removeEventListener("keydown", dismiss);
      document.removeEventListener("focusin",leave);
      document.removeEventListener("pointerdown",leave);
    };
  }, [open]);
  return (
    <header className={"mast shell"+(scrolled?" docked":"")}>
      <Link className="signature" href="/#top" aria-label="AbdelAziz Mseddi — home" onClick={() => setOpen(false)}>
        <span aria-hidden="true" />
      </Link>
      <nav className={open ? "sections expanded" : "sections"} id="contents" aria-label="Sections">
        {sections.map(([anchor, label]) => <Link key={anchor} href={"/#" + anchor} aria-current={section===anchor?"location":undefined} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
      <div className="mast-actions">
        <button type="button" aria-pressed={playing} aria-label={playing ? "Pause soundtrack" : "Play soundtrack"} className="volume" onClick={() => playing ? pauseMain() : playMain()}>
          <span className="wave" aria-hidden="true">{[5, 11, 17, 8, 13, 6].map(height => <i key={height} style={{height, animationDelay: -height * .13 + "s"}} />)}</span>
          <span>Sound {playing ? "on" : "off"}</span>
        </button>
        <Link href="/#contact" className="outline" onClick={() => setOpen(false)}>Get in touch <span aria-hidden="true">↗</span></Link>
        <button className="menu" type="button" ref={toggle} aria-expanded={open} aria-controls="contents" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      </div>
    </header>
  );
}
