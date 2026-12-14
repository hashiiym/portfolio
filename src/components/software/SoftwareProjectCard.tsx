'use client';

import type { ProjectItem } from '@/types/project';
import { ProjectCard } from '@/components/projects/ProjectCard';

interface SoftwareProjectCardProps {
  project: ProjectItem;
  index: number;
}

export function SoftwareProjectCard({
  project,
  index,
}: SoftwareProjectCardProps) {
  const categoryLabel =
    project.softwareSpecs?.framework || 'Software Architecture';

  return (
    <ProjectCard
      project={project}
      index={index}
      variant="software"
      categoryLabel={categoryLabel}
    />
  );
}
