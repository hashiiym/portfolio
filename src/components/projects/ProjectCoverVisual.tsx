'use client';

import { useState } from 'react';
import type { ProjectItem } from '@/types/project';
import { ProjectVisual } from '@/components/projects/ProjectVisual';

interface ProjectCoverVisualProps {
  project: ProjectItem;
  detail?: boolean;
}

function isSuitableCoverPhoto(project: ProjectItem): boolean {
  const cover = project.coverImage;
  if (!cover || project.world !== 'hardware') return false;
  const role = cover.mediaRole?.toLowerCase() ?? '';
  if (
    role.includes('diagram') ||
    role.includes('schematic') ||
    role.includes('screenshot') ||
    role.includes('architecture')
  ) {
    return false;
  }
  return cover.orientation === 'landscape';
}

function CoverContent({
  project,
  detail,
}: {
  project: ProjectItem;
  detail: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const cover = project.coverImage;

  if (cover && !failed) {
    const canCropCover = !detail && isSuitableCoverPhoto(project);
    const frameClass = detail
      ? 'project-cover-frame project-cover-frame--detail'
      : `project-cover-frame ${
          canCropCover
            ? 'project-cover-frame--photo'
            : 'project-cover-frame--contain'
        }`;

    return (
      <div className={frameClass}>
        {/* Public Supabase media is served directly with original colors and aspect ratio intact. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover.url}
          alt={cover.alt}
          width={cover.width}
          height={cover.height}
          className={`project-cover-image${
            canCropCover ? ' project-cover-image--cover' : ''
          }`}
          loading={detail ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  if (project.visualKind) {
    return (
      <div className="project-cover-frame project-cover-frame--contain">
        <ProjectVisual kind={project.visualKind} />
      </div>
    );
  }

  return (
    <div className="project-cover-placeholder" aria-label={`${project.title} preview unavailable`}>
      <span className="project-cover-placeholder-num">{project.number}</span>
      <span className="project-cover-placeholder-label">
        {project.world === 'hardware' ? 'HARDWARE SYSTEM' : 'DIGITAL PRODUCT'}
      </span>
    </div>
  );
}

export function ProjectCoverVisual({
  project,
  detail = false,
}: ProjectCoverVisualProps) {
  return (
    <CoverContent
      key={project.coverImage?.url ?? project.slug}
      project={project}
      detail={detail}
    />
  );
}
