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
          <Link href="/#notes">← Back to education</Link>
          <h1>Course archive<span>.</span></h1>
          <p>Search my first two years at INSAT by subject or semester, then open the shared folder for that year. Materials vary by course and most are in French.</p>
          <Semesters />
        </div>
      </main>
      <Footer />
    </>
  );
}
