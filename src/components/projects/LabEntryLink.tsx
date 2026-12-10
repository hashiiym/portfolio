import Link from 'next/link';

interface LabEntryLinkProps {
  href: string;
  label: string;
}

export function LabEntryLink({ href, label }: LabEntryLinkProps) {
  return (
    <Link href={href} className="showcase-lab-link">
      <span>{label}</span>
      <span className="showcase-lab-arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );
}
