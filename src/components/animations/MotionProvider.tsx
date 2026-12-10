'use client';

import type { ReactNode } from 'react';
import { MotionConfig } from 'motion/react';

interface MotionProviderProps {
  children: ReactNode;
  forceReducedMotion?: boolean;
}

export function MotionProvider({
  children,
  forceReducedMotion = false,
}: MotionProviderProps) {
  return (
    <MotionConfig reducedMotion={forceReducedMotion ? 'always' : 'user'}>
      {children}
    </MotionConfig>
  );
}
