import { PageContainer } from '@/components/layout/PageContainer';
import { Reveal } from '@/components/animations/Reveal';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { RevealHeading } from '@/components/animations/RevealHeading';
import { DEFAULT_PROFILE } from '@/lib/site';
import type { ProfileData } from '@/types/portfolio';

interface ContactSectionProps {
  profile?: ProfileData;
}

export function ContactSection({
  profile = DEFAULT_PROFILE,
}: ContactSectionProps) {
  return (
    <section id="contact">
      <PageContainer>
        <Reveal className="contact-container">
          <TechnicalLabel>{"// CONTACT"}</TechnicalLabel>
          <RevealHeading text="Let's build something." />
          <p className="contact-subtext">
            Open to collaborations, freelance, and problems worth solving.
          </p>

          <a
            href={`mailto:${profile.email}`}
            className="contact-email-link"
          >
            {profile.email}
          </a>

          <div className="contact-socials">
            {profile.socials.github ? (
              <a
                href={profile.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social-link"
              >
                GitHub
              </a>
            ) : null}
            {profile.socials.github && profile.socials.linkedin ? (
              <span className="contact-social-divider" aria-hidden="true">
                /
              </span>
            ) : null}
            {profile.socials.linkedin ? (
              <a
                href={profile.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social-link"
              >
                LinkedIn
              </a>
            ) : null}
            {profile.socials.linkedin && profile.socials.x ? (
              <span className="contact-social-divider" aria-hidden="true">
                /
              </span>
            ) : null}
            {profile.socials.x ? (
              <a
                href={profile.socials.x}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-social-link"
              >
                Twitter/X
              </a>
            ) : null}
          </div>
        </Reveal>
      </PageContainer>
    </section>
  );
}
