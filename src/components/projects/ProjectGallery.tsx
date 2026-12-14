'use client';

import { useState } from 'react';
import type { ProjectMediaItem } from '@/types/project';
import { MediaLightbox } from '@/components/projects/MediaLightbox';

interface ProjectGalleryProps {
  items: ProjectMediaItem[];
  world: 'hardware' | 'software';
}

export function ProjectGallery({ items, world }: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const visibleItems = items.filter((item) => !failedIds[item.id]);
  if (visibleItems.length === 0) return null;

  return (
    <>
      <div
        className={`case-study-gallery-grid${
          visibleItems.length === 1 ? ' case-study-gallery-grid--single' : ''
        }`}
      >
        {visibleItems.map((item, idx) => {
          const isPortrait = item.orientation === 'portrait';
          return (
            <figure
              key={item.id}
              className={`case-study-gallery-card${
                world === 'hardware'
                  ? ' case-study-gallery-card--hardware'
                  : ' case-study-gallery-card--software'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`case-study-gallery-trigger${
                  isPortrait ? ' case-study-gallery-trigger--portrait' : ''
                }`}
                aria-label={`Open ${item.caption || item.alt} in full-resolution gallery`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  className="case-study-gallery-img"
                  loading="lazy"
                  decoding="async"
                  onError={() =>
                    setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                  }
                />
                <span className="case-study-zoom-hint" aria-hidden="true">
                  Expand ⤢
                </span>
              </button>

              {item.caption || item.mediaRole ? (
                <figcaption className="case-study-gallery-caption">
                  <span>{item.caption || item.alt}</span>
                  {item.mediaRole ? (
                    <span className="case-study-gallery-role">
                      {item.mediaRole.replace(/_/g, ' ')}
                    </span>
                  ) : null}
                </figcaption>
              ) : null}
            </figure>
          );
        })}
      </div>

      <MediaLightbox
        items={visibleItems}
        activeIndex={activeIndex}
        onChangeIndex={setActiveIndex}
        onClose={() => setActiveIndex(null)}
      />
    </>
  );
}
