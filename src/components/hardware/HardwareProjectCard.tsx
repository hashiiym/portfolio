'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import type { ProjectItem } from '@/types/project';
import { MOTION_EASE } from '@/lib/motion';
import { ProjectCoverVisual } from '@/components/projects/ProjectCoverVisual';

interface HardwareProjectCardProps {
  project: ProjectItem;
  index: number;
}

export function HardwareProjectCard({
  project,
  index,
}: HardwareProjectCardProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.article
      className="project-card project-card--hardware"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.32,
        delay: prefersReducedMotion ? 0 : index * 0.08,
        ease: MOTION_EASE,
      }}
    >
      <div className="project-visual project-visual--blueprint">
        <div className="project-visual-meta">
          <span>{project.schematicCode}</span>
          <span>{project.previewRoute}</span>
        </div>
        <div className="project-visual-canvas">
          <ProjectCoverVisual project={project} />
        </div>
      </div>

      <div className="project-card-body">
        <div className="project-top">
          <span className="project-number">{project.number}</span>
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-icon-link"
              aria-label={`View ${project.title} source on GitHub`}
            >
              ↗
            </a>
          ) : null}
        </div>

        <div className="project-middle">
          <h4 className="project-title">{project.title}</h4>
          <p className="project-desc">{project.description}</p>

          <div className="project-specs">
            {project.specs.map((spec) => (
              <div key={spec.label} className="project-spec-item">
                <span className="project-spec-label">{spec.label}</span>
                <span className="project-spec-value">{spec.value}</span>
              </div>
            ))}
          </div>

          <div className="project-tech">
            {project.tech.map((tag) => (
              <span key={tag} className="project-tech-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="project-bottom">
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-action-link"
            >
              GitHub ↗
            </a>
          ) : (
            <span className="project-action-link opacity-70">
              Source link pending
            </span>
          )}
          <Link href={project.detailsUrl} className="project-action-link">
            Case Study →
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
