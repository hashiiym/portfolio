import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectCaseStudyLayout } from '@/components/projects/ProjectCaseStudyLayout';
import {
  getPublicProjectBySlug,
  getPublicProjectsByWorld,
  getPublicSiteSettings,
} from '@/lib/supabase-public';

type HardwareSlugPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = true;

export async function generateStaticParams() {
  const hardwareProjects = await getPublicProjectsByWorld('hardware');
  return hardwareProjects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: HardwareSlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug('hardware', slug);
  if (!project) return { title: 'Project Not Found' };

  return {
    title: `${project.title} — Hardware Lab`,
    description: project.description,
    alternates: { canonical: project.detailsUrl },
  };
}

export default async function HardwareCaseStudyPage({
  params,
}: HardwareSlugPageProps) {
  const { slug } = await params;
  const [project, siteSettings] = await Promise.all([
    getPublicProjectBySlug('hardware', slug),
    getPublicSiteSettings(),
  ]);

  if (!project) {
    notFound();
  }

  const enableAnimations =
    siteSettings.animationPreferences.enableAnimations &&
    !siteSettings.animationPreferences.reducedMotion;

  return (
    <ProjectCaseStudyLayout
      project={project}
      enableAnimations={enableAnimations}
    />
  );
}
