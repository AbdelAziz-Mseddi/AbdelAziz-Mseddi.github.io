import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Semesters } from "@/components/Semesters";

export const metadata = pageMetadata(
  "/archive/", "Course archive · AbdelAziz Mseddi",
  "Find your semester and open the MPI and GL course folders from my first two years at INSAT.",
  "archive",
);

export default function ArchivePage() {
  return (
    <>
      <Nav />
      <main className="library">
        <div className="shell">
          <Link href="/#notes"><span aria-hidden="true">←</span> Back to course notes</Link>
          <h1>Course archive<span>.</span></h1>
          <p>Search in French or English, then open a course or year folder on Google Drive. Most of my notes are in French. What’s available varies by course.</p>
          <Semesters />
        </div>
      </main>
      <Footer />
    </>
  );
}
