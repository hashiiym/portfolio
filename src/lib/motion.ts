import type { Transition } from 'motion/react';

/**
 * Portfolio 2.0 motion tokens aligned with the monochrome animation system:
 * - Instant feedback: 120–180ms
 * - Micro-interactions: 180–250ms
 * - Standard transitions: 300–400ms
 * - Segmented toggle: 400–450ms
 * - Major page transitions: 450–650ms
 * - Entrance stagger: 50–80ms
 */
export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
  instant: 0.16,
  micro: 0.22,
  standard: 0.34,
  toggle: 0.42,
  page: 0.5,
  stagger: 0.075,
} as const;

export const TOGGLE_SPRING: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export const REVEAL_TRANSITION: Transition = {
  duration: MOTION_DURATION.standard,
  ease: MOTION_EASE,
};

export const SHOWCASE_EXIT_TRANSITION: Transition = {
  duration: MOTION_DURATION.instant,
  ease: [0.4, 0, 1, 1],
};

export const SHOWCASE_ENTER_TRANSITION: Transition = {
  duration: 0.3,
  ease: MOTION_EASE,
};

export const NOTCH_EXPAND_TRANSITION: Transition = {
  type: 'spring',
  stiffness: 240,
  damping: 28,
  mass: 0.9,
};

export const NOTCH_COLLAPSE_TRANSITION: Transition = {
  type: 'spring',
  stiffness: 280,
  damping: 32,
  mass: 0.85,
};

export const NOTCH_HOVER_TRANSITION: Transition = {
  type: 'spring',
  stiffness: 360,
  damping: 30,
  mass: 0.65,
};
