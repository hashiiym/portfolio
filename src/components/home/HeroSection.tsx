'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'motion/react';
import { VariableWeightText } from '@/components/animations/VariableWeightText';
import { DEFAULT_PROFILE } from '@/lib/site';
import type { ProfileData } from '@/types/portfolio';

interface HeroSectionProps {
  profile?: ProfileData;
  enableAnimations?: boolean;
  enableGlow?: boolean;
  enableParallax?: boolean;
}

export function HeroSection({
  profile = DEFAULT_PROFILE,
  enableAnimations = true,
  enableGlow = true,
  enableParallax = true,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const circuitStageRef = useRef<HTMLDivElement>(null);
  const [scrolledPast, setScrolledPast] = useState(false);

  useEffect(() => {
    const canParallax =
      enableParallax &&
      !prefersReducedMotion &&
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const handleScroll = () => {
      const y = window.scrollY;
      setScrolledPast(y > 50);

      if (canParallax && circuitStageRef.current && y < window.innerHeight) {
        circuitStageRef.current.style.transform = `translateY(${y * 0.3}px)`;
      } else if (!canParallax && circuitStageRef.current) {
        circuitStageRef.current.style.transform = '';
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
    const stageEl = circuitStageRef.current;
    if (!heroEl || !glowEl || !stageEl) return;

    let rafId: number | null = null;
    let isLit = false;
    let isInsideHero = false;
    let lastClientX = 0;
    let lastClientY = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const applyMaskPosition = () => {
      stageEl.style.setProperty('--circuit-x', `${currentX.toFixed(1)}px`);
      stageEl.style.setProperty('--circuit-y', `${currentY.toFixed(1)}px`);
    };

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
        currentX = targetX;
        currentY = targetY;
        applyMaskPosition();
        rafId = null;
        return;
      }

      currentX += dx * 0.24;
      currentY += dy * 0.24;
      applyMaskPosition();
      rafId = window.requestAnimationFrame(tick);
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = stageEl.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const insideArtwork =
        rect.width > 0 &&
        rect.height > 0 &&
        localX >= 0 &&
        localX <= rect.width &&
        localY >= 0 &&
        localY <= rect.height;

      glowEl.style.left = `${clientX}px`;
      glowEl.style.top = `${clientY}px`;
      glowEl.style.opacity = isInsideHero && !insideArtwork ? '1' : '0';

      if (insideArtwork) {
        targetX = localX;
        targetY = localY;

        if (!isLit) {
          // Snap initial entry coordinate to cursor so spotlight never sweeps from origin.
          currentX = localX;
          currentY = localY;
          applyMaskPosition();
          isLit = true;
          stageEl.dataset.lit = 'true';
        } else if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (isLit) {
        isLit = false;
        stageEl.dataset.lit = 'false';
      }
    };

    const handleMove = (event: MouseEvent) => {
      isInsideHero = true;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      updatePointer(event.clientX, event.clientY);
    };

    const handleEnter = (event: MouseEvent) => {
      isInsideHero = true;
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      updatePointer(event.clientX, event.clientY);
    };

    const handleLeave = () => {
      isInsideHero = false;
      isLit = false;
      stageEl.dataset.lit = 'false';
      glowEl.style.opacity = '0';
    };

    const handleViewportScroll = () => {
      if (isInsideHero) {
        updatePointer(lastClientX, lastClientY);
      }
    };

    heroEl.addEventListener('mousemove', handleMove, { passive: true });
    heroEl.addEventListener('mouseenter', handleEnter);
    heroEl.addEventListener('mouseleave', handleLeave);
    window.addEventListener('scroll', handleViewportScroll, { passive: true });

    return () => {
      heroEl.removeEventListener('mousemove', handleMove);
      heroEl.removeEventListener('mouseenter', handleEnter);
      heroEl.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('scroll', handleViewportScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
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

          <h1 className="hero-name">
            <VariableWeightText
              text={profile.name}
              trackingRef={heroRef}
              enabled={enableAnimations}
              defaultWeight={660}
              maxWeight={900}
              minWeight={500}
              radius={160}
            />
          </h1>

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

      <div
        ref={circuitStageRef}
        className="hero-circuit-stage"
        data-lit="false"
        aria-hidden="true"
      >
        <Image
          src="/images/circuit.png"
          id="hero-circuit"
          className="hero-circuit-base"
          alt=""
          width={1024}
          height={678}
          priority
          sizes="(max-width: 768px) 320px, 50vw"
        />

        <div className="hero-circuit-lit-wrap">
          <Image
            src="/images/circuit.png"
            className="hero-circuit-lit"
            alt=""
            width={1024}
            height={678}
            priority
            sizes="(max-width: 768px) 320px, 50vw"
          />
          <Image
            src="/images/circuit.png"
            className="hero-circuit-halo"
            alt=""
            width={1024}
            height={678}
            priority
            sizes="(max-width: 768px) 320px, 50vw"
          />
        </div>
      </div>
    </section>
  );
}
