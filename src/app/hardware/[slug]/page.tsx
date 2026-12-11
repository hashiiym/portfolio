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
  const project = await getPublicProjectBySlug('hardware', slug);

  if (!project) {
    notFound();
  }

  const components = project.components ?? [];
  const media = project.media ?? [];

  return (
    <PageShell>
      <section className="pt-24 pb-16 sm:pt-36 sm:pb-24">
        <PageContainer>
          <div className="mb-6 sm:mb-8">
            <Link
              href="/hardware"
              className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)] hover:text-white transition-colors"
            >
              ← Back to Hardware Lab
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

          <div className="rounded border border-[var(--color-border-subtle)] bg-[#0b0b0b] p-3.5 sm:p-6 mb-8 sm:mb-10 project-visual--blueprint">
            <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4 font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
              <span className="shrink-0">{project.coverImage ? 'Project cover' : 'Project visual'}</span>
              <span className="truncate">{project.previewRoute}</span>
            </div>
            <ProjectCoverVisual project={project} detail />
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
                  'Detailed hardware architecture documentation pending.'}
              </p>
            </div>
          </div>

          {components.length > 0 ? (
            <div className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6 mb-10">
              <TechnicalLabel className="mb-4">
                Hardware Components (BOM)
              </TechnicalLabel>
              <div className="divide-y divide-[var(--color-border-subtle)]">
                {components.map((comp) => (
                  <div
                    key={comp.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div>
                      <span className="font-sans text-sm font-medium text-white">
                        {comp.name}
                      </span>
                      {comp.partNumber ? (
                        <span className="ml-2 font-mono text-xs text-[var(--color-text-muted)]">
                          [{comp.partNumber}]
                        </span>
                      ) : null}
                      {comp.notes ? (
                        <p className="font-sans text-xs text-[var(--color-text-secondary)] mt-1">
                          {comp.notes}
                        </p>
                      ) : null}
                    </div>
                    <div className="font-mono text-xs text-[var(--color-text-muted)] flex items-center gap-4">
                      {comp.specification ? (
                        <span>{comp.specification}</span>
                      ) : null}
                      {comp.quantity ? <span>QTY {comp.quantity}</span> : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {media.length > 0 ? (
            <div className="mb-10">
              <TechnicalLabel className="mb-4">
                Prototype &amp; Schematic Media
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
            {project.docsUrl ? (
              <a
                href={project.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="showcase-lab-link"
              >
                <span>Documentation</span>
                <span aria-hidden="true">↗</span>
              </a>
            ) : null}
          </div>
        </PageContainer>
      </section>
    </PageShell>
  );
}
