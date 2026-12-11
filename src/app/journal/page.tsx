import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { JournalFoundation } from '@/components/journal/JournalFoundation';
import { getPublicArticles } from '@/lib/supabase-public';

export const metadata: Metadata = {
  title: 'Journal',
  description:
    'Technical notes, engineering logs, and writing by Muhammed Hashim C H.',
  alternates: { canonical: '/journal' },
};

export default async function JournalPage() {
  const posts = await getPublicArticles();

  return (
    <PageShell>
      <section className="pt-24 pb-16 sm:pt-36 sm:pb-24">
        <PageContainer>
          <div className="max-w-2xl mb-10 sm:mb-12">
            <TechnicalLabel className="mb-4">{"// JOURNAL"}</TechnicalLabel>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-4 leading-[1.12]">
              Writing &amp; Engineering Notes.
            </h1>
            <p className="font-sans text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
              Dedicated space for hardware experiments, software systems, and
              learning reflections.
            </p>
          </div>

          <JournalFoundation posts={posts} />
        </PageContainer>
      </section>
    </PageShell>
  );
}
