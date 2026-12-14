'use client';

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';

export interface TiltedCardProps {
  children: ReactNode;
  className?: string;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  perspective?: number;
  smoothness?: number;
  glare?: number;
  glareColor?: string;
  shadow?: number;
  parallax?: number;
  trackWindow?: boolean;
  floating?: boolean;
  gyroscope?: boolean;
  intro?: boolean;
  showTooltip?: boolean;
  displayOverlayContent?: boolean;
  overlayContent?: ReactNode;
  tooltipText?: string;
  flipOnClick?: boolean;
  enabled?: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function hexToRgbTriplet(hex: string): string {
  const normalized = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(normalized)) {
    const r = parseInt(normalized[0] + normalized[0], 16);
    const g = parseInt(normalized[1] + normalized[1], 16);
    const b = parseInt(normalized[2] + normalized[2], 16);
    return `${r}, ${g}, ${b}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(normalized)) {
    const r = parseInt(normalized.slice(0, 2), 16);
    const g = parseInt(normalized.slice(2, 4), 16);
    const b = parseInt(normalized.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }
  return '255, 255, 255';
}

interface SpringScalar {
  value: number;
  velocity: number;
  target: number;
}

function stepSpring(state: SpringScalar, dt: number, omega: number, zeta: number) {
  const force = omega * omega * (state.target - state.value);
  const damping = 2 * zeta * omega * state.velocity;
  state.velocity += (force - damping) * dt;
  state.value += state.velocity * dt;
}

function isSettled(state: SpringScalar, epsilon = 0.002): boolean {
  return (
    Math.abs(state.target - state.value) < epsilon &&
    Math.abs(state.velocity) < epsilon
  );
}

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getServerReducedMotionSnapshot(): boolean {
  return false;
}

export function TiltedCard({
  children,
  className = '',
  rotateAmplitude = 12,
  scaleOnHover = 1.04,
  perspective = 1000,
  smoothness = 0.65,
  glare = 0.2,
  glareColor = '#ffffff',
  shadow = 0.3,
  parallax = 0.6,
  trackWindow = false,
  floating = false,
  gyroscope = false,
  intro = false,
  showTooltip = false,
  displayOverlayContent = false,
  overlayContent,
  tooltipText,
  flipOnClick = false,
  enabled = true,
}: TiltedCardProps) {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  const isDisabled = !enabled || prefersReducedMotion;
  const glareRgb = hexToRgbTriplet(glareColor);

  // Reserved behavioral flags remain intentionally inert unless opted-in cleanly later.
  void floating;
  void gyroscope;
  void intro;
  void flipOnClick;

  useEffect(() => {
    const rootEl = rootRef.current;
    const innerEl = innerRef.current;
    if (!rootEl || !innerEl) return;

    const resetStyles = () => {
      innerEl.style.transform = '';
      innerEl.style.willChange = '';
      innerEl.style.setProperty('--tc-gx', '50%');
      innerEl.style.setProperty('--tc-gy', '50%');
      innerEl.style.setProperty('--tc-glare', '0');
      innerEl.style.setProperty('--tc-edge', '0');
      innerEl.style.setProperty('--tc-edge-angle', '135deg');
      innerEl.style.setProperty('--tc-px', '0px');
      innerEl.style.setProperty('--tc-py', '0px');
      innerEl.style.setProperty('--tc-media-scale', '1');
      innerEl.style.setProperty('--tc-shadow', '0');
      innerEl.style.setProperty('--tc-sx', '0px');
      innerEl.style.setProperty('--tc-sy', '10px');
    };

    if (isDisabled) {
      resetStyles();
      return;
    }

    if (
      typeof window === 'undefined' ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      resetStyles();
      return;
    }

    const safeSmoothness = clamp(smoothness, 0.1, 1);
    const omega = 22 - safeSmoothness * 10; // ~15.5 rad/s at 0.65 smoothness
    const zeta = 0.86;

    const rx: SpringScalar = { value: 0, velocity: 0, target: 0 };
    const ry: SpringScalar = { value: 0, velocity: 0, target: 0 };
    const scale: SpringScalar = { value: 1, velocity: 0, target: 1 };
    const gx: SpringScalar = { value: 50, velocity: 0, target: 50 };
    const gy: SpringScalar = { value: 50, velocity: 0, target: 50 };
    const active: SpringScalar = { value: 0, velocity: 0, target: 0 };

    let rafId: number | null = null;
    let lastTime = 0;
    let isInView = true;
    let isHovered = false;

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    };

    const applyFrame = () => {
      const act = clamp(active.value, 0, 1);
      const normX = ry.value / (rotateAmplitude || 1);
      const normY = -rx.value / (rotateAmplitude || 1);

      const parallaxShift = parallax * 8;
      const px = normX * parallaxShift;
      const py = normY * parallaxShift;
      const mediaScale = 1 + act * (Math.abs(parallax) * 0.045);

      const angle =
        (Math.atan2(gy.value - 50, gx.value - 50) * 180) / Math.PI + 90;
      const shadowOffsetX = -normX * 12 * act;
      const shadowOffsetY = 12 - normY * 8 * act;

      innerEl.style.transform = `perspective(${perspective}px) rotateX(${rx.value.toFixed(
        3
      )}deg) rotateY(${ry.value.toFixed(3)}deg) scale3d(${scale.value.toFixed(
        4
      )}, ${scale.value.toFixed(4)}, 1)`;
      innerEl.style.setProperty('--tc-gx', `${gx.value.toFixed(2)}%`);
      innerEl.style.setProperty('--tc-gy', `${gy.value.toFixed(2)}%`);
      innerEl.style.setProperty('--tc-glare', (act * glare).toFixed(4));
      innerEl.style.setProperty('--tc-edge', act.toFixed(4));
      innerEl.style.setProperty('--tc-edge-angle', `${angle.toFixed(1)}deg`);
      innerEl.style.setProperty('--tc-px', `${px.toFixed(2)}px`);
      innerEl.style.setProperty('--tc-py', `${py.toFixed(2)}px`);
      innerEl.style.setProperty('--tc-media-scale', mediaScale.toFixed(4));
      innerEl.style.setProperty('--tc-shadow', (act * shadow).toFixed(4));
      innerEl.style.setProperty('--tc-sx', `${shadowOffsetX.toFixed(2)}px`);
      innerEl.style.setProperty('--tc-sy', `${shadowOffsetY.toFixed(2)}px`);
    };

    const tick = (now: number) => {
      if (!isInView) {
        stopLoop();
        resetStyles();
        return;
      }

      if (lastTime === 0) {
        lastTime = now;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      stepSpring(rx, dt, omega, zeta);
      stepSpring(ry, dt, omega, zeta);
      stepSpring(scale, dt, omega, zeta);
      stepSpring(gx, dt, omega, zeta);
      stepSpring(gy, dt, omega, zeta);
      stepSpring(active, dt, omega, zeta);

      applyFrame();

      const allSettled =
        isSettled(rx, 0.01) &&
        isSettled(ry, 0.01) &&
        isSettled(scale, 0.0005) &&
        isSettled(gx, 0.05) &&
        isSettled(gy, 0.05) &&
        isSettled(active, 0.005);

      if (allSettled) {
        rx.value = rx.target;
        ry.value = ry.target;
        scale.value = scale.target;
        gx.value = gx.target;
        gy.value = gy.target;
        active.value = active.target;
        applyFrame();

        if (!isHovered && active.target === 0) {
          resetStyles();
        }
        stopLoop();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!isInView) return;
      if (rafId === null) {
        innerEl.style.willChange = 'transform';
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const updateTargetFromClient = (clientX: number, clientY: number) => {
      const rect = rootEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const xPct = clamp((clientX - rect.left) / rect.width, 0, 1);
      const yPct = clamp((clientY - rect.top) / rect.height, 0, 1);

      const centeredX = (xPct - 0.5) * 2;
      const centeredY = (yPct - 0.5) * 2;

      rx.target = -centeredY * rotateAmplitude;
      ry.target = centeredX * rotateAmplitude;
      scale.target = scaleOnHover;
      gx.target = xPct * 100;
      gy.target = yPct * 100;
      active.target = 1;
      ensureLoop();
    };

    const handleEnter = (event: MouseEvent) => {
      if (!isInView) return;
      isHovered = true;
      updateTargetFromClient(event.clientX, event.clientY);
    };

    const handleMove = (event: MouseEvent) => {
      if (!isInView) return;
      isHovered = true;
      updateTargetFromClient(event.clientX, event.clientY);
    };

    const handleLeave = () => {
      isHovered = false;
      rx.target = 0;
      ry.target = 0;
      scale.target = 1;
      gx.target = 50;
      gy.target = 50;
      active.target = 0;
      ensureLoop();
    };

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInView = entry.isIntersecting;
          if (!isInView) {
            isHovered = false;
            rx.value = rx.target = rx.velocity = 0;
            ry.value = ry.target = ry.velocity = 0;
            scale.value = scale.target = 1;
            scale.velocity = 0;
            active.value = active.target = active.velocity = 0;
            stopLoop();
            resetStyles();
          }
        },
        { rootMargin: '80px 0px' }
      );
      intersectionObserver.observe(rootEl);
    }

    if (trackWindow) {
      window.addEventListener('mousemove', handleMove, { passive: true });
      window.addEventListener('mouseleave', handleLeave);
    } else {
      rootEl.addEventListener('mouseenter', handleEnter);
      rootEl.addEventListener('mousemove', handleMove, { passive: true });
      rootEl.addEventListener('mouseleave', handleLeave);
    }

    return () => {
      stopLoop();
      intersectionObserver?.disconnect();
      if (trackWindow) {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mouseleave', handleLeave);
      } else {
        rootEl.removeEventListener('mouseenter', handleEnter);
        rootEl.removeEventListener('mousemove', handleMove);
        rootEl.removeEventListener('mouseleave', handleLeave);
      }
      resetStyles();
    };
  }, [
    isDisabled,
    rotateAmplitude,
    scaleOnHover,
    perspective,
    smoothness,
    glare,
    shadow,
    parallax,
    trackWindow,
  ]);

  return (
    <div
      ref={rootRef}
      className={`tilted-card-figure ${isDisabled ? 'tilted-card-figure--static' : ''} ${className}`}
      style={{ '--tc-glare-rgb': glareRgb } as CSSProperties}
    >
      <div ref={innerRef} className="tilted-card-inner">
        <div className="tilted-card-media">{children}</div>
        {!isDisabled ? (
          <>
            <div className="tilted-card-glare" aria-hidden="true" />
            <div className="tilted-card-edge" aria-hidden="true" />
          </>
        ) : null}
        {displayOverlayContent && overlayContent ? (
          <div className="tilted-card-overlay">{overlayContent}</div>
        ) : null}
      </div>
      {showTooltip && tooltipText ? (
        <span className="tilted-card-caption">{tooltipText}</span>
      ) : null}
    </div>
  );
}
