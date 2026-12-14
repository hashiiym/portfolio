import Link from 'next/link';
import type { ProjectItem } from '@/types/project';
import { Badge } from '@/components/ui/Badge';
import { ProjectActionLinks } from '@/components/projects/ProjectActionLinks';
import { ProjectMetadataGrid } from '@/components/projects/ProjectMetadataGrid';

interface ProjectDetailHeroProps {
  project: ProjectItem;
  showSummaryInHero: boolean;
}

export function ProjectDetailHero({
  project,
  showSummaryInHero,
}: ProjectDetailHeroProps) {
  const isHardware = project.world === 'hardware';
  const labHref = isHardware ? '/hardware' : '/software';
  const labLabel = isHardware ? 'Hardware Lab' : 'Software Studio';
  const worldIndex = isHardware ? '01' : '02';

  return (
    <header className="case-study-hero">
      <nav aria-label="Breadcrumb" className="case-study-breadcrumb">
        <Link href="/#projects" className="case-study-crumb-link">
          Projects
        </Link>
        <span aria-hidden="true" className="case-study-crumb-sep">
          /
        </span>
        <Link href={labHref} className="case-study-crumb-link">
          {labLabel}
        </Link>
        <span aria-hidden="true" className="case-study-crumb-sep">
          /
        </span>
        <span className="case-study-crumb-current">{project.title}</span>
      </nav>

      <div className="case-study-hero-eyebrow">
        <span>
          {worldIndex} · {labLabel}
        </span>
        <span aria-hidden="true">/</span>
        <span>Project {project.number}</span>
      </div>

      <h1 className="case-study-title">{project.title}</h1>

      {project.subtitle ? (
        <p className="case-study-subtitle">{project.subtitle}</p>
      ) : null}

      {showSummaryInHero && project.description ? (
        <p className="case-study-lead">{project.description}</p>
      ) : null}

      {project.tech.length > 0 ? (
        <div className="case-study-tags" aria-label="Technologies">
          {project.tech.map((item) => (
            <Badge key={item}>{item}</Badge>
          ))}
        </div>
      ) : null}

      <div className="case-study-hero-actions">
        <ProjectActionLinks
          githubUrl={project.githubUrl}
          firmwareRepoUrl={project.hardwareSpecs?.firmwareRepoUrl}
          liveUrl={project.liveUrl}
          docsUrl={project.docsUrl}
          compact
        />
      </div>

      <ProjectMetadataGrid specs={project.specs} />
    </header>
  );
}
