import type { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { WorkshopListing } from '@/components/workshops/WorkshopListing';
import { getPublicWorkshops } from '@/lib/supabase-public';

export const metadata: Metadata = {
  title: 'Workshops',
  description:
    'Hands-on technical workshops, wiring guides, downloadable firmware snippets, and session resources by Muhammed Hashim C H.',
  alternates: { canonical: '/workshops' },
};

export default async function WorkshopsPage() {
  const workshops = await getPublicWorkshops();

  return (
    <PageShell>
      <section className="pt-28 pb-16 sm:pt-36 sm:pb-24">
        <PageContainer>
          <div className="max-w-2xl mb-10 sm:mb-12">
            <TechnicalLabel className="mb-4">{'// WORKSHOP HUB'}</TechnicalLabel>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-4 leading-[1.12]">
              Workshops &amp; Lab Guides.
            </h1>
            <p className="font-sans text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
              Practical sessions bridging embedded hardware and software
              systems — complete with wiring tables, component lists, copyable
              firmware sketches, and downloadable schematics.
            </p>
          </div>

          <WorkshopListing workshops={workshops} />

          <div className="mt-12 pt-8 border-t border-[var(--color-border-subtle)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              {String(workshops.length).padStart(2, '0')} Published Workshops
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
                Hardware Lab →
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
