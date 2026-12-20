import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { getAllProjects, getProject } from "@/lib/content";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ProjectDetail } from "@/components/ProjectDetail";

type ProjectPageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const project = getProject((await params).id);
  if (!project) notFound();

  const title = `${project.title} | AbdelAziz Mseddi`;
  const description = project.result
    ? `${project.result}. ${project.blurb}`
    : project.blurb;

  return pageMetadata(`/work/${project.id}/`, title, description, project.id);
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const project = getProject(id);
  if (!project) notFound();

  return (
    <div className="flex flex-1 flex-col">
      <Nav />
      <main className="flex-1 pt-24">
        <ProjectDetail project={project} />
      </main>
      <Footer />
    </div>
  );
}
