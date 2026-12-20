import type { Metadata } from "next";
import { pageMetadata, site } from "@/lib/metadata";
import "./globals.css";
import "./observatory.css";
import "./studies.css";
import "./edition.css";
import "./journey.css";
import "./transit.css";
import "./hero-refinement.css";
import "./work-refinement.css";
import "./project-index.css";
import "./folios.css";
import "./profile-refinement.css";
import "./courses-refinement.css";
import "./frames-refinement.css";
import "./contact-refinement.css";
import { KenzIndicator } from "@/components/eggs/KenzIndicator";
import { TakeHUD } from "@/components/eggs/TakeHUD";
import { Terminal } from "@/components/eggs/Terminal";
import { MainSoundtrack } from "@/components/MainSoundtrack";
import { ProjectFilter } from "@/components/ProjectFilter";

export const metadata: Metadata = {
  metadataBase: site,
  ...pageMetadata(
    "/", "AbdelAziz Mseddi — AI Engineer",
    "AbdelAziz Mseddi is a part-time AI engineer at Rém Data & AI and a software engineering student at INSAT in Tunis. Explore his projects, INSAT course notes and photography.",
    "home",
  ),
  icons: { icon: "/mark.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <KenzIndicator />
        <TakeHUD />
        <Terminal />
        <MainSoundtrack />
        <ProjectFilter>{children}</ProjectFilter>
      </body>
    </html>
  );
}
