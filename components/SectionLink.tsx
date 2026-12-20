"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

type SectionProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string };

// Next owns the history entry so Back can restore the correct page after
// a fragment jump. Repeating the current hash still needs to scroll.
export function SectionLink({ href, ...props }: SectionProps) {
  return (
    <Link {...props} href={href} onNavigate={event => {
      if (href !== window.location.hash) return;
      event.preventDefault();
      document.getElementById(href.slice(1))?.scrollIntoView();
    }} />
  );
}
