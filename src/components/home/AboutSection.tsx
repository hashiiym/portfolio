import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal } from '@/components/animations/Reveal';
import { DEFAULT_PROFILE } from '@/lib/site';
import type { ProfileData } from '@/types/portfolio';

interface AboutSectionProps {
  profile?: ProfileData;
}

export function AboutSection({ profile = DEFAULT_PROFILE }: AboutSectionProps) {
  return (
    <section id="about">
      <PageContainer>
        <div className="about-grid">
          <div className="about-left">
            <SectionHeader
              label="// ABOUT"
              heading={profile.aboutHeading}
            />

            {profile.bioParagraphs.map((paragraph, idx) => (
              <Reveal key={`bio-${idx}`} delay={0.05 * (idx + 1)}>
                <p className="about-bio">{paragraph}</p>
              </Reveal>
            ))}

            <Reveal delay={0.15}>
              <div className="about-stats">
                {profile.stats.map((stat, idx) => (
                  <div key={stat.label} className="contents">
                    {idx > 0 ? (
                      <div className="stat-divider" aria-hidden="true" />
                    ) : null}
                    <div className="stat-item">
                      <span className="stat-number">{stat.value}</span>
                      <span className="stat-text">{stat.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal className="about-portrait-wrapper" delay={0.1}>
            <div className="about-portrait-box overflow-hidden">
              {profile.portraitUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={profile.portraitUrl}
                  alt={profile.name}
                  className="h-full w-full object-cover grayscale"
                  loading="lazy"
                />
              ) : (
                <>
                  <span className="about-portrait-label">[ Portrait ]</span>
                  <Link
                    href="/about"
                    className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)] hover:text-white transition-colors"
                  >
                    Read Philosophy →
                  </Link>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </PageContainer>
    </section>
  );
}
