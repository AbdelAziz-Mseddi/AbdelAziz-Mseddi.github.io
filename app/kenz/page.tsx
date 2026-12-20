"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { KenzConstellation } from "@/components/eggs/KenzConstellation";
import { fireEgg } from "@/lib/eggs/eggBus";
import { KENZ_TOTAL, useKenzProgress } from "@/lib/eggs/kenz";
import { noteDelays, playVariation } from "./variation";
import styles from "./page.module.css";

// A fixed sky across every stage of the hunt, including the static export.
function starField(seed: number, size: number) {
  function coordinate() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 2 ** 32 * 600);
  }
  return Array.from({ length: size }, () => `M${coordinate()} ${coordinate()}h.1`).join("");
}

const dust = starField(2001, 440);
const pinpoints = starField(24, 92);

function StarChart({ count, playing }: { count: number; playing: boolean }) {
  const complete = count >= KENZ_TOTAL;
  return (
    <div className={styles.chart} role="img" aria-label={complete
      ? "Six stars trace AbdelAziz Mseddi’s initials, AM."
      : `Constellation with ${count} of ${KENZ_TOTAL} stars lit`}>
      <svg viewBox="0 0 600 600" fill="none" aria-hidden="true">
        <g strokeLinecap="round" className={styles.sky}>
          <path d={dust} stroke="#c8d8ff" strokeOpacity=".42" strokeWidth="1.1" />
          <path d={pinpoints} stroke="#ffe9ce" strokeOpacity=".72" strokeWidth="1.75" />
        </g>
        <g transform="translate(300 300)" stroke="#efc29a">
          <circle r="253" opacity=".38" strokeWidth="6" pathLength="720" strokeDasharray=".52 3.48" />
          <circle r="253" opacity=".72" strokeWidth="14" pathLength="720" strokeDasharray=".8 29.2" />
          <path d="M0-278v42M0 278v-42M-278 0h42M278 0h-42" opacity=".65" />
          <circle r="239" opacity=".26" />
          <circle r="239" stroke="var(--gold)" strokeWidth="2" pathLength={KENZ_TOTAL}
            strokeDasharray={`${count} ${KENZ_TOTAL}`} transform="rotate(-90)" />
          <g transform="rotate(-22)">
            <ellipse rx="312" ry="123" opacity=".24" />
            <ellipse rx="297" ry="117" opacity=".22" strokeDasharray="1 6" />
            <path d="M-312 0a312 123 0 0 0 312 123" opacity=".55" />
          </g>
        </g>
      </svg>
      <div className={styles.signature}>
        <KenzConstellation count={count} noteDelays={playing ? noteDelays : undefined} />
      </div>
    </div>
  );
}

function Treasure() {
  const [piece, setPiece] = useState<ReturnType<typeof playVariation> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!piece) return;
    function leave() {
      piece?.stop();
      setPiece(null);
    }
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      piece.stop();
    };
  }, [piece]);

  function toggleMusic() {
    if (piece) {
      piece.stop();
      setPiece(null);
      return;
    }
    setFailed(false);
    try {
      setPiece(playVariation((error) => {
        setPiece(null);
        setFailed(error);
      }));
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      <div className={styles.copy}>
        <p className={styles.progress}>{KENZ_TOTAL}/{KENZ_TOTAL} glyphs <span>/</span> Unlocked</p>
        <h1>Kenz <span lang="ar" dir="rtl">كنز</span></h1>
        <p className={styles.message}>
          Kenz means treasure in Arabic. Thanks for looking this closely.
          I left you six notes, one for each star.
        </p>
        <button type="button" onClick={toggleMusic} className={styles.play}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={piece ? "M3 3h10v10H3z" : "M3 1.8 14 8 3 14.2Z"} />
          </svg>
          {piece ? "Stop" : "Play"} Last Light <span>· Variation</span>
        </button>
        {failed && <p role="status" className={styles.error}>Couldn’t play the variation in this browser.</p>}
        <button type="button" onClick={() => fireEgg("terminal-open")} className={styles.hint}>
          Try <code>plan-sequence</code> in the terminal <span aria-hidden="true">↗</span>
        </button>
      </div>
      <StarChart count={KENZ_TOTAL} playing={!!piece} />
    </>
  );
}

export default function KenzPage() {
  const { foundCount, total, allFound } = useKenzProgress();

  return (
    <div className="flex flex-1 flex-col">
      <Nav />
      <main className={`shell ${styles.stage}`}>
        {allFound ? <Treasure /> : (
          <>
            <div className={styles.copy}>
              <p className={styles.progress}>{foundCount}/{total} glyphs <span>/</span> Locked</p>
              <h1>Kenz<span>.</span></h1>
              <p className={styles.message}>
                I hid six small lights among my projects. Each one you find adds a star here.
              </p>
              <Link className={styles.back} href="/#directory">
                <span aria-hidden="true">←</span> Back to the project index
              </Link>
            </div>
            <StarChart count={foundCount} playing={false} />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
