import type { ProjectSpec } from '@/types/project';

interface ProjectMetadataGridProps {
  specs: ProjectSpec[];
}

export function ProjectMetadataGrid({ specs }: ProjectMetadataGridProps) {
  if (specs.length === 0) return null;

  return (
    <dl className="case-study-meta-grid" aria-label="Technical specifications summary">
      {specs.map((spec) => (
        <div key={spec.label} className="case-study-meta-cell">
          <dt className="case-study-meta-label">{spec.label}</dt>
          <dd className="case-study-meta-value">{spec.value}</dd>
        </div>
      ))}
    </dl>
  );
}
