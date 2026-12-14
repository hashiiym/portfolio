'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import type { ProjectItem } from '@/types/project';
import { MOTION_EASE } from '@/lib/motion';
import { ProjectCoverVisual } from '@/components/projects/ProjectCoverVisual';

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  variant: 'hardware' | 'software';
  categoryLabel: string;
}

export function ProjectCard({
  project,
  index,
  variant,
  categoryLabel,
}: ProjectCardProps) {
  const prefersReducedMotion = useReducedMotion();

  const visibleTech = project.tech.slice(0, 4);
  const extraTechCount = Math.max(0, project.tech.length - visibleTech.length);
  const secondaryAction = project.githubUrl
    ? { href: project.githubUrl, label: 'GitHub' }
    : project.liveUrl
      ? { href: project.liveUrl, label: 'Live App' }
      : project.docsUrl
        ? { href: project.docsUrl, label: 'Docs' }
        : null;

  return (
    <motion.article
      className={`project-card project-card--${variant}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.3,
        delay: prefersReducedMotion ? 0 : index * 0.065,
        ease: MOTION_EASE,
      }}
    >
      {/* 1. Minimal project number and category */}
      <div className="project-card-header">
        <span className="project-card-index">{project.number}</span>
        <span className="project-card-category">{categoryLabel}</span>
      </div>

      {/* 2. Responsive 16:9 project cover frame */}
      <Link
        href={project.detailsUrl}
        className={`project-card-media project-card-media--${variant}`}
        aria-label={`Open ${project.title} case study`}
      >
        <ProjectCoverVisual project={project} />
      </Link>

      {/* 3–6. Title, concise summary, technology tags & actions */}
      <div className="project-card-body">
        <h4 className="project-title">
          <Link href={project.detailsUrl} className="project-title-link">
            {project.title}
          </Link>
        </h4>

        <p className="project-desc">{project.description}</p>

        {visibleTech.length > 0 ? (
          <div className="project-tech" aria-label="Technologies used">
            {visibleTech.map((tag) => (
              <span key={tag} className="project-tech-tag">
                {tag}
              </span>
            ))}
            {extraTechCount > 0 ? (
              <span className="project-tech-tag">+{extraTechCount}</span>
            ) : null}
          </div>
        ) : null}

        <div className="project-bottom">
          <Link href={project.detailsUrl} className="project-primary-action">
            <span>Case Study</span>
            <span className="project-action-arrow" aria-hidden="true">
              →
            </span>
          </Link>

          {secondaryAction ? (
            <a
              href={secondaryAction.href}
              target="_blank"
              rel="noopener noreferrer"
              className="project-secondary-action"
            >
              <span>{secondaryAction.label}</span>
              <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}
