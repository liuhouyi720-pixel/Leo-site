import type { Metadata } from 'next';
import { ProjectsBrowser } from '@/components/ProjectsBrowser';
import { getProjects } from '@/lib/content';
import '@/styles/projects.css';

export const metadata: Metadata = {
  title: "Projects | Leo's Site",
  description:
    "Explore Leo's work in healthcare strategy, financial modeling, voice AI, sports analytics, and machine learning through case studies, interactive demos, and research.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const [projects, { id }] = await Promise.all([getProjects(), searchParams]);
  projects.sort((a, b) => Number(b.featured) - Number(a.featured) || b.date.localeCompare(a.date));
  return (
    <main>
      <ProjectsBrowser projects={projects} id={id} />
    </main>
  );
}
