import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { Badge } from '@/components/ui/Badge';
import { ProjectCoverVisual } from '@/components/projects/ProjectCoverVisual';
import {
  getPublicProjectBySlug,
  getPublicProjectsByWorld,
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
  const project = await getPublicProjectBySlug('software', slug);

  if (!project) {
    notFound();
  }

  const media = project.media ?? [];

  return (
    <PageShell>
      <section className="pt-24 pb-16 sm:pt-36 sm:pb-24">
        <PageContainer>
          <div className="mb-6 sm:mb-8">
            <Link
              href="/software"
              className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)] hover:text-white transition-colors"
            >
              ← Back to Software Studio
            </Link>
          </div>

          <div className="max-w-3xl mb-10 sm:mb-12">
            <TechnicalLabel className="mb-4">
              {project.schematicCode}
            </TechnicalLabel>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-4 leading-[1.12]">
              {project.title}
            </h1>
            <p className="font-sans text-[17px] leading-relaxed text-[var(--color-text-secondary)] mb-6">
              {project.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((item) => (
                <Badge key={item}>{item}</Badge>
              ))}
            </div>
          </div>

          <div className="rounded border border-[var(--color-border-subtle)] bg-[#0b0b0b] overflow-hidden mb-10">
            <div className="project-window-bar">
              <div className="project-window-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span className="project-window-route">
                {project.previewRoute}
              </span>
              <span className="project-window-code">
                {project.schematicCode}
              </span>
            </div>
            <div className="p-3.5 sm:p-6">
              <ProjectCoverVisual project={project} detail />
            </div>
          </div>

          {project.specs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
              {project.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5"
                >
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-text-muted)] mb-1">
                    {spec.label}
                  </span>
                  <span className="font-mono text-sm text-white">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <div className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6">
              <TechnicalLabel className="mb-3">Overview</TechnicalLabel>
              <p className="font-sans text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {project.caseStudy.overview}
              </p>
            </div>
            <div className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6">
              <TechnicalLabel className="mb-3">Architecture</TechnicalLabel>
              <p className="font-sans text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {project.caseStudy.architectureSummary ??
                  'Detailed software architecture notes pending.'}
              </p>
            </div>
          </div>

          {media.length > 0 ? (
            <div className="mb-10">
              <TechnicalLabel className="mb-4">
                Application Previews
              </TechnicalLabel>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {media.map((item) => (
                  <figure
                    key={item.id}
                    className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.alt}
                      className="w-full h-56 object-cover grayscale"
                      loading="lazy"
                    />
                    {item.caption ? (
                      <figcaption className="p-3 font-mono text-xs text-[var(--color-text-muted)]">
                        {item.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-[var(--color-border-subtle)]">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="showcase-lab-link"
              >
                <span>View Source on GitHub</span>
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="font-mono text-xs text-[var(--color-text-muted)]">
                Repository link pending verification
              </span>
            )}
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="showcase-lab-link"
              >
                <span>Live Application</span>
                <span aria-hidden="true">↗</span>
              </a>
            ) : null}
          </div>
        </PageContainer>
      </section>
    </PageShell>
  );
}
