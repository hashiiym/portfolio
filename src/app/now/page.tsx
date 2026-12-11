import type { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import {
  getPublicNowUpdates,
  getPublicTrajectory,
} from '@/lib/supabase-public';

export const metadata: Metadata = {
  title: 'Now',
  description:
    'Current academic tracks, leadership roles, and ongoing technical focus for Muhammed Hashim C H.',
  alternates: { canonical: '/now' },
};

export default async function NowPage() {
  const [nowUpdates, trajectoryItems] = await Promise.all([
    getPublicNowUpdates(),
    getPublicTrajectory(),
  ]);

  const fallbackRoles = trajectoryItems.filter(
    (item) => item.category === 'positions' || item.category === 'achievements'
  );

  return (
    <PageShell>
      <section className="pt-24 pb-16 sm:pt-36 sm:pb-24">
        <PageContainer>
          <div className="max-w-2xl mb-10 sm:mb-14">
            <TechnicalLabel className="mb-4">{"// NOW"}</TechnicalLabel>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-4 leading-[1.12]">
              Current Focus.
            </h1>
            <p className="font-sans text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
              What I am currently studying, leading, and exploring across
              embedded hardware, IoT communities, and AI systems.
            </p>
          </div>

          {nowUpdates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {nowUpdates.map((item) => (
                <article
                  key={item.id}
                  className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 font-mono text-xs text-[var(--color-text-muted)] mb-2">
                      <span>{item.category}</span>
                      {item.updatedAt ? <span>{item.updatedAt}</span> : null}
                    </div>
                    <h2 className="font-sans text-lg font-semibold text-white mb-2">
                      {item.title}
                    </h2>
                    <p className="font-sans text-sm leading-relaxed text-[var(--color-text-secondary)]">
                      {item.summary}
                    </p>
                  </div>
                  {item.linkUrl ? (
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center self-start font-mono text-xs uppercase tracking-[0.12em] text-white hover:underline underline-offset-4"
                    >
                      Explore ↗
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {fallbackRoles.map((item) => (
                <div
                  key={item.title}
                  className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6"
                >
                  <div className="font-mono text-xs text-[var(--color-text-muted)] mb-2">
                    {item.date}
                  </div>
                  <h2 className="font-sans text-lg font-semibold text-white mb-1">
                    {item.title}
                  </h2>
                  <div className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--color-text-muted)] mb-4">
                    {item.organization}
                  </div>
                  <ul className="trajectory-card-bullets">
                    {item.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          <Link href="/#projects" className="showcase-lab-link">
            <span>View Featured Projects</span>
            <span aria-hidden="true">→</span>
          </Link>
        </PageContainer>
      </section>
    </PageShell>
  );
}
