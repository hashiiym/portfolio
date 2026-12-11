import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';

export default function NotFound() {
  return (
    <PageShell>
      <section className="pt-28 pb-16 sm:pt-40 sm:pb-24">
        <PageContainer>
          <div className="max-w-xl">
            <TechnicalLabel className="mb-4">404 // ROUTE NOT FOUND</TechnicalLabel>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-4 leading-[1.12]">
              Signal lost.
            </h1>
            <p className="font-sans text-[16px] leading-relaxed text-[var(--color-text-secondary)] mb-8">
              The requested page does not exist or has not been published yet.
            </p>
            <Link href="/" className="showcase-lab-link">
              <span>Return Home</span>
              <span className="showcase-lab-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        </PageContainer>
      </section>
    </PageShell>
  );
}
