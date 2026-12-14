import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectCaseStudyLayout } from '@/components/projects/ProjectCaseStudyLayout';
import {
  getPublicProjectBySlug,
  getPublicProjectsByWorld,
  getPublicSiteSettings,
} from '@/lib/supabase-public';

type SoftwareSlugPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = true;

export async function generateStaticParams() {
  const softwareProjects = await getPublicProjectsByWorld('software');
  return softwareProjects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: SoftwareSlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug('software', slug);
  if (!project) return { title: 'Project Not Found' };

  return {
    title: `${project.title} — Software Studio`,
    description: project.description,
    alternates: { canonical: project.detailsUrl },
  };
}

export default async function SoftwareCaseStudyPage({
  params,
}: SoftwareSlugPageProps) {
  const { slug } = await params;
  const [project, siteSettings] = await Promise.all([
    getPublicProjectBySlug('software', slug),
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
