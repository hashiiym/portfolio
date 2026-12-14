import type { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { EmptyState } from '@/components/ui/EmptyState';
import { SoftwareProjectCard } from '@/components/software/SoftwareProjectCard';
import { getPublicProjectsByWorld } from '@/lib/supabase-public';

export const metadata: Metadata = {
  title: 'Software Studio',
  description:
    '02 / The Digital World — Full-stack applications, AI systems, and digital products.',
  alternates: { canonical: '/software' },
};

export default async function SoftwareStudioPage() {
  const softwareProjects = await getPublicProjectsByWorld('software');
  const isCompactGrid = softwareProjects.length >= 3;

  return (
    <PageShell>
      <section className="pt-28 pb-16 sm:pt-36 sm:pb-24">
        <PageContainer>
          <div className="max-w-2xl mb-10 sm:mb-12">
            <TechnicalLabel className="mb-4">
              02 / THE DIGITAL WORLD
            </TechnicalLabel>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-4 leading-[1.12]">
              Software Studio
            </h1>
            <p className="font-sans text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
              Transforming curiosity into digital experiences. Full-stack web
              applications, machine learning workflows, and interactive product
              systems.
            </p>
          </div>

          {softwareProjects.length > 0 ? (
            <div
              className={`projects-grid mb-12${
                isCompactGrid ? ' projects-grid--compact' : ''
              }`}
            >
              {softwareProjects.map((project, index) => (
                <SoftwareProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="mb-12">
              <EmptyState
                label="02 / THE DIGITAL WORLD"
                title="No published software projects yet."
                description="Published software products will appear here once marked public and published."
                actionHref="/#projects"
                actionLabel="Back to Featured Projects"
              />
            </div>
          )}

          <div className="pt-8 border-t border-[var(--color-border-subtle)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              {String(softwareProjects.length).padStart(2, '0')} Published Products
            </span>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link
                href="/#projects"
                className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.12em] text-white hover:underline underline-offset-4"
              >
                ← Featured Projects
              </Link>
              <Link
                href="/hardware"
                className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-text-muted)] hover:text-white transition-colors"
              >
                Explore Hardware Lab →
              </Link>
            </div>
          </div>
        </PageContainer>
      </section>
    </PageShell>
  );
}
