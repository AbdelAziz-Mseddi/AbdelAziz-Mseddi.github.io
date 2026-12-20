import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Semesters } from "@/components/Semesters";

export const metadata: Metadata = {
  title: "Course archive · AbdelAziz Mseddi",
  description: "Find your semester and open the MPI and GL course folders from my first two years at INSAT.",
};

export default function ArchivePage() {
  return (
    <>
      <Nav />
      <main className="library">
        <div className="shell">
          <Link href="/#notes">← Back to education</Link>
          <h1>Course archive<span>.</span></h1>
          <p>I put these folders together during my first two years at INSAT. Use the subject index to find your semester, then open that year’s shared folder. Materials vary by course and most are in French.</p>
          <Semesters />
        </div>
      </main>
      <Footer />
    </>
  );
}
