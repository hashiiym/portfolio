'use client';

import { useState } from 'react';
import type { ProjectItem } from '@/types/project';
import { ProjectVisual } from '@/components/projects/ProjectVisual';

const legacyVisuals: Record<string, ProjectItem['visualKind']> = {
  'rfid-attendance-system': 'rfid-schematic',
  'imagine-cup-mvp': 'edge-ai-schematic',
  sparkhub: 'sparkhub-ui',
  printora: 'printora-ui',
};

function CoverImage({ project, detail }: { project: ProjectItem; detail: boolean }) {
  const [failed, setFailed] = useState(false);
  const cover = project.coverImage;
  if (cover && !failed) {
    return (
      <div className={`project-cover-frame${detail ? ' project-cover-frame--detail' : ''}`}>
        {/* Public Supabase media is delivered directly; no private signed URLs or image proxy. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover.url}
          alt={cover.alt}
          className="project-cover-image"
          loading={detail ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  const legacy = legacyVisuals[project.slug];
  if (legacy) return <ProjectVisual kind={legacy} />;

  return <div className="project-cover-placeholder">PROJECT IMAGE UNAVAILABLE</div>;
}

export function ProjectCoverVisual({ project, detail = false }: { project: ProjectItem; detail?: boolean }) {
  return <CoverImage key={project.coverImage?.url ?? project.slug} project={project} detail={detail} />;
}
