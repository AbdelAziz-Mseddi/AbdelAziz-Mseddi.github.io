"use client";

import Link from "next/link";
import { useKenzProgress } from "@/lib/eggs/kenz";

export function KenzIndicator() {
  const { foundCount, total, allFound } = useKenzProgress();
  if (!foundCount) return null;

  const dots = Array.from({ length: total }, (_, i) => (
    <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < foundCount ? "bg-accent-warm" : "bg-border-strong"}`} />
  ));
  const className = "kenz-indicator fixed right-4 z-40 flex items-center gap-1.5 rounded-full border border-border-strong bg-background/80 px-3 py-1.5 backdrop-blur-sm";
  const progress = `Kenz · ${foundCount}/${total}`;

  if (allFound) {
    return (
      <Link href="/kenz/" className={className} title="Open Kenz" aria-label="Open Kenz">
        {dots}
      </Link>
    );
  }
  return <div className={className} title={progress} role="img" aria-label={progress}>{dots}</div>;
}
