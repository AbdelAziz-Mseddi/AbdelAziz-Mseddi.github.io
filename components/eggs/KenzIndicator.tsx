"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useKenzProgress } from "@/lib/eggs/kenz";
import { KenzConstellation } from "./KenzConstellation";
import styles from "./KenzConstellation.module.css";

export function KenzIndicator() {
  const path = usePathname();
  const { foundCount, total, allFound } = useKenzProgress();
  if (path === "/kenz" || path === "/kenz/") return null;

  const progress = `${foundCount}/${total}`;
  const label = allFound ? `Kenz unlocked · ${progress}` : `Kenz · ${progress} glyphs found`;
  const badge = (
    <>
      <KenzConstellation count={foundCount} miniature />
      {progress}
    </>
  );

  return (
    <>
      <span className="sr-only" role="status">{foundCount > 0 && label}</span>
      {allFound ? (
        <Link href="/kenz/" className={`kenz-indicator ${styles.badge}`}
          aria-label={`Open Kenz · ${progress} glyphs found`} title={label}>
          {badge}
          <span><span className={styles.name}>Kenz </span>unlocked ↗</span>
        </Link>
      ) : foundCount > 0 && (
        <div className={`kenz-indicator ${styles.badge}`} aria-hidden="true" title={label}>
          {badge}
        </div>
      )}
    </>
  );
}
