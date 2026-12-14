import Image from 'next/image';
import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal } from '@/components/animations/Reveal';
import { TiltedCard } from '@/components/animations/TiltedCard';
import { DEFAULT_PROFILE } from '@/lib/site';
import type { ProfileData } from '@/types/portfolio';

interface AboutSectionProps {
  profile?: ProfileData;
  enableAnimations?: boolean;
}

export function AboutSection({
  profile = DEFAULT_PROFILE,
  enableAnimations = true,
}: AboutSectionProps) {
  const portraitSrc = profile.portraitUrl || DEFAULT_PROFILE.portraitUrl;
  const isLocalPortrait = Boolean(portraitSrc?.startsWith('/'));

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
              <Reveal
                key={`bio-${idx}`}
                className="about-bio-reveal"
                delay={0.05 * (idx + 1)}
              >
                <p className="about-bio">{paragraph}</p>
              </Reveal>
            ))}

            <Reveal className="about-stats-reveal" delay={0.15}>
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
            <div
              className={`about-portrait-box ${
                portraitSrc
                  ? 'about-portrait-box--tilted'
                  : 'about-portrait-box--placeholder overflow-hidden'
              }`}
            >
              {portraitSrc ? (
                <TiltedCard
                  enabled={enableAnimations}
                  rotateAmplitude={12}
                  scaleOnHover={1.04}
                  perspective={1000}
                  smoothness={0.65}
                  glare={0.2}
                  glareColor="#ffffff"
                  shadow={0.3}
                  parallax={0.6}
                  trackWindow={false}
                  floating={false}
                  gyroscope={false}
                  intro={false}
                  showTooltip={false}
                  displayOverlayContent={false}
                  flipOnClick={false}
                >
                  {isLocalPortrait ? (
                    <Image
                      src={portraitSrc}
                      alt={profile.name}
                      fill
                      sizes="(max-width: 767px) 88px, (max-width: 768px) 280px, 320px"
                      className="object-cover object-top grayscale select-none pointer-events-none"
                      draggable={false}
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={portraitSrc}
                      alt={profile.name}
                      className="h-full w-full object-cover object-top grayscale select-none pointer-events-none"
                      loading="lazy"
                      draggable={false}
                    />
                  )}
                </TiltedCard>
              ) : (
                <span className="about-portrait-label">[ Portrait ]</span>
              )}
            </div>
            <Link
              href="/about"
              className="about-philosophy-cta min-h-[44px] px-3 inline-flex items-center font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)] hover:text-white transition-colors"
            >
              <span>Read Philosophy</span>
              <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
        </div>
      </PageContainer>
    </section>
  );
}
