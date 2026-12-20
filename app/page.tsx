import { Contact } from "@/components/Contact";
import { About } from "@/components/About";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { Gallery } from "@/components/Gallery";
import { Footer } from "@/components/Footer";
import { Books } from "@/components/Books";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <About />
        <section id="notes" className="paper" aria-labelledby="notes-title">
          <div className="shell chapter college">
            <div>
              <p className="eyeline">03 / Education</p>
              <h2 id="notes-title">For the next<br />class at INSAT.</h2>
              <p>My first year at INSAT is in the MPI book, my second in GL. Each book opens a Google Drive folder with notes, exercises and practice exams, mostly in French.</p>
              <p lang="fr">Servez-vous, et faites passer.</p>
              <Link className="external" href="/archive/">Find a course <span aria-hidden="true">→</span></Link>
            </div>
            <Books />
          </div>
        </section>
        <Gallery />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
