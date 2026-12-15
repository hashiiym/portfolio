'use client';

import { useState } from 'react';
import type { ProjectItem } from '@/types/project';
import { ProjectVisual } from '@/components/projects/ProjectVisual';
import { computeCoverRenderGeometry } from '@/lib/cover-presentation';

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
  const cover = project.coverImage;
  const [failed, setFailed] = useState(false);
  const [naturalDims, setNaturalDims] = useState<{
    width: number;
    height: number;
  } | null>(
    cover?.width && cover?.height
      ? { width: cover.width, height: cover.height }
      : null
  );

  if (cover && !failed) {
    const cardTransform = !detail ? project.coverPresentation?.card : undefined;
    const useCustomCardPresentation = Boolean(
      cardTransform && (!cardTransform.mediaId || cardTransform.mediaId === cover.id)
    );

    if (useCustomCardPresentation && cardTransform) {
      const dims = naturalDims ?? {
        width: cover.width || 1600,
        height: cover.height || 900,
      };
      const geo = computeCoverRenderGeometry({
        transform: cardTransform,
        naturalWidth: dims.width,
        naturalHeight: dims.height,
        frameAspect: 16 / 9,
      });
      const frameClass =
        cardTransform.fitMode === 'fill'
          ? 'project-cover-frame project-cover-frame--photo'
          : 'project-cover-frame project-cover-frame--contain';

      return (
        <div className={frameClass}>
          <div style={geo.stageStyle}>
            <div style={geo.rotBoxStyle}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cover.url}
                alt={cover.alt}
                width={dims.width}
                height={dims.height}
                style={geo.imgStyle}
                loading="lazy"
                decoding="async"
                onError={() => setFailed(true)}
                onLoad={(event) => {
                  const img = event.currentTarget;
                  if (img.naturalWidth > 0 && img.naturalHeight > 0 && !naturalDims) {
                    setNaturalDims({
                      width: img.naturalWidth,
                      height: img.naturalHeight,
                    });
                  }
                }}
              />
            </div>
          </div>
        </div>
      );
    }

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
