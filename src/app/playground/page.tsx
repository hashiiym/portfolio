import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { getPublicPlaygroundItems } from '@/lib/supabase-public';

export const metadata: Metadata = {
  title: 'Playground',
  description:
    'Isolated experimental space for creative coding, electronics visualizations, and interactive prototypes.',
  alternates: { canonical: '/playground' },
};

export default async function PlaygroundPage() {
  const items = await getPublicPlaygroundItems();

  return (
    <PageShell>
      <section className="pt-24 pb-16 sm:pt-36 sm:pb-24">
        <PageContainer>
          <div className="max-w-2xl mb-10 sm:mb-12">
            <TechnicalLabel className="mb-4">{"// PLAYGROUND"}</TechnicalLabel>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-4 leading-[1.12]">
              Experimental Lab.
            </h1>
            <p className="font-sans text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
              An isolated sandbox for creative coding, physics experiments, and
              interactive electronics studies — decoupled from critical routes.
            </p>
          </div>

          {items.length === 0 ? (
            <EmptyState
              label="PHASE 9 FOUNDATION"
              title="Experiments queued for upcoming iterations."
              description="Interactive studies and WebGL/canvas experiments will be introduced here incrementally while keeping core portfolio navigation fast and lightweight."
              actionHref="/#projects"
              actionLabel="Explore Featured Projects"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <TechnicalLabel className="mb-2">
                      {item.category}
                    </TechnicalLabel>
                    <h2 className="font-sans text-xl font-medium text-white mb-2">
                      {item.title}
                    </h2>
                    <p className="font-sans text-sm leading-relaxed text-[var(--color-text-secondary)] mb-4">
                      {item.description}
                    </p>
                    {item.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {item.tags.map((tag) => (
                          <Badge key={tag}>{tag}</Badge>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="pt-3 border-t border-[var(--color-border-subtle)] flex flex-wrap items-center gap-4">
                    {item.demoUrl ? (
                      <a
                        href={item.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.12em] text-white hover:underline underline-offset-4"
                      >
                        Launch Demo ↗
                      </a>
                    ) : null}
                    {item.sourceUrl ? (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] inline-flex items-center font-mono text-xs text-[var(--color-text-muted)] hover:text-white transition-colors"
                      >
                        Source ↗
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </PageContainer>
      </section>
    </PageShell>
  );
}
