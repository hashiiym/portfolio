'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/site';

function LinkArrowIcon() {
  return (
    <svg
      className="nav-card-link-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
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
  const [isExpanded, setIsExpanded] = useState(false);
  const [navHeight, setNavHeight] = useState(60);
  const [activeHash, setActiveHash] = useState<string>('');

  const navRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  const computeHeight = useCallback(() => {
    const contentEl = contentRef.current;
    if (!contentEl) return 60;
    const viewportOffset = window.innerWidth <= 768 ? 32 : 48;
    const available = Math.max(60, window.innerHeight - viewportOffset);
    return Math.min(60 + contentEl.scrollHeight, available);
  }, []);

  const setMenuOpen = useCallback(
    (open: boolean, restoreFocus = false) => {
      setIsExpanded(open);
      setNavHeight(open ? computeHeight() : 60);
      if (restoreFocus) {
        hamburgerRef.current?.focus();
      }
    },
    [computeHeight]
  );

  // Sync inert attribute cleanly without React warning on boolean/string attribute
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.inert = !isExpanded;
    }
  }, [isExpanded]);

  // Close menu on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsExpanded(false);
    setNavHeight(60);
  }, [pathname]);

  // Handle Escape, click outside, and window resize
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isExpanded) {
        setMenuOpen(false, true);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        isExpanded &&
        navRef.current &&
        event.target instanceof Node &&
        !navRef.current.contains(event.target)
      ) {
        const shouldRestore = Boolean(
          contentRef.current?.contains(document.activeElement)
        );
        setMenuOpen(false, shouldRestore);
      }
    };

    const handleResize = () => {
      if (isExpanded) {
        setNavHeight(computeHeight());
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('click', handleClickOutside);
    window.addEventListener('resize', handleResize);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('click', handleClickOutside);
      window.removeEventListener('resize', handleResize);
    };
  }, [computeHeight, isExpanded, setMenuOpen]);

  // Active section highlighting on homepage
  useEffect(() => {
    if (pathname !== '/' || typeof IntersectionObserver === 'undefined') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveHash('');
      return;
    }

    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            if (id) setActiveHash(`#${id}`);
          }
        });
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

  const handleLinkClick = () => {
    if (isExpanded) {
      const shouldRestore = Boolean(
        contentRef.current?.contains(document.activeElement)
      );
      setMenuOpen(false, shouldRestore);
    }
  };

  const isHome = pathname === '/';

  return (
    <div className="card-nav-container">
      <nav
        ref={navRef}
        className={`card-nav ${isExpanded ? 'open' : ''}`}
        aria-label="Main navigation"
        style={{ height: `${navHeight}px` }}
      >
        <div className="card-nav-top">
          <button
            ref={hamburgerRef}
            type="button"
            className={`hamburger-menu ${isExpanded ? 'open' : ''}`}
            aria-label={isExpanded ? 'Close menu' : 'Open menu'}
            aria-expanded={isExpanded}
            aria-controls="nav-content"
            onClick={() => setMenuOpen(!isExpanded)}
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>

          <Link
            href={isHome ? '#home' : '/'}
            className="nav-brand-monogram"
            aria-label="Muhammed Hashim Home"
          >
            MH
          </Link>

          <Link
            href={isHome ? '#contact' : '/contact'}
            className="card-nav-cta-button"
          >
            Contact
          </Link>
        </div>

        <div
          ref={contentRef}
          id="nav-content"
          className="card-nav-content"
          aria-hidden={!isExpanded}
        >
          {/* Card 01: Identity */}
          <div
            className="nav-card"
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text-primary)',
            }}
          >
            <div className="nav-card-label">Identity</div>
            <div className="nav-card-links">
              <Link
                className={`nav-card-link ${
                  pathname === '/' && activeHash === '#about' ? 'active' : ''
                }`}
                href="/#about"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Bio Profile
              </Link>
              <Link
                className={`nav-card-link ${
                  pathname === '/' && activeHash === '#skills' ? 'active' : ''
                }`}
                href="/#skills"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Tech Skills
              </Link>
              <Link
                className={`nav-card-link ${
                  pathname === '/' && activeHash === '#journey' ? 'active' : ''
                }`}
                href="/#journey"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Trajectory
              </Link>
              <Link
                className={`nav-card-link ${pathname === '/about' ? 'active' : ''}`}
                href="/about"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                About &amp; Philosophy
              </Link>
              <Link
                className={`nav-card-link ${pathname === '/now' ? 'active' : ''}`}
                href="/now"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Now
              </Link>
            </div>
          </div>

          {/* Card 02: Two Worlds */}
          <div
            className="nav-card"
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text-primary)',
            }}
          >
            <div className="nav-card-label">Worlds</div>
            <div className="nav-card-links">
              <Link
                className={`nav-card-link ${
                  pathname === '/' && activeHash === '#projects' ? 'active' : ''
                }`}
                href="/#projects"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Featured Projects
              </Link>
              <Link
                className={`nav-card-link ${
                  pathname.startsWith('/hardware') ? 'active' : ''
                }`}
                href="/hardware"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Hardware Lab
              </Link>
              <Link
                className={`nav-card-link ${
                  pathname.startsWith('/software') ? 'active' : ''
                }`}
                href="/software"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Software Studio
              </Link>
              <Link
                className={`nav-card-link ${
                  pathname.startsWith('/journal') ? 'active' : ''
                }`}
                href="/journal"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Journal
              </Link>
              <Link
                className={`nav-card-link ${
                  pathname === '/playground' ? 'active' : ''
                }`}
                href="/playground"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Playground
              </Link>
            </div>
          </div>

          {/* Card 03: Connect */}
          <div
            className="nav-card"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              color: 'var(--color-text-primary)',
            }}
          >
            <div className="nav-card-label">Connect</div>
            <div className="nav-card-links">
              <a
                className="nav-card-link"
                href={`mailto:${SITE_CONFIG.email}`}
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Direct Email
              </a>
              <a
                className="nav-card-link"
                href={SITE_CONFIG.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                GitHub Profile ↗
              </a>
              <a
                className="nav-card-link"
                href={SITE_CONFIG.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                LinkedIn ↗
              </a>
              <a
                className="nav-card-link"
                href={SITE_CONFIG.socials.x}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
              >
                <LinkArrowIcon />
                Twitter / X ↗
              </a>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}
