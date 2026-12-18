'use client';

import { useState } from 'react';
import type { ProjectMediaItem } from '@/types/project';
import { MediaLightbox } from '@/components/projects/MediaLightbox';

interface WorkshopCoverMediaProps {
  coverImage: ProjectMediaItem;
  title: string;
}

export function WorkshopCoverMedia({
  coverImage,
  title,
}: WorkshopCoverMediaProps) {
  const [failed, setFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (failed) return null;

  const isPortrait = coverImage.orientation === 'portrait';

  return (
    <>
      <div className="case-study-cover-block">
        <div
          className={`case-study-cover-frame case-study-cover-frame--hardware${
            isPortrait
              ? ' case-study-cover-frame--portrait max-w-[380px]'
              : ' case-study-cover-frame--landscape'
          }`}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="case-study-media-trigger"
            aria-label={`Inspect ${coverImage.alt || title} at full resolution`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverImage.url}
              alt={coverImage.alt}
              width={coverImage.width}
              height={coverImage.height}
              className="case-study-cover-img"
              loading="eager"
              decoding="async"
              onError={() => setFailed(true)}
            />
            <span className="case-study-zoom-hint" aria-hidden="true">
              Inspect ⤢
            </span>
          </button>

          {coverImage.caption || (coverImage.width && coverImage.height) ? (
            <div className="case-study-cover-caption">
              <span>{coverImage.caption || title}</span>
              {coverImage.width && coverImage.height ? (
                <span className="case-study-cover-dims">
                  {coverImage.width} × {coverImage.height}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <MediaLightbox
        items={[coverImage]}
        activeIndex={lightboxOpen ? 0 : null}
        onChangeIndex={() => {}}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
}
