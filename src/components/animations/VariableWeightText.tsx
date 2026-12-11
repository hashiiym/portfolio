'use client';

import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  type RefObject,
} from 'react';
import { useReducedMotion } from 'motion/react';

interface VariableWeightTextProps {
  text: string;
  trackingRef?: RefObject<HTMLElement | null>;
  enabled?: boolean;
  defaultWeight?: number;
  maxWeight?: number;
  minWeight?: number;
  radius?: number;
  className?: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function VariableWeightText({
  text,
  trackingRef,
  enabled = true,
  defaultWeight = 680,
  maxWeight = 900,
  minWeight = 500,
  radius = 160,
  className = '',
}: VariableWeightTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean), [text]);
  const totalChars = useMemo(
    () => words.reduce((sum, word) => sum + Array.from(word).length, 0),
    [words]
  );

  const safeDefault = clamp(defaultWeight, minWeight, maxWeight);

  useEffect(() => {
    const containerEl = containerRef.current;
    const trackingEl = trackingRef?.current ?? containerEl;
    if (!containerEl || !trackingEl) return;

    const spans = charRefs.current.slice(0, totalChars);
    if (spans.length === 0) return;

    const resetStaticWeights = () => {
      for (const span of spans) {
        if (!span) continue;
        span.style.width = '';
        span.style.fontVariationSettings = '';
      }
    };

    if (!enabled || prefersReducedMotion) {
      resetStaticWeights();
      return;
    }

    if (
      typeof window === 'undefined' ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      resetStaticWeights();
      return;
    }

    let disposed = false;
    let isInViewport = true;
    let rafId: number | null = null;
    let lastFrameTime = 0;

    let centers: Array<{ x: number; y: number }> = [];
    const currentWeights = new Array<number>(spans.length).fill(safeDefault);
    const targetWeights = new Array<number>(spans.length).fill(safeDefault);
    const lastAppliedWeights = new Array<number>(spans.length).fill(
      safeDefault
    );

    const measureCharacters = () => {
      if (disposed) return;

      // Clear width locks first so responsive resize re-measures natural kerning/widths.
      for (const span of spans) {
        if (span) {
          span.style.width = '';
          span.style.fontVariationSettings = `"wght" ${safeDefault}`;
        }
      }

      const containerRect = containerEl.getBoundingClientRect();
      const rects = spans.map((span) =>
        span ? span.getBoundingClientRect() : null
      );

      centers = rects.map((rect) => {
        if (!rect) return { x: 0, y: 0 };
        return {
          x: rect.left - containerRect.left + rect.width / 2,
          y: rect.top - containerRect.top + rect.height / 2,
        };
      });

      // Lock each glyph's resting advance width to avoid reflow/jitter on weight changes.
      rects.forEach((rect, idx) => {
        const span = spans[idx];
        if (span && rect && rect.width > 0) {
          span.style.width = `${rect.width}px`;
        }
      });
    };

    const applyWeights = () => {
      for (let i = 0; i < spans.length; i++) {
        const span = spans[i];
        if (!span) continue;
        const w = currentWeights[i];
        if (Math.abs(w - lastAppliedWeights[i]) > 0.25) {
          span.style.fontVariationSettings = `"wght" ${w.toFixed(1)}`;
          lastAppliedWeights[i] = w;
        }
      }
    };

    const tick = (timestamp: number) => {
      if (disposed || !isInViewport) {
        rafId = null;
        return;
      }

      const dt = lastFrameTime ? clamp(timestamp - lastFrameTime, 1, 50) : 16;
      lastFrameTime = timestamp;

      // Exponential smoothing settling >95% within ~165-200ms.
      const factor = 1 - Math.exp(-dt / 55);
      let stillAnimating = false;

      for (let i = 0; i < spans.length; i++) {
        const diff = targetWeights[i] - currentWeights[i];
        if (Math.abs(diff) > 0.2) {
          currentWeights[i] += diff * factor;
          stillAnimating = true;
        } else {
          currentWeights[i] = targetWeights[i];
        }
      }

      applyWeights();

      if (stillAnimating) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastFrameTime = 0;
      }
    };

    const startLoop = () => {
      if (rafId === null && isInViewport && !disposed) {
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const restoreRestingWeights = () => {
      for (let i = 0; i < targetWeights.length; i++) {
        targetWeights[i] = safeDefault;
      }
      startLoop();
    };

    const handlePointerMove = (event: MouseEvent) => {
      if (!isInViewport || centers.length === 0) return;

      const containerRect = containerEl.getBoundingClientRect();
      const pointerX = event.clientX - containerRect.left;
      const pointerY = event.clientY - containerRect.top;

      for (let i = 0; i < spans.length; i++) {
        const c = centers[i];
        if (!c) continue;
        const dx = pointerX - c.x;
        const dy = pointerY - c.y;
        const dist = Math.hypot(dx, dy);

        if (dist >= radius) {
          targetWeights[i] = safeDefault;
        } else {
          const norm = 1 - dist / radius;
          // Smoothstep falloff for organic weight transition
          const eased = norm * norm * (3 - 2 * norm);
          targetWeights[i] = clamp(
            safeDefault + (maxWeight - safeDefault) * eased,
            minWeight,
            maxWeight
          );
        }
      }

      startLoop();
    };

    const handlePointerLeave = () => {
      restoreRestingWeights();
    };

    const handleResize = () => {
      measureCharacters();
    };

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInViewport = entry.isIntersecting;
          if (!isInViewport) {
            if (rafId !== null) {
              window.cancelAnimationFrame(rafId);
              rafId = null;
            }
            for (let i = 0; i < spans.length; i++) {
              currentWeights[i] = safeDefault;
              targetWeights[i] = safeDefault;
              lastAppliedWeights[i] = safeDefault;
              const span = spans[i];
              if (span) {
                span.style.fontVariationSettings = `"wght" ${safeDefault}`;
              }
            }
          }
        },
        { threshold: 0 }
      );
      intersectionObserver.observe(trackingEl);
    }

    const init = async () => {
      try {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
      } catch {
        // Ignore font readiness rejection and fall back gracefully.
      }
      if (disposed) return;
      measureCharacters();
    };

    init();

    trackingEl.addEventListener('mousemove', handlePointerMove, {
      passive: true,
    });
    trackingEl.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      disposed = true;
      trackingEl.removeEventListener('mousemove', handlePointerMove);
      trackingEl.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      intersectionObserver?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      resetStaticWeights();
    };
  }, [
    enabled,
    maxWeight,
    minWeight,
    prefersReducedMotion,
    radius,
    safeDefault,
    text,
    totalChars,
    trackingRef,
  ]);

  let runningIndex = 0;

  return (
    <span ref={containerRef} className={`variable-weight-root ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="variable-weight-visual">
        {words.map((word, wordIdx) => {
          const chars = Array.from(word);
          return (
            <Fragment key={`${word}-${wordIdx}`}>
              <span className="vw-word">
                {chars.map((char) => {
                  const charIndex = runningIndex++;
                  return (
                    <span
                      key={`${wordIdx}-${charIndex}`}
                      ref={(el) => {
                        charRefs.current[charIndex] = el;
                      }}
                      className="vw-char"
                    >
                      {char}
                    </span>
                  );
                })}
              </span>
              {wordIdx < words.length - 1 ? ' ' : null}
            </Fragment>
          );
        })}
      </span>
    </span>
  );
}
