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
        <section id="notes" className="paper">
          <div className="shell chapter college">
            <div>
              <p className="eyeline">03 / Education</p>
              <h2>For the next<br/>class at INSAT.</h2>
              <p>These are the folders I wish I’d had on day one. I organized notes, exercises and exam prep from my first two years by module. Most are in French.</p>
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
