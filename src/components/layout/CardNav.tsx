'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import {
  MOTION_EASE,
  NOTCH_COLLAPSE_TRANSITION,
  NOTCH_EXPAND_TRANSITION,
  NOTCH_HOVER_TRANSITION,
} from '@/lib/motion';
import { SITE_CONFIG } from '@/lib/site';

interface NavDestination {
  label: string;
  href: string;
  match: (pathname: string, activeHash: string) => boolean;
}

const EXPLORE_LINKS: readonly NavDestination[] = [
  {
    label: 'Home',
    href: '/',
    match: (pathname, hash) =>
      pathname === '/' && (!hash || hash === '#home'),
  },
  {
    label: 'Hardware Lab',
    href: '/hardware',
    match: (pathname) => pathname.startsWith('/hardware'),
  },
  {
    label: 'Software Studio',
    href: '/software',
    match: (pathname) => pathname.startsWith('/software'),
  },
  {
    label: 'Workshops',
    href: '/workshops',
    match: (pathname) => pathname.startsWith('/workshops'),
  },
  {
    label: 'Journal',
    href: '/journal',
    match: (pathname) => pathname.startsWith('/journal'),
  },
  {
    label: 'Featured Projects',
    href: '/#projects',
    match: (pathname, hash) => pathname === '/' && hash === '#projects',
  },
];

const IDENTITY_LINKS: readonly NavDestination[] = [
  {
    label: 'About',
    href: '/about',
    match: (pathname, hash) =>
      pathname === '/about' || (pathname === '/' && hash === '#about'),
  },
  {
    label: 'Skills',
    href: '/#skills',
    match: (pathname, hash) => pathname === '/' && hash === '#skills',
  },
  {
    label: 'Trajectory',
    href: '/#journey',
    match: (pathname, hash) => pathname === '/' && hash === '#journey',
  },
  {
    label: 'Now',
    href: '/now',
    match: (pathname) => pathname === '/now',
  },
  {
    label: 'Playground',
    href: '/playground',
    match: (pathname) => pathname === '/playground',
  },
  {
    label: 'Contact',
    href: '/contact',
    match: (pathname, hash) =>
      pathname === '/contact' || (pathname === '/' && hash === '#contact'),
  },
];

const CONNECT_LINKS = [
  { label: 'Email', href: `mailto:${SITE_CONFIG.email}`, external: false },
  { label: 'GitHub', href: SITE_CONFIG.socials.github, external: true },
  { label: 'LinkedIn', href: SITE_CONFIG.socials.linkedin, external: true },
  { label: 'X', href: SITE_CONFIG.socials.x, external: true },
] as const;

const COLLAPSED_WIDTH = 160;
const HOVERED_WIDTH = 176;
const COLLAPSED_HEIGHT = 40;
const HOVERED_HEIGHT = 43;
const DEFAULT_EXPANDED_WIDTH = 520;
const DEFAULT_EXPANDED_HEIGHT = 378;

const CONTENT_CONTAINER_VARIANTS: Variants = {
  closed: {
    opacity: 0,
    transition: {
      duration: 0.14,
      ease: MOTION_EASE,
    },
  },
  open: {
    opacity: 1,
    transition: {
      duration: 0.28,
      delay: 0.06,
      ease: MOTION_EASE,
      staggerChildren: 0.022,
      delayChildren: 0.06,
    },
  },
};

const ITEM_VARIANTS: Variants = {
  closed: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.12, ease: MOTION_EASE },
  },
  open: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: MOTION_EASE },
  },
};

