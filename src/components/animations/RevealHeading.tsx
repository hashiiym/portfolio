'use client';

import { motion, useReducedMotion, type Variants } from 'motion/react';
import { MOTION_EASE } from '@/lib/motion';

interface RevealHeadingProps {
  text: string;
  className?: string;
}

const HEADING_VARIANTS: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.04,
    },
  },
};

const WORD_VARIANTS: Variants = {
  hidden: {
    y: '100%',
    opacity: 0,
  },
  visible: {
    y: '0%',
    opacity: 1,
    transition: {
      duration: 0.55,
      ease: MOTION_EASE,
    },
  },
};

export function RevealHeading({ text, className = '' }: RevealHeadingProps) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.trim().split(/\s+/).filter(Boolean);

  if (prefersReducedMotion) {
    return <h2 className={`reveal-heading ${className}`}>{text}</h2>;
  }

  return (
    <motion.h2
      className={`reveal-heading ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      variants={HEADING_VARIANTS}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="word-wrapper">
          <motion.span
            className="reveal-word-motion"
            variants={WORD_VARIANTS}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.h2>
  );
}
