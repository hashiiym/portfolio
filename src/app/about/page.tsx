import type { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import {
  getPublicProfile,
  getPublicTrajectory,
} from '@/lib/supabase-public';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Personal background, dual-degree academic path, and engineering focus of Muhammed Hashim C H.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const [profile, trajectory] = await Promise.all([
    getPublicProfile(),
    getPublicTrajectory(),
  ]);

  const education = trajectory.filter((item) => item.category === 'education');

  return (
    <PageShell>
      <section className="pt-24 pb-16 sm:pt-36 sm:pb-24">
        <PageContainer>
          <div className="max-w-3xl mb-12 sm:mb-14">
            <TechnicalLabel className="mb-4">{"// ABOUT"}</TechnicalLabel>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-6 leading-[1.12]">
              {profile.aboutHeading}
            </h1>
            <div className="space-y-5 font-sans text-[17px] leading-[1.75] text-[#cccccc]">
              {profile.bioParagraphs.map((paragraph, idx) => (
                <p key={`about-p-${idx}`}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {education.map((edu) => (
              <div
                key={edu.title}
                className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6"
              >
                <div className="font-mono text-xs text-[var(--color-text-muted)] mb-2">
                  {edu.date}
                </div>
                <h2 className="font-sans text-lg font-semibold text-white mb-1">
                  {edu.title}
                </h2>
                <div className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                  {edu.organization}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4">
            <Link href="/hardware" className="showcase-lab-link">
              <span>Enter Hardware Lab</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link href="/software" className="showcase-lab-link">
              <span>Enter Software Studio</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </PageContainer>
      </section>
    </PageShell>
  );
}
