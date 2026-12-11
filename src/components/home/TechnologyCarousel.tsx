'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import { useReducedMotion } from 'motion/react';
import type { SkillGroup } from '@/lib/site';
import {
  FEATURED_TECHNOLOGIES,
  resolveCarouselTechnologies,
  type TechnologyDefinition,
} from '@/lib/technologies';

interface TechnologyCarouselProps {
  technologies?: readonly TechnologyDefinition[];
  skills?: readonly SkillGroup[];
  featuredIds?: readonly string[];
  label?: string;
  enableAnimations?: boolean;
  speedPxPerSec?: number;
}

const DEFAULT_LABEL = 'THE TOOLS BEHIND WHAT I BUILD';
const MIN_COPIES = 3;
const MAX_COPIES = 8;

function subscribeVisibility(callback: () => void) {
  document.addEventListener('visibilitychange', callback);
  return () => document.removeEventListener('visibilitychange', callback);
}

function getVisibilitySnapshot() {
  return document.visibilityState === 'hidden';
}

function getServerVisibilitySnapshot() {
  return false;
}

export function TechnologyCarousel({
  technologies = FEATURED_TECHNOLOGIES,
  skills = [],
  featuredIds,
  label = DEFAULT_LABEL,
  enableAnimations = true,
  speedPxPerSec = 40,
}: TechnologyCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const primaryGroupRef = useRef<HTMLUListElement>(null);
  const lastGroupWidthRef = useRef<number>(0);

  const [isOffscreen, setIsOffscreen] = useState(false);
  const [copyCount, setCopyCount] = useState(MIN_COPIES);
  const isTabHidden = useSyncExternalStore(
    subscribeVisibility,
    getVisibilitySnapshot,
    getServerVisibilitySnapshot
  );

  const items = useMemo(
    () => resolveCarouselTechnologies({ technologies, skills, featuredIds }),
    [technologies, skills, featuredIds]
  );

  const safeSpeed = Math.min(45, Math.max(35, speedPxPerSec));
  const isStatic =
    !enableAnimations || Boolean(prefersReducedMotion) || items.length === 0;
  const effectiveCopyCount = isStatic ? 1 : copyCount;
  const isPaused = isOffscreen || isTabHidden;

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsOffscreen(!entry.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );

    observer.observe(sectionEl);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const viewportEl = viewportRef.current;
    const trackEl = trackRef.current;
    const groupEl = primaryGroupRef.current;
    if (!viewportEl || !trackEl || !groupEl || isStatic) {
      if (trackEl) {
        trackEl.style.removeProperty('--marquee-distance');
        trackEl.style.removeProperty('--marquee-duration');
      }
      lastGroupWidthRef.current = 0;
      return;
    }

    const measure = () => {
      const groupWidth = groupEl.getBoundingClientRect().width;
      const viewportWidth = viewportEl.getBoundingClientRect().width;
      if (groupWidth <= 0 || viewportWidth <= 0) return;

      const requiredCopies = Math.min(
        MAX_COPIES,
        Math.max(MIN_COPIES, Math.ceil(viewportWidth / groupWidth) + 2)
      );
      setCopyCount((prev) => (prev === requiredCopies ? prev : requiredCopies));

      if (Math.abs(groupWidth - lastGroupWidthRef.current) > 0.5) {
        lastGroupWidthRef.current = groupWidth;
        const durationSec = groupWidth / safeSpeed;
        trackEl.style.setProperty(
          '--marquee-distance',
          `-${groupWidth.toFixed(3)}px`
        );
        trackEl.style.setProperty(
          '--marquee-duration',
          `${durationSec.toFixed(3)}s`
        );
      }
    };

    let cancelled = false;
    const rafId = window.requestAnimationFrame(() => {
      if (!cancelled) measure();
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measure();
          })
        : null;

    resizeObserver?.observe(groupEl);
    resizeObserver?.observe(viewportEl);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
  }, [isStatic, safeSpeed, items.length]);

  if (items.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-label={label}
      className="tech-carousel-section"
    >
      <div
        ref={viewportRef}
        className="tech-carousel-viewport"
        data-static={isStatic ? 'true' : 'false'}
      >
        <div
          ref={trackRef}
          className="tech-marquee-track"
          data-paused={isPaused ? 'true' : 'false'}
          data-static={isStatic ? 'true' : 'false'}
          style={{ '--marquee-copies': effectiveCopyCount } as CSSProperties}
        >
          {Array.from({ length: effectiveCopyCount }).map((_, copyIndex) => (
            <ul
              key={copyIndex}
              ref={copyIndex === 0 ? primaryGroupRef : undefined}
              className="tech-marquee-group"
              aria-hidden={copyIndex > 0 ? true : undefined}
              data-duplicate={copyIndex > 0 ? 'true' : undefined}
            >
              {items.map((tech) => (
                <li
                  key={`${copyIndex}-${tech.id}`}
                  className="tech-marquee-item"
                  data-category={tech.category}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tech.logoPath}
                    alt=""
                    aria-hidden="true"
                    className="tech-logo-img"
                    loading="eager"
                    decoding="async"
                  />
                  <span className="tech-item-name">{tech.name}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
