import type { ReactNode } from 'react';

interface CaseStudySectionProps {
  id?: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
  enableAnimations?: boolean;
}

export function CaseStudySection({
  id,
  eyebrow,
  title,
  children,
  enableAnimations = true,
}: CaseStudySectionProps) {
  void enableAnimations;

  return (
    <section id={id} className="case-study-section">
      <div className="case-study-section-grid">
        <div className="case-study-section-rail">
          <span className="case-study-section-eyebrow">{eyebrow}</span>
          <h2 className="case-study-section-heading">{title}</h2>
        </div>
        <div className="case-study-section-content">{children}</div>
      </div>
    </section>
  );
}
