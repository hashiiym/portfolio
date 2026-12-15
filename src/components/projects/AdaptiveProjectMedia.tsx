'use client';

import { useState, type ReactNode } from 'react';
import type { MediaOrientation, ProjectItem } from '@/types/project';
import { ProjectVisual } from '@/components/projects/ProjectVisual';
import { MediaLightbox } from '@/components/projects/MediaLightbox';
import { computeCoverRenderGeometry } from '@/lib/cover-presentation';

interface AdaptiveProjectMediaProps {
  project: ProjectItem;
  portraitAside?: ReactNode;
}

function classifyDimensions(width: number, height: number): MediaOrientation {
  if (height > width * 1.08) return 'portrait';
  if (width > height * 1.15) return 'landscape';
  return 'square';
}

export function AdaptiveProjectMedia({
  project,
  portraitAside,
}: AdaptiveProjectMediaProps) {
  const cover = project.coverImage;
  const [failed, setFailed] = useState(false);
  const [detectedOrientation, setDetectedOrientation] = useState<
    MediaOrientation | undefined
  >(cover?.orientation);
  const [detectedDims, setDetectedDims] = useState<{
    width: number;
    height: number;
  } | null>(
    cover?.width && cover?.height
      ? { width: cover.width, height: cover.height }
      : null
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const orientation = detectedOrientation ?? cover?.orientation ?? 'landscape';
  const isPortrait = Boolean(cover && !failed && orientation === 'portrait');
  const isSquareDiagram = Boolean(
    cover && !failed && orientation === 'square'
  );

  // Prevent low-resolution images from stretching past 1.25x natural width
  const maxNaturalCap =
    detectedDims && detectedDims.width > 0 && detectedDims.width < 820
      ? Math.round(detectedDims.width * 1.25)
      : undefined;

  const caseStudyTransform = project.coverPresentation?.caseStudy;
  const useCustomCaseStudy = Boolean(
    cover &&
      !failed &&
      caseStudyTransform?.mode === 'custom' &&
      (!caseStudyTransform.mediaId || caseStudyTransform.mediaId === cover.id)
  );
  const effectiveDims = detectedDims ?? {
    width: cover?.width || 1600,
    height: cover?.height || 900,
  };
  const customCaseGeo =
    useCustomCaseStudy && caseStudyTransform
      ? computeCoverRenderGeometry({
          transform: caseStudyTransform,
          naturalWidth: effectiveDims.width,
          naturalHeight: effectiveDims.height,
          frameAspect: isPortrait ? 4 / 5 : isSquareDiagram ? 1 : 16 / 9,
        })
      : null;
  const maxStageHeight = isPortrait ? 540 : isSquareDiagram ? 560 : 580;

  if (!cover || failed) {
    if (!project.visualKind) return null;
    return (
      <div
        className={`case-study-cover-stage${
          project.world === 'hardware'
            ? ' case-study-cover-stage--hardware'
            : ' case-study-cover-stage--software'
        }`}
      >
        <div className="case-study-cover-fallback">
          <ProjectVisual kind={project.visualKind} />
        </div>
      </div>
    );
  }

  const imageFigure = (
    <div
      className={`case-study-cover-frame${
        isPortrait
          ? ' case-study-cover-frame--portrait'
          : isSquareDiagram
            ? ' case-study-cover-frame--square'
            : ' case-study-cover-frame--landscape'
      }${
        project.world === 'hardware'
          ? ' case-study-cover-frame--hardware'
          : ' case-study-cover-frame--software'
      }`}
    >
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        className="case-study-media-trigger"
        aria-label={`Inspect ${cover.alt || project.title} at full resolution`}
      >
        {customCaseGeo ? (
          <div
            style={{
              position: 'relative',
              width: `min(100%, ${Math.round(maxStageHeight * customCaseGeo.cropAspect)}px)`,
              maxWidth: maxNaturalCap ? `${maxNaturalCap}px` : '100%',
              aspectRatio: `${customCaseGeo.cropAspect}`,
              overflow: 'hidden',
              borderRadius: '6px',
            }}
          >
            <div style={customCaseGeo.rotBoxStyle}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cover.url}
                alt={cover.alt}
                width={detectedDims?.width ?? cover.width}
                height={detectedDims?.height ?? cover.height}
                style={customCaseGeo.imgStyle}
                loading="eager"
                decoding="async"
                onError={() => setFailed(true)}
                onLoad={(event) => {
                  const img = event.currentTarget;
                  if (!img.naturalWidth || !img.naturalHeight) return;
                  if (!cover.orientation) {
                    setDetectedOrientation(
                      classifyDimensions(img.naturalWidth, img.naturalHeight)
                    );
                  }
                  if (!cover.width || !cover.height) {
                    setDetectedDims({
                      width: img.naturalWidth,
                      height: img.naturalHeight,
                    });
                  }
                }}
              />
            </div>
          </div>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={cover.url}
            alt={cover.alt}
            width={detectedDims?.width ?? cover.width}
            height={detectedDims?.height ?? cover.height}
            style={
              maxNaturalCap ? { maxWidth: `${maxNaturalCap}px` } : undefined
            }
            className="case-study-cover-img"
            loading="eager"
            decoding="async"
            onError={() => setFailed(true)}
            onLoad={(event) => {
              const img = event.currentTarget;
              if (!img.naturalWidth || !img.naturalHeight) return;
              if (!cover.orientation) {
                setDetectedOrientation(
                  classifyDimensions(img.naturalWidth, img.naturalHeight)
                );
              }
              if (!cover.width || !cover.height) {
                setDetectedDims({
                  width: img.naturalWidth,
                  height: img.naturalHeight,
                });
              }
            }}
          />
        )}
        <span className="case-study-zoom-hint" aria-hidden="true">
          Inspect ⤢
        </span>
      </button>

      {cover.caption || cover.mediaRole ? (
        <div className="case-study-cover-caption">
          <span>
            {cover.caption ||
              (cover.mediaRole
                ? cover.mediaRole.replace(/_/g, ' ').toUpperCase()
                : '')}
          </span>
          {detectedDims ? (
            <span className="case-study-cover-dims">
              {detectedDims.width} × {detectedDims.height}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  return (
    <>
      {isPortrait && portraitAside ? (
        <div className="case-study-portrait-split">
          <div className="case-study-portrait-media-col">{imageFigure}</div>
          <div className="case-study-portrait-copy-col">{portraitAside}</div>
        </div>
      ) : (
        <div className="case-study-cover-block">{imageFigure}</div>
      )}

      <MediaLightbox
        items={[cover]}
        activeIndex={lightboxOpen ? 0 : null}
        onChangeIndex={() => {}}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
}
