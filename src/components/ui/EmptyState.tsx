import Link from 'next/link';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';

interface EmptyStateProps {
  label: string;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}

export function EmptyState({
  label,
  title,
  description,
  actionHref,
  actionLabel,
}: EmptyStateProps) {
  return (
    <div className="rounded border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 sm:p-10">
      <TechnicalLabel className="mb-3">{label}</TechnicalLabel>
      <h2 className="font-display text-2xl font-bold text-white mb-2">{title}</h2>
      <p className="font-sans text-[15px] leading-relaxed text-[var(--color-text-secondary)] max-w-xl mb-6">
        {description}
      </p>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className="showcase-lab-link">
          <span>{actionLabel}</span>
          <span className="showcase-lab-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      ) : null}
    </div>
  );
}
