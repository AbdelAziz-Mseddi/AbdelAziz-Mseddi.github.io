import type { Metadata } from "next";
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
import { Flyby } from "@/components/eggs/Flyby";

export const metadata: Metadata = {
  title: "AbdelAziz Mseddi — AI Engineer",
  description: "AbdelAziz Mseddi is a part-time AI engineer at Rém Data & AI and a software engineering student at INSAT in Tunis. Explore his projects, INSAT course notes and photography.",
  icons: { icon: "/mark.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <KenzIndicator />
        <Flyby />
        <TakeHUD />
        <Terminal />
        <MainSoundtrack />
        <ProjectFilter>{children}</ProjectFilter>
      </body>
    </html>
  );
}
