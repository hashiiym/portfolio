import type { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { Badge } from '@/components/ui/Badge';
import { getPublicProjectsByWorld } from '@/lib/supabase-public';

export const metadata: Metadata = {
  title: 'Software Studio',
  description:
    '02 / The Digital World — Full-stack applications, AI systems, and digital products.',
  alternates: { canonical: '/software' },
};

export default async function SoftwareStudioPage() {
  const softwareProjects = await getPublicProjectsByWorld('software');

  return (
    <PageShell>
      <section className="pt-36 pb-24">
        <PageContainer>
          <div className="max-w-2xl mb-14">
            <TechnicalLabel className="mb-4">
              02 / THE DIGITAL WORLD
            </TechnicalLabel>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-4">
              Software Studio
            </h1>
            <p className="font-sans text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
              Transforming curiosity into digital experiences. Foundation route
              for web applications, AI workflows, and software architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {softwareProjects.map((project) => (
              <article
                key={project.id}
                className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6 sm:p-7 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="font-mono text-xs text-[var(--color-text-muted)]">
                      {project.previewRoute}
                    </span>
                    <span className="font-mono text-xs text-[#444444]">
                      {project.number}
                    </span>
                  </div>
                  <h2 className="font-sans text-xl font-medium text-white mb-2">
                    {project.title}
                  </h2>
                  <p className="font-sans text-sm leading-relaxed text-[var(--color-text-secondary)] mb-5">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.tech.map((item) => (
                      <Badge key={item}>{item}</Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-between gap-4">
                  <Link
                    href={project.detailsUrl}
                    className="font-mono text-xs uppercase tracking-[0.12em] text-white hover:underline underline-offset-4"
                  >
                    Open Case Study →
                  </Link>
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-[var(--color-text-muted)] hover:text-white transition-colors"
                    >
                      GitHub ↗
                    </a>
                  ) : (
                    <span className="font-mono text-xs text-[var(--color-text-muted)]">
                      Source link pending
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="rounded border border-dashed border-[var(--color-border)] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="font-mono text-xs text-[var(--color-text-muted)] leading-relaxed">
              Detailed Software Studio layout, product mockups, and system
              previews are scheduled for Phase 6.
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <Link
                href="/#projects"
                className="font-mono text-xs uppercase tracking-[0.12em] text-white hover:underline underline-offset-4"
              >
                ← Projects
              </Link>
              <Link
                href="/hardware"
                className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-text-muted)] hover:text-white transition-colors"
              >
                Hardware Lab →
              </Link>
            </div>
          </div>
        </PageContainer>
      </section>
    </PageShell>
  );
}
