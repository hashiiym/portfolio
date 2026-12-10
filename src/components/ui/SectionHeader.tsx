import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { RevealHeading } from '@/components/animations/RevealHeading';

interface SectionHeaderProps {
  label: string;
  heading: string;
  className?: string;
}

export function SectionHeader({
  label,
  heading,
  className = '',
}: SectionHeaderProps) {
  return (
    <div className={`section-header-block ${className}`}>
      <TechnicalLabel className="mb-3">{label}</TechnicalLabel>
      <RevealHeading text={heading} />
    </div>
  );
}
