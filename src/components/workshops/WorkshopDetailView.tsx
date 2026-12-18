import type { ReactNode } from 'react';
import Link from 'next/link';
import type { WorkshopItem } from '@/types/workshop';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { Badge } from '@/components/ui/Badge';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { CaseStudySection } from '@/components/projects/CaseStudySection';
import { ProjectRichText } from '@/components/projects/ProjectRichText';
import { ProjectMetadataGrid } from '@/components/projects/ProjectMetadataGrid';
import { WorkshopCoverMedia } from '@/components/workshops/WorkshopCoverMedia';

interface WorkshopDetailViewProps {
  workshop: WorkshopItem;
}

function formatDateReadable(raw?: string): string | undefined {
  if (!raw) return undefined;
  const parsed = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatResourceTypeLabel(raw: string): string {
  return raw.replace(/[_-]+/g, ' ').trim().toUpperCase() || 'RESOURCE';
}

export function WorkshopDetailView({ workshop }: WorkshopDetailViewProps) {
  const formattedDate = formatDateReadable(workshop.eventDate);

  const metadataSpecs = [
    workshop.category
      ? { label: 'Category', value: workshop.category }
      : null,
    formattedDate ? { label: 'Date', value: formattedDate } : null,
    workshop.durationLabel
      ? { label: 'Duration', value: workshop.durationLabel }
      : null,
    workshop.audienceLevel
      ? { label: 'Level', value: workshop.audienceLevel }
      : null,
    workshop.location
      ? { label: 'Location', value: workshop.location }
      : null,
  ].filter((item): item is { label: string; value: string } => item !== null);

  const hasPreparationBlock =
    workshop.prerequisites.length > 0 ||
    workshop.learningOutcomes.length > 0;
  const hasRichGuide = Boolean(
    workshop.descriptionDoc || workshop.descriptionMarkdown
  );

  const sections: Array<{
    id: string;
    label: string;
    title: string;
    content: ReactNode;
  }> = [];

  if (hasPreparationBlock) {
    sections.push({
      id: 'session-brief',
      label: 'SESSION BRIEF',
      title: 'Prerequisites & Outcomes',
      content: (
        <div className="case-study-two-col">
          {workshop.prerequisites.length > 0 ? (
            <div>
              <h3 className="case-study-subcolumn-title">Prerequisites</h3>
              <ul className="case-study-bullet-list">
                {workshop.prerequisites.map((item, idx) => (
                  <li key={`${workshop.slug}-pre-${idx}`}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {workshop.learningOutcomes.length > 0 ? (
            <div>
              <h3 className="case-study-subcolumn-title">Learning Outcomes</h3>
              <ul className="case-study-bullet-list">
                {workshop.learningOutcomes.map((item, idx) => (
                  <li key={`${workshop.slug}-out-${idx}`}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ),
    });
  }

  if (hasRichGuide) {
    sections.push({
      id: 'workshop-guide',
      label: 'LAB GUIDE & WIRING',
      title: 'Build Guide & Technical Reference',
      content: (
        <ProjectRichText
          doc={workshop.descriptionDoc}
          markdown={workshop.descriptionMarkdown}
        />
      ),
    });
  }

  if (workshop.codeSnippets.length > 0) {
    sections.push({
      id: 'code-snippets',
      label: 'FIRMWARE & CODE',
      title: 'Code Snippets & Sketches',
      content: (
        <div className="workshop-snippets-stack">
          {workshop.codeSnippets.map((snippet) => (
            <CodeBlock
              key={snippet.id}
              code={snippet.code}
              language={snippet.language}
              filename={snippet.filename}
              title={snippet.title}
              description={snippet.description}
              allowDownload
              showLineNumbers
            />
          ))}
        </div>
      ),
    });
  }

  if (workshop.resources.length > 0) {
    sections.push({
      id: 'resources',
      label: 'DOWNLOADABLE FILES',
      title: 'Resources & Schematics',
      content: (
        <div className="workshop-resources-list">
          {workshop.resources.map((resource) => {
            const downloadFilename = resource.filename || undefined;
            return (
              <div key={resource.id} className="workshop-resource-card">
                <div className="workshop-resource-copy">
                  <div className="workshop-resource-badges">
                    <span className="workshop-resource-type">
                      {formatResourceTypeLabel(resource.resourceType)}
                    </span>
                    {resource.filename ? (
                      <span className="workshop-resource-filename">
                        {resource.filename}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="workshop-resource-title">{resource.title}</h3>
                  {resource.description ? (
                    <p className="workshop-resource-desc">
                      {resource.description}
                    </p>
                  ) : null}
                </div>

                <div className="workshop-resource-actions">
                  {resource.isDownloadable ? (
                    <a
                      href={resource.url}
                      download={downloadFilename || true}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-btn project-btn--secondary"
                    >
                      <span>Download</span>
                      <span aria-hidden="true">↓</span>
                    </a>
                  ) : (
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-btn project-btn--secondary"
                    >
                      <span>Open Resource</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ),
    });
  }

  if (workshop.relatedProjects.length > 0) {
    sections.push({
      id: 'related-projects',
      label: 'APPLIED BUILDS',
      title: 'Related Projects',
      content: (
        <div className="workshop-related-grid">
          {workshop.relatedProjects.map((proj) => (
            <Link
              key={proj.id}
              href={proj.detailsUrl}
              className="workshop-related-card"
            >
              <div className="workshop-related-top">
                <span className="workshop-related-num">{proj.number}</span>
                <span className="workshop-related-world">
                  {proj.world === 'hardware' ? 'Hardware Lab' : 'Software Studio'}
                </span>
              </div>
              <h3 className="workshop-related-title">{proj.title}</h3>
              {proj.summary ? (
                <p className="workshop-related-summary">{proj.summary}</p>
              ) : null}
              <span className="workshop-related-cta">
                <span>View Case Study</span>
                <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      ),
    });
  }

  return (
    <PageShell>
      <article className="case-study-page">
        <PageContainer>
          <header className="case-study-hero">
            <nav aria-label="Breadcrumb" className="case-study-breadcrumb">
              <Link href="/" className="case-study-crumb-link">
                Home
              </Link>
              <span aria-hidden="true" className="case-study-crumb-sep">
                /
              </span>
              <Link href="/workshops" className="case-study-crumb-link">
                Workshops
              </Link>
              <span aria-hidden="true" className="case-study-crumb-sep">
                /
              </span>
              <span className="case-study-crumb-current">{workshop.title}</span>
            </nav>

            <div className="case-study-hero-eyebrow">
              <span>{'// WORKSHOP HUB'}</span>
              {workshop.category ? (
                <>
                  <span aria-hidden="true">/</span>
                  <span>{workshop.category}</span>
                </>
              ) : null}
            </div>

            <h1 className="case-study-title">{workshop.title}</h1>

            {workshop.subtitle ? (
              <p className="case-study-subtitle">{workshop.subtitle}</p>
            ) : null}

            {workshop.summary ? (
              <p className="case-study-lead">{workshop.summary}</p>
            ) : null}

            {workshop.tags.length > 0 ? (
              <div className="case-study-tags" aria-label="Workshop topics">
                {workshop.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            ) : null}

            {(workshop.repoUrl || workshop.slidesUrl || workshop.recordingUrl) ? (
              <div className="case-study-hero-actions">
                <div className="project-actions-row">
                  {workshop.repoUrl ? (
                    <a
                      href={workshop.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-btn project-btn--primary"
                    >
                      <span>Starter Repository</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}

                  {workshop.slidesUrl ? (
                    <a
                      href={workshop.slidesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`project-btn ${
                        !workshop.repoUrl
                          ? 'project-btn--primary'
                          : 'project-btn--secondary'
                      }`}
                    >
                      <span>Session Slides</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}

                  {workshop.recordingUrl ? (
                    <a
                      href={workshop.recordingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-btn project-btn--secondary"
                    >
                      <span>Watch Recording</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}

            <ProjectMetadataGrid specs={metadataSpecs} />
          </header>

          {workshop.coverImage ? (
            <WorkshopCoverMedia
              coverImage={workshop.coverImage}
              title={workshop.title}
            />
          ) : null}

          <div className="case-study-sections">
            {sections.map((sec, idx) => (
              <CaseStudySection
                key={sec.id}
                id={sec.id}
                eyebrow={`${String(idx + 1).padStart(2, '0')} / ${sec.label}`}
                title={sec.title}
              >
                {sec.content}
              </CaseStudySection>
            ))}
          </div>

          <footer className="case-study-footer">
            <div className="case-study-footer-nav">
              <Link href="/workshops" className="case-study-back-pill">
                <span aria-hidden="true">←</span>
                <span>All Workshops</span>
              </Link>
              <div className="flex flex-wrap items-center gap-6">
                <Link href="/hardware" className="case-study-cross-link">
                  <span>Hardware Lab</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link href="/software" className="case-study-cross-link">
                  <span>Software Studio</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </footer>
        </PageContainer>
      </article>
    </PageShell>
  );
}
