import type { Metadata } from 'next';
import { ProjectsBrowser } from '@/components/ProjectsBrowser';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getProjects } from '@/lib/content';
import '@/styles/projects.css';

export const metadata: Metadata = {
  title: "Projects | Leo's Site",
  description:
    "Explore Leo's work in healthcare strategy, financial modeling, voice AI, sports analytics, and machine learning through case studies, interactive demos, and research.",
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="projects-page">
      <SiteHeader activePage="projects" ctaMode="resume" />

      <main className="container page-main projects-main">
        <section className="projects-intro" aria-labelledby="projects-title">
          <p className="projects-eyebrow">Selected work</p>
          <h1 className="page-title" id="projects-title">
            Projects
          </h1>
          <p className="page-subtitle">
            Turning data into a clearer view of the game, the economy, and everyday decisions.
          </p>
        </section>

        <ProjectsBrowser projects={projects} />
      </main>

      <SiteFooter variant="projects" />
    </div>
  );
}
