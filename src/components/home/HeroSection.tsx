'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'motion/react';
import { DEFAULT_PROFILE } from '@/lib/site';
import type { ProfileData } from '@/types/portfolio';

interface HeroSectionProps {
  profile?: ProfileData;
  enableGlow?: boolean;
  enableParallax?: boolean;
}

export function HeroSection({
  profile = DEFAULT_PROFILE,
  enableGlow = true,
  enableParallax = true,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const circuitRef = useRef<HTMLImageElement>(null);
  const [scrolledPast, setScrolledPast] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolledPast(y > 50);

      if (
        enableParallax &&
        !prefersReducedMotion &&
        circuitRef.current &&
        y < window.innerHeight
      ) {
        circuitRef.current.style.transform = `translateY(${y * 0.3}px)`;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [enableParallax, prefersReducedMotion]);

  useEffect(() => {
    if (!enableGlow || prefersReducedMotion) return;
    if (
      typeof window === 'undefined' ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    const heroEl = heroRef.current;
    const glowEl = glowRef.current;
    if (!heroEl || !glowEl) return;

    const handleMove = (event: MouseEvent) => {
      glowEl.style.left = `${event.clientX}px`;
      glowEl.style.top = `${event.clientY}px`;
    };
    const handleEnter = () => {
      glowEl.style.opacity = '1';
    };
    const handleLeave = () => {
      glowEl.style.opacity = '0';
    };

    heroEl.addEventListener('mousemove', handleMove, { passive: true });
    heroEl.addEventListener('mouseenter', handleEnter);
    heroEl.addEventListener('mouseleave', handleLeave);

    return () => {
      heroEl.removeEventListener('mousemove', handleMove);
      heroEl.removeEventListener('mouseenter', handleEnter);
      heroEl.removeEventListener('mouseleave', handleLeave);
    };
  }, [enableGlow, prefersReducedMotion]);

  return (
    <section className="hero" id="home" ref={heroRef}>
      <div className="container">
        <div className="hero-content">
          <div className="hero-chip">
            <span className="chip-dot" aria-hidden="true" />
            <span className="chip-text">{profile.availability}</span>
          </div>

          <h1 className="hero-name">{profile.name}</h1>

          <div className="hero-role">{profile.role}</div>

          <p className="hero-tagline">{profile.tagline}</p>

          <div className="hero-ctas">
            <a href="#projects" className="cta-link-text">
              View Projects →
            </a>
            {profile.cvUrl ? (
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-btn-outline"
              >
                Download CV
              </a>
            ) : (
              <a href="#contact" className="cta-btn-outline">
                Request CV
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="hero-scroll-text" aria-hidden="true">
        SCROLL TO EXPLORE
      </div>

      <div
        className={`scroll-indicator ${scrolledPast ? 'hidden' : 'visible'}`}
        aria-hidden="true"
      >
        <span className="scroll-line" />
      </div>

      <div id="hero-glow" ref={glowRef} aria-hidden="true" />

      <Image
        ref={circuitRef}
        src="/images/circuit.png"
        id="hero-circuit"
        alt=""
        aria-hidden="true"
        width={780}
        height={780}
        priority
        sizes="(max-width: 768px) 320px, 50vw"
      />
    </section>
  );
}
