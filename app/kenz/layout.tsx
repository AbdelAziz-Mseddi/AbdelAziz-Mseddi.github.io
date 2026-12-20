import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/metadata";

// Shared links keep the main illustration so the hidden page stays a surprise.
export const metadata: Metadata = {
  ...pageMetadata("/kenz/", "Kenz · AbdelAziz Mseddi", "A hidden detail in the portfolio of AbdelAziz Mseddi.", "home"),
  robots: { index: false },
};

export default function KenzLayout({ children }: { children: ReactNode }) {
  return children;
}
