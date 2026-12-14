'use client';

import type { ProjectItem } from '@/types/project';
import { ProjectCard } from '@/components/projects/ProjectCard';

interface HardwareProjectCardProps {
  project: ProjectItem;
  index: number;
}

export function HardwareProjectCard({
  project,
  index,
}: HardwareProjectCardProps) {
  const categoryLabel =
    project.hardwareSpecs?.mcuOrPlatform || 'Hardware Engineering';

  return (
    <ProjectCard
      project={project}
      index={index}
      variant="hardware"
      categoryLabel={categoryLabel}
    />
  );
}
