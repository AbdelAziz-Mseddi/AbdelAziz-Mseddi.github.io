"use client";

import { score } from "@/lib/audio/score";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMainPlaying, pauseMain, playMain } from "@/lib/audio/mainTrack";
import { Signature } from "./Signature";
import { ChargeLink } from "./eggs/ChargeLink";
import { TerminalHint } from "./eggs/TerminalHint";

const sections = [
  ["work", "Work"], ["about", "About"], ["notes", "Course notes"], ["gallery", "Frames"],
];

export function Nav() {
  const path = usePathname();
  // Let the browser revisit an anchor even after the reader scrolls away from it.
  const SectionLink = path === "/" ? "a" : Link;
  const playing = useMainPlaying();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState("");
  const current = path.startsWith("/work/") ? "work" : path.startsWith("/archive") ? "notes" : section;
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
    const wide = window.matchMedia("(min-width: 861px)");
    const collapse = () => setOpen(false);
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
    wide.addEventListener("change",collapse);
    window.addEventListener("keydown", dismiss);
    document.addEventListener("focusin",leave);
    document.addEventListener("pointerdown",leave);
    return () => {
      wide.removeEventListener("change",collapse);
      window.removeEventListener("keydown", dismiss);
      document.removeEventListener("focusin",leave);
      document.removeEventListener("pointerdown",leave);
    };
  }, [open]);
  return (
    <header className={"mast shell"+(scrolled?" docked":"")}>
      <ChargeLink as={SectionLink} className="signature" href="/#top" aria-label="AbdelAziz Mseddi (Zizou) — home" onClick={() => setOpen(false)}>
        {(expanded) => <Signature expanded={expanded} />}
      </ChargeLink>
      <nav className={open ? "sections expanded" : "sections"} id="contents" aria-label="Sections">
        {sections.map(([anchor, label], index) => (
          <SectionLink key={anchor} href={"/#" + anchor} aria-current={current===anchor?"location":undefined}
            onClick={() => setOpen(false)}>
            <span className="section-number" aria-hidden="true">0{index+1}</span>
            {label}
          </SectionLink>
        ))}
      </nav>
      <div className="mast-actions">
        <TerminalHint />
        <button type="button" data-score-toggle aria-pressed={playing} aria-label={playing ? "Sound on, pause Last Light" : "Sound off, play Last Light"} title={score.title + " · Observatory soundtrack"} className="volume" onClick={() => playing ? pauseMain() : playMain()}>
          <span className="wave" aria-hidden="true">{[5, 11, 17, 8, 13, 6].map(height => <i key={height} style={{height, animationDelay: -height * .13 + "s"}} />)}</span>
          <span className="sound-state"><span>Sound </span>{playing ? "on" : "off"}</span>
        </button>
        <SectionLink href="/#contact" className="outline" aria-current={current==="contact"?"location":undefined} onClick={() => setOpen(false)}>Get in touch <span aria-hidden="true">↗</span></SectionLink>
        <button className="menu" type="button" ref={toggle} aria-expanded={open} aria-controls="contents" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      </div>
    </header>
  );
}
