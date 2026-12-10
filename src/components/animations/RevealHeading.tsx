'use client';

import { motion, useReducedMotion } from 'motion/react';
import { MOTION_EASE } from '@/lib/motion';

interface RevealHeadingProps {
  text: string;
  className?: string;
}

export function RevealHeading({ text, className = '' }: RevealHeadingProps) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.trim().split(/\s+/);

  if (prefersReducedMotion) {
    return <h2 className={`reveal-heading ${className}`}>{text}</h2>;
  }

  return (
    <h2 className={`reveal-heading ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="word-wrapper">
          <motion.span
            className="reveal-word-motion"
            initial={{ y: '100%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.65,
              delay: 0.08 + idx * 0.045,
              ease: MOTION_EASE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}
