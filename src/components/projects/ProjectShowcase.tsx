'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  PORTFOLIO_PROJECTS,
  PORTFOLIO_WORLDS,
} from '@/lib/projects';
import {
  SHOWCASE_ENTER_TRANSITION,
  SHOWCASE_EXIT_TRANSITION,
} from '@/lib/motion';
import { useSessionWorld } from '@/hooks/useSessionWorld';
import { ProjectWorldToggle } from '@/components/projects/ProjectWorldToggle';
import { HardwareProjectCard } from '@/components/hardware/HardwareProjectCard';
import { SoftwareProjectCard } from '@/components/software/SoftwareProjectCard';
import { LabEntryLink } from '@/components/projects/LabEntryLink';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import type { ProjectItem } from '@/types/project';

const PANEL_ID = 'project-showcase-panel';

interface ProjectShowcaseProps {
  projects?: ProjectItem[];
}

export function ProjectShowcase({
  projects = [...PORTFOLIO_PROJECTS],
}: ProjectShowcaseProps) {
  const [activeWorld, setActiveWorld] = useSessionWorld('hardware');
  const prefersReducedMotion = useReducedMotion();

  const worldConfig = PORTFOLIO_WORLDS[activeWorld];
  const worldProjects = projects.filter(
    (project) => project.world === activeWorld
  );
  const featuredProjects = worldProjects.filter((p) => p.featured);
  const activeProjects =
    featuredProjects.length > 0 ? featuredProjects : worldProjects;
  const isHardware = activeWorld === 'hardware';
  const isCompactGrid = activeProjects.length >= 3;
  const countLabel = String(activeProjects.length).padStart(2, '0');
  const worldSummary = `${countLabel} ${
    isHardware
      ? 'FEATURED SYSTEMS · EMBEDDED & EDGE'
      : 'FEATURED PRODUCTS · WEB & AI'
  }`;

  return (
    <>
      <div className="projects-header-row">
        <SectionHeader label="// PROJECTS" heading="Things I've built." />

        <div className="world-toggle-host">
          <ProjectWorldToggle
            activeWorld={activeWorld}
            worlds={PORTFOLIO_WORLDS}
            panelId={PANEL_ID}
            onChange={setActiveWorld}
          />
        </div>
      </div>

      <div className="showcase-stage">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeWorld}
            id={PANEL_ID}
            role="tabpanel"
            aria-labelledby={`world-tab-${activeWorld}`}
            data-world={activeWorld}
            className="showcase-panel"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: prefersReducedMotion
                ? { duration: 0.01 }
                : SHOWCASE_ENTER_TRANSITION,
            }}
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.01 } }
                : { opacity: 0, y: -8, transition: SHOWCASE_EXIT_TRANSITION }
            }
          >
            <div className="world-intro">
              <div className="world-intro-copy">
                <span className="world-intro-label">{worldConfig.label}</span>
                <h3 className="world-intro-heading">{worldConfig.heading}</h3>
                <p className="world-intro-description">
                  {worldConfig.description}
                </p>
              </div>
              <div className="world-intro-meta">{worldSummary}</div>
            </div>

            {activeProjects.length > 0 ? (
              <div
                className={`projects-grid${
                  isCompactGrid ? ' projects-grid--compact' : ''
                }`}
              >
                {activeProjects.map((project, index) =>
                  isHardware ? (
                    <HardwareProjectCard
                      key={project.id}
                      project={project}
                      index={index}
                    />
                  ) : (
                    <SoftwareProjectCard
                      key={project.id}
                      project={project}
                      index={index}
                    />
                  )
                )}
              </div>
            ) : (
              <EmptyState
                label={worldConfig.label}
                title={`No published ${activeWorld} projects yet.`}
                description={`Published ${activeWorld} entries will appear here once marked public and published.`}
                actionHref={worldConfig.ctaHref}
                actionLabel={worldConfig.ctaLabel}
              />
            )}

            <div className="showcase-footer">
              <span className="showcase-footer-note">
                {worldConfig.footerNote}
              </span>
              <LabEntryLink
                href={worldConfig.ctaHref}
                label={worldConfig.ctaLabel}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}
