import type { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { EmptyState } from '@/components/ui/EmptyState';
import { HardwareProjectCard } from '@/components/hardware/HardwareProjectCard';
import { getPublicProjectsByWorld } from '@/lib/supabase-public';

export const metadata: Metadata = {
  title: 'Hardware Lab',
  description:
    '01 / The Physical World — Embedded systems, IoT prototypes, and hardware engineering.',
  alternates: { canonical: '/hardware' },
};

export default async function HardwareLabPage() {
  const hardwareProjects = await getPublicProjectsByWorld('hardware');
  const isCompactGrid = hardwareProjects.length >= 3;

  return (
    <PageShell>
      <section className="pt-24 pb-16 sm:pt-36 sm:pb-24">
        <PageContainer>
          <div className="max-w-2xl mb-10 sm:mb-12">
            <TechnicalLabel className="mb-4">
              01 / THE PHYSICAL WORLD
            </TechnicalLabel>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-4 leading-[1.12]">
              Hardware Lab
            </h1>
            <p className="font-sans text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
              Turning ideas into tangible systems. Foundation route for physical
              computing, PCB architecture, firmware, and edge prototypes.
            </p>
          </div>

          {hardwareProjects.length > 0 ? (
            <div
              className={`projects-grid mb-12${
                isCompactGrid ? ' projects-grid--compact' : ''
              }`}
            >
              {hardwareProjects.map((project, index) => (
                <HardwareProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="mb-12">
              <EmptyState
                label="01 / THE PHYSICAL WORLD"
                title="No published hardware projects yet."
                description="Published hardware systems will appear here once marked public and published."
                actionHref="/#projects"
                actionLabel="Back to Featured Projects"
              />
            </div>
          )}

          <div className="rounded border border-dashed border-[var(--color-border)] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="font-mono text-xs text-[var(--color-text-muted)] leading-relaxed">
              Detailed Hardware Lab layout, interactive schematics, and
              component logs are scheduled for Phase 5.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 shrink-0">
              <Link
                href="/#projects"
                className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.12em] text-white hover:underline underline-offset-4"
              >
                ← Projects
              </Link>
              <Link
                href="/software"
                className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-text-muted)] hover:text-white transition-colors"
              >
                Software Studio →
              </Link>
            </div>
          </div>
        </PageContainer>
      </section>
    </PageShell>
  );
}
