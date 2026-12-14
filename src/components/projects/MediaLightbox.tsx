'use client';

import { useEffect, useRef } from 'react';
import type { ProjectMediaItem } from '@/types/project';

interface MediaLightboxProps {
  items: ProjectMediaItem[];
  activeIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

export function MediaLightbox({
  items,
  activeIndex,
  onChangeIndex,
  onClose,
}: MediaLightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerElementRef = useRef<HTMLElement | null>(null);

  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const activeItem = isOpen ? items[activeIndex] : null;
  const hasMultiple = items.length > 1;

  useEffect(() => {
    if (!isOpen) return;

    triggerElementRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (hasMultiple && event.key === 'ArrowRight' && activeIndex !== null) {
        event.preventDefault();
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (hasMultiple && event.key === 'ArrowLeft' && activeIndex !== null) {
        event.preventDefault();
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (triggerElementRef.current?.isConnected) {
        triggerElementRef.current.focus();
      }
    };
  }, [isOpen, hasMultiple, activeIndex, items.length, onChangeIndex, onClose]);

  if (!isOpen || !activeItem) return null;

  return (
    <div
      className="project-lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.alt || 'Expanded project image view'}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="project-lightbox-shell">
        <div className="project-lightbox-topbar">
          <div className="project-lightbox-meta">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#aaaaaa]">
              {activeIndex !== null
                ? `${String(activeIndex + 1).padStart(2, '0')} / ${String(
                    items.length
                  ).padStart(2, '0')}`
                : '01 / 01'}
            </span>
            {activeItem.mediaRole ? (
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#787878]">
                {activeItem.mediaRole.replace(/_/g, ' ')}
              </span>
            ) : null}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            className="project-lightbox-close"
            onClick={onClose}
            aria-label="Close expanded image view"
          >
            <span>Close</span>
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className="project-lightbox-stage">
          {hasMultiple && activeIndex !== null ? (
            <button
              type="button"
              className="project-lightbox-nav project-lightbox-nav--prev"
              onClick={() =>
                onChangeIndex((activeIndex - 1 + items.length) % items.length)
              }
              aria-label="Previous image"
            >
              ←
            </button>
          ) : null}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeItem.url}
            alt={activeItem.alt}
            width={activeItem.width}
            height={activeItem.height}
            className="project-lightbox-image"
          />

          {hasMultiple && activeIndex !== null ? (
            <button
              type="button"
              className="project-lightbox-nav project-lightbox-nav--next"
              onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
              aria-label="Next image"
            >
              →
            </button>
          ) : null}
        </div>

        {activeItem.caption || activeItem.alt ? (
          <p className="project-lightbox-caption">
            {activeItem.caption || activeItem.alt}
          </p>
        ) : null}
      </div>
    </div>
  );
}
