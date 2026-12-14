import { PageContainer } from '@/components/layout/PageContainer';
import { DEFAULT_PROFILE } from '@/lib/site';
import type { ProfileData } from '@/types/portfolio';

interface MobileProofSectionProps {
  profile?: ProfileData;
}

export function MobileProofSection({
  profile = DEFAULT_PROFILE,
}: MobileProofSectionProps) {
  if (!profile.stats || profile.stats.length === 0) return null;

  return (
    <section
      id="proof"
      aria-label="Quick career highlights"
      className="mobile-proof-section"
    >
      <PageContainer>
        <div className="mobile-proof-grid">
          {profile.stats.slice(0, 3).map((stat) => (
            <div key={stat.label} className="mobile-proof-card">
              <span className="mobile-proof-value">{stat.value}</span>
              <span className="mobile-proof-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
