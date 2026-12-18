'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_EASE } from '@/lib/motion';
import type { WorkshopItem } from '@/types/workshop';

interface WorkshopCardProps {
  workshop: WorkshopItem;
  index: number;
}

function formatEventDate(raw?: string): string | null {
  if (!raw) return null;
  const parsed = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function WorkshopCard({ workshop, index }: WorkshopCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);

  const visibleTags = workshop.tags.slice(0, 4);
  const extraTags = Math.max(0, workshop.tags.length - visibleTags.length);
  const dateLabel = formatEventDate(workshop.eventDate);
  const detailHref = `/workshops/${workshop.slug}`;

  const categoryText = [workshop.category, workshop.audienceLevel]
    .filter(Boolean)
    .join(' · ') || 'Workshop Session';

  const artifactCounts = [
    workshop.codeSnippets.length > 0
      ? `${workshop.codeSnippets.length} Snippet${workshop.codeSnippets.length > 1 ? 's' : ''}`
      : null,
    workshop.resources.length > 0
      ? `${workshop.resources.length} Resource${workshop.resources.length > 1 ? 's' : ''}`
      : null,
    workshop.relatedProjects.length > 0
      ? `${workshop.relatedProjects.length} Project${workshop.relatedProjects.length > 1 ? 's' : ''}`
      : null,
  ].filter(Boolean);

  return (
    <motion.article
      className="project-card workshop-card"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.3,
        delay: prefersReducedMotion ? 0 : index * 0.065,
        ease: MOTION_EASE,
      }}
    >
      <div className="project-card-header">
        <span className="project-card-index">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="project-card-category">{categoryText}</span>
      </div>

      <Link
        href={detailHref}
        className="project-card-media project-card-media--hardware"
        aria-label={`Open ${workshop.title} workshop`}
      >
        {workshop.coverImage && !imgFailed ? (
          <div
            className={`project-cover-frame ${
              workshop.coverImage.orientation === 'landscape'
                ? 'project-cover-frame--photo'
                : 'project-cover-frame--contain'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={workshop.coverImage.url}
              alt={workshop.coverImage.alt}
              width={workshop.coverImage.width}
              height={workshop.coverImage.height}
              className={`project-cover-image${
                workshop.coverImage.orientation === 'landscape'
                  ? ' project-cover-image--cover'
                  : ''
              }`}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
            />
          </div>
        ) : (
          <div className="workshop-cover-fallback">
            <span className="workshop-cover-fallback-code">
              WORKSHOP // {String(index + 1).padStart(2, '0')}
            </span>
            {dateLabel || workshop.durationLabel ? (
              <span className="workshop-cover-fallback-meta">
                {[dateLabel, workshop.durationLabel].filter(Boolean).join(' · ')}
              </span>
            ) : null}
          </div>
        )}
      </Link>

      <div className="project-card-body">
        {(dateLabel || workshop.location || workshop.durationLabel) ? (
          <div className="workshop-card-meta-line">
            {[dateLabel, workshop.durationLabel, workshop.location]
              .filter(Boolean)
              .join(' · ')}
          </div>
        ) : null}

        <h2 className="project-title">
          <Link href={detailHref} className="project-title-link">
            {workshop.title}
          </Link>
        </h2>

        {workshop.summary ? (
          <p className="project-desc">{workshop.summary}</p>
        ) : null}

        {artifactCounts.length > 0 ? (
          <div className="workshop-card-artifacts">
            {artifactCounts.map((item) => (
              <span key={item} className="workshop-card-artifact-chip">
                {item}
              </span>
            ))}
          </div>
        ) : null}

        {visibleTags.length > 0 ? (
          <div className="project-tech" aria-label="Topics covered">
            {visibleTags.map((tag) => (
              <span key={tag} className="project-tech-tag">
                {tag}
              </span>
            ))}
            {extraTags > 0 ? (
              <span className="project-tech-tag">+{extraTags}</span>
            ) : null}
          </div>
        ) : null}

        <div className="project-bottom">
          <Link href={detailHref} className="project-primary-action">
            <span>Open Guide</span>
            <span className="project-action-arrow" aria-hidden="true">
              →
            </span>
          </Link>

          {workshop.repoUrl ? (
            <a
              href={workshop.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-secondary-action"
            >
              <span>GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>
          ) : workshop.slidesUrl ? (
            <a
              href={workshop.slidesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-secondary-action"
            >
              <span>Slides</span>
              <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}