function NotchEar({ side }: { side: 'left' | 'right' }) {
  return (
    <span className={`notch-ear notch-ear--${side}`} aria-hidden="true">
      <span className={`notch-ear-glass notch-ear-glass--${side}`} />
      <svg
        className="notch-ear-stroke"
        width="16"
        height="14"
        viewBox="0 0 16 14"
        fill="none"
      >
        <path
          d="M 0 0.5 L 1 0.5 A 13.5 13.5 0 0 1 14.5 14"
          stroke="var(--notch-border)"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          d="M 0 1.5 L 2 1.5 A 13.5 12.5 0 0 1 15.5 14"
          stroke="var(--notch-highlight)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function LinkArrowIcon() {
  return (
    <svg
      className="notch-link-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17L17 7M17 7H7M17 7V17" />
    </svg>
  );
}

export function CardNav() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [activeHash, setActiveHash] = useState('');
  const [panelSize, setPanelSize] = useState({
    width: DEFAULT_EXPANDED_WIDTH,
    height: DEFAULT_EXPANDED_HEIGHT,
    collapsedHeight: COLLAPSED_HEIGHT,
  });

  const navRef = useRef<HTMLElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const prevPathnameRef = useRef(pathname);

  const measurePanel = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width =
      vw <= 640
        ? Math.max(264, vw - 32)
        : Math.min(DEFAULT_EXPANDED_WIDTH, vw - 48);

    const topBarHeight = topBarRef.current?.offsetHeight ?? COLLAPSED_HEIGHT;
    const collapsedHeight = Math.max(COLLAPSED_HEIGHT, topBarHeight);
    const contentScrollHeight = contentRef.current?.scrollHeight ?? 300;
    const maxAllowedHeight = Math.max(200, vh - 16);
    const height = Math.min(collapsedHeight + contentScrollHeight, maxAllowedHeight);

    return { width, height, collapsedHeight };
  }, []);

  const setMenuOpen = useCallback(
    (open: boolean, restoreFocus = false) => {
      if (open) {
        setIsHovered(false);
        setPanelSize(measurePanel());
      }
      setIsExpanded(open);
      if (!open && restoreFocus) {
        triggerRef.current?.focus({ preventScroll: true });
      }
    },
    [measurePanel]
  );

  // Sync inert attribute cleanly so hidden links cannot receive keyboard focus
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.inert = !isExpanded;
    }
  }, [isExpanded]);

  // Measure initial panel width cleanly on mount & keep responsive on resize
  useEffect(() => {
    const updateMeasurements = () => {
      setPanelSize(measurePanel());
    };

    const rafId = window.requestAnimationFrame(updateMeasurements);
    window.addEventListener('resize', updateMeasurements);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateMeasurements);
    };
  }, [measurePanel]);

  // Close menu cleanly when route changes (e.g. browser back/forward)
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      const rafId = window.requestAnimationFrame(() => {
        setIsExpanded(false);
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [pathname]);

  // Handle Escape key and outside clicks
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isExpanded) {
        event.preventDefault();
        setMenuOpen(false, true);
      }
    };

    const handlePointerDownOutside = (event: MouseEvent) => {
      if (
        isExpanded &&
        navRef.current &&
        event.target instanceof Node &&
        !navRef.current.contains(event.target)
      ) {
        const focusInsideMenu = Boolean(
          contentRef.current?.contains(document.activeElement)
        );
        setMenuOpen(false, focusInsideMenu);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDownOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDownOutside);
    };
  }, [isExpanded, setMenuOpen]);

  // Active section highlighting on homepage
  useEffect(() => {
    if (pathname !== '/' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            if (id) setActiveHash(`#${id}`);
          }
        }
      },
      {
        root: null,
        rootMargin: '-35% 0px -50% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  const handleToggle = () => {
    setMenuOpen(!isExpanded, isExpanded);
  };

  const handleLinkClick = () => {
    if (isExpanded) {
      const focusInsideMenu = Boolean(
        contentRef.current?.contains(document.activeElement)
      );
      setMenuOpen(false, focusInsideMenu);
    }
  };

  const handlePointerEnter = (event: ReactPointerEvent<HTMLElement>) => {
    if (!isExpanded && event.pointerType === 'mouse') {
      setIsHovered(true);
    }
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
  };

  const currentActiveHash = pathname === '/' ? activeHash : '';

  const targetWidth = isExpanded
    ? panelSize.width
    : isHovered && !prefersReducedMotion
      ? HOVERED_WIDTH
      : COLLAPSED_WIDTH;

  const targetHeight = isExpanded
    ? panelSize.height
    : isHovered && !prefersReducedMotion
      ? Math.max(HOVERED_HEIGHT, panelSize.collapsedHeight + 3)
      : panelSize.collapsedHeight;

  const activeTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : isExpanded
      ? NOTCH_EXPAND_TRANSITION
      : isHovered
        ? NOTCH_HOVER_TRANSITION
        : NOTCH_COLLAPSE_TRANSITION;

  return (
    <div className="notch-nav-host">
      <motion.nav
        ref={navRef}
        className={`notch-nav ${isExpanded ? 'open' : ''}`}
        aria-label="Main navigation"
        initial={false}
        animate={{
          width: targetWidth,
          height: targetHeight,
          borderBottomLeftRadius: isExpanded ? 20 : 14,
          borderBottomRightRadius: isExpanded ? 20 : 14,
        }}
        transition={activeTransition}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <NotchEar side="left" />
        <NotchEar side="right" />
        <span className="notch-outline" aria-hidden="true" />

        <div className="notch-clip">
          <div ref={topBarRef} className="notch-top-bar">
            <button
              ref={triggerRef}
              type="button"
              className={`notch-trigger ${isExpanded ? 'open' : ''}`}
              aria-label={
                isExpanded ? 'Close navigation menu' : 'Open navigation menu'
              }
              aria-expanded={isExpanded}
              aria-controls="notch-nav-content"
              onClick={handleToggle}
            >
              <span
                className={`notch-hamburger ${isExpanded ? 'open' : ''}`}
                aria-hidden="true"
              >
                <span className="notch-hamburger-line" />
                <span className="notch-hamburger-line" />
              </span>
              <span className="notch-trigger-label">
                {isExpanded ? 'CLOSE' : 'MENU'}
              </span>
            </button>
          </div>

          <motion.div
            ref={contentRef}
            id="notch-nav-content"
            className="notch-content"
            style={{ width: `${Math.max(240, panelSize.width - 2)}px` }}
            aria-hidden={!isExpanded}
            initial={false}
            animate={isExpanded ? 'open' : 'closed'}
            variants={CONTENT_CONTAINER_VARIANTS}
          >
            <div className="notch-groups">
              <div className="notch-group">
                <motion.div className="notch-group-label" variants={ITEM_VARIANTS}>
                  01 / Explore
                </motion.div>
                <ul className="notch-link-list">
                  {EXPLORE_LINKS.map((item) => {
                    const isActive = item.match(pathname, currentActiveHash);
                    return (
                      <motion.li key={item.href} variants={ITEM_VARIANTS}>
                        <Link
                          href={item.href}
                          className={`notch-link ${isActive ? 'active' : ''}`}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={handleLinkClick}
                        >
                          <span className="notch-link-text">{item.label}</span>
                          <LinkArrowIcon />
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>

              <div className="notch-group">
                <motion.div className="notch-group-label" variants={ITEM_VARIANTS}>
                  02 / Identity
                </motion.div>
                <ul className="notch-link-list">
                  {IDENTITY_LINKS.map((item) => {
                    const isActive = item.match(pathname, currentActiveHash);
                    return (
                      <motion.li key={item.href} variants={ITEM_VARIANTS}>
                        <Link
                          href={item.href}
                          className={`notch-link ${isActive ? 'active' : ''}`}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={handleLinkClick}
                        >
                          <span className="notch-link-text">{item.label}</span>
                          <LinkArrowIcon />
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <motion.div className="notch-connect-bar" variants={ITEM_VARIANTS}>
              <span className="notch-connect-label">Connect</span>
              <div className="notch-connect-links">
                {CONNECT_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className="notch-connect-link"
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    onClick={handleLinkClick}
                  >
                    {item.label}
                    {item.external ? ' ↗' : ''}
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.nav>
    </div>
  );
}
