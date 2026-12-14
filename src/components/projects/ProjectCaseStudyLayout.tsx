import type { ReactNode } from 'react';
import Link from 'next/link';
import type { ProjectItem } from '@/types/project';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { ProjectDetailHero } from '@/components/projects/ProjectDetailHero';
import { AdaptiveProjectMedia } from '@/components/projects/AdaptiveProjectMedia';
import { CaseStudySection } from '@/components/projects/CaseStudySection';
import { ProjectRichText } from '@/components/projects/ProjectRichText';
import { HardwareComponentTable } from '@/components/hardware/HardwareComponentTable';
import { TechnologyStackBreakdown } from '@/components/software/TechnologyStackBreakdown';
import { ProjectGallery } from '@/components/projects/ProjectGallery';
import { ProjectActionLinks } from '@/components/projects/ProjectActionLinks';

interface ProjectCaseStudyLayoutProps {
  project: ProjectItem;
  enableAnimations?: boolean;
}

interface DynamicSectionSpec {
  id: string;
  label: string;
  title: string;
  content: ReactNode;
}

export function ProjectCaseStudyLayout({
  project,
  enableAnimations = true,
}: ProjectCaseStudyLayoutProps) {
  const isHardware = project.world === 'hardware';
  const labHref = isHardware ? '/hardware' : '/software';
  const labLabel = isHardware ? 'Hardware Lab' : 'Software Studio';
  const otherLabHref = isHardware ? '/software' : '/hardware';
  const otherLabLabel = isHardware ? 'Software Studio' : 'Hardware Lab';

  const cs = project.caseStudy;
  const isPortraitCover = project.coverImage?.orientation === 'portrait';

  const hasSeparateOverview = Boolean(
    cs.overviewDoc ||
      cs.overviewMarkdown ||
      (cs.overview && cs.overview.trim() !== project.description.trim())
  );

  const overviewBody = (
    <ProjectRichText
      doc={cs.overviewDoc}
      markdown={cs.overviewMarkdown}
      text={
        cs.overview ??
        (isPortraitCover && project.description ? project.description : undefined)
      }
    />
  );

  // Pair portrait prototype images cleanly with editorial context in a 2-column split.
  const portraitAside = isPortraitCover ? (
    <div className="case-study-portrait-prose">
      {(hasSeparateOverview || project.description) ? (
        <div>
          <span className="case-study-portrait-label">Project Overview</span>
          <h2 className="case-study-portrait-heading">Context &amp; Scope</h2>
          <div className="mt-3">{overviewBody}</div>
        </div>
      ) : null}

      {cs.workingPrinciple ? (
        <div className="case-study-portrait-subblock">
          <span className="case-study-portrait-label">Working Principle</span>
          <div className="mt-2">
            <ProjectRichText markdown={cs.workingPrinciple} />
          </div>
        </div>
      ) : null}
    </div>
  ) : undefined;

  const showSummaryInHero = !(isPortraitCover && !hasSeparateOverview);
  const showOverviewSection = !isPortraitCover && hasSeparateOverview;
  const showWorkingPrincipleSection =
    Boolean(cs.workingPrinciple) && !isPortraitCover;

  const sections: DynamicSectionSpec[] = [];

  if (showOverviewSection) {
    sections.push({
      id: 'overview',
      label: 'OVERVIEW',
      title: isHardware ? 'Engineering Overview' : 'Product Overview',
      content: overviewBody,
    });
  }

  if (cs.problemStatement) {
    sections.push({
      id: 'problem',
      label: 'PROBLEM STATEMENT',
      title: 'The Challenge',
      content: <ProjectRichText markdown={cs.problemStatement} />,
    });
  }

  if (cs.solution) {
    sections.push({
      id: 'solution',
      label: 'SOLUTION',
      title: 'Proposed Approach',
      content: <ProjectRichText markdown={cs.solution} />,
    });
  }

  if (showWorkingPrincipleSection && cs.workingPrinciple) {
    sections.push({
      id: 'working-principle',
      label: 'WORKING PRINCIPLE',
      title: 'Signal & Operating Flow',
      content: <ProjectRichText markdown={cs.workingPrinciple} />,
    });
  }

  if (cs.features && cs.features.length > 0) {
    sections.push({
      id: 'features',
      label: 'CAPABILITIES',
      title: 'Features & Functionality',
      content: (
        <ul className="case-study-feature-list">
          {cs.features.map((feature, idx) => (
            <li key={`${project.slug}-feat-${idx}`} className="case-study-feature-item">
              <span className="case-study-feature-index" aria-hidden="true">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="case-study-feature-text">{feature}</span>
            </li>
          ))}
        </ul>
      ),
    });
  }

  if (cs.architectureSummary) {
    sections.push({
      id: 'architecture',
      label: 'ARCHITECTURE',
      title: 'System Architecture',
      content: <ProjectRichText markdown={cs.architectureSummary} />,
    });
  }

  if (cs.firmwareOverview) {
    sections.push({
      id: 'firmware',
      label: 'FIRMWARE ARCHITECTURE',
      title: 'Firmware Overview',
      content: <ProjectRichText markdown={cs.firmwareOverview} />,
    });
  }

  if (cs.technicalImplementation) {
    sections.push({
      id: 'technical-implementation',
      label: 'IMPLEMENTATION',
      title: 'Technical Specifications',
      content: <ProjectRichText markdown={cs.technicalImplementation} />,
    });
  }

  if (cs.powerAndElectrical) {
    sections.push({
      id: 'power-electrical',
      label: 'POWER & ELECTRICAL',
      title: 'Electrical Profile',
      content: <ProjectRichText markdown={cs.powerAndElectrical} />,
    });
  }

  const hasBom =
    (project.components && project.components.length > 0) ||
    (cs.hardwareComponents && cs.hardwareComponents.length > 0);
  if (hasBom) {
    sections.push({
      id: 'components',
      label: 'BILL OF MATERIALS',
      title: 'Hardware Components',
      content: (
        <HardwareComponentTable
          components={project.components}
          fallbackList={cs.hardwareComponents}
        />
      ),
    });
  }

  const hasSoftwareStack = Boolean(
    (cs.techStackGroups && cs.techStackGroups.length > 0) ||
      project.softwareSpecs?.techStackDetails ||
      (cs.softwareStack && cs.softwareStack.length > 0)
  );
  if (hasSoftwareStack) {
    sections.push({
      id: 'tech-stack',
      label: 'TECHNOLOGY STACK',
      title: 'Stack Breakdown',
      content: (
        <TechnologyStackBreakdown
          groups={cs.techStackGroups}
          rawDetails={project.softwareSpecs?.techStackDetails}
          fallbackStack={cs.softwareStack}
        />
      ),
    });
  }

  if (cs.demoInstructions) {
    sections.push({
      id: 'demo-guide',
      label: 'WALKTHROUGH',
      title: 'Demo & Verification Flow',
      content: <ProjectRichText markdown={cs.demoInstructions} />,
    });
  }

  if (cs.testingAndResults) {
    sections.push({
      id: 'testing-results',
      label: 'VERIFICATION',
      title: 'Testing & Results',
      content: <ProjectRichText markdown={cs.testingAndResults} />,
    });
  }

  if (project.media && project.media.length > 0) {
    sections.push({
      id: 'gallery',
      label: 'VISUAL ARTIFACTS',
      title: isHardware ? 'Prototype & Diagram Gallery' : 'Product Gallery',
      content: <ProjectGallery items={project.media} world={project.world} />,
    });
  }

  const hasChallenges = cs.challenges && cs.challenges.length > 0;
  const hasFuture = cs.futureImprovements && cs.futureImprovements.length > 0;
  if (hasChallenges || hasFuture) {
    sections.push({
      id: 'retrospective',
      label: 'ITERATION',
      title: 'Challenges & Future Work',
      content: (
        <div className="case-study-two-col">
          {hasChallenges && cs.challenges ? (
            <div>
              <h3 className="case-study-subcolumn-title">Key Challenges</h3>
              <ul className="case-study-bullet-list">
                {cs.challenges.map((item, idx) => (
                  <li key={`${project.slug}-ch-${idx}`}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {hasFuture && cs.futureImprovements ? (
            <div>
              <h3 className="case-study-subcolumn-title">
                Planned Improvements
              </h3>
              <ul className="case-study-bullet-list">
                {cs.futureImprovements.map((item, idx) => (
                  <li key={`${project.slug}-imp-${idx}`}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ),
    });
  }

  return (
    <PageShell>
      <article className="case-study-page">
        <PageContainer>
          <ProjectDetailHero
            project={project}
            showSummaryInHero={showSummaryInHero}
          />

          <AdaptiveProjectMedia
            project={project}
            portraitAside={portraitAside}
          />

          <div className="case-study-sections">
            {sections.map((sec, idx) => (
              <CaseStudySection
                key={sec.id}
                id={sec.id}
                eyebrow={`${String(idx + 1).padStart(2, '0')} / ${sec.label}`}
                title={sec.title}
                enableAnimations={enableAnimations}
              >
                {sec.content}
              </CaseStudySection>
            ))}
          </div>

          <footer className="case-study-footer">
            <div className="case-study-footer-links">
              <span className="case-study-footer-label">
                Project Resources
              </span>
              <ProjectActionLinks
                githubUrl={project.githubUrl}
                firmwareRepoUrl={project.hardwareSpecs?.firmwareRepoUrl}
                liveUrl={project.liveUrl}
                docsUrl={project.docsUrl}
              />
            </div>

            <div className="case-study-footer-nav">
              <Link href={labHref} className="case-study-back-pill">
                <span aria-hidden="true">←</span>
                <span>All {labLabel} Projects</span>
              </Link>
              <Link href={otherLabHref} className="case-study-cross-link">
                <span>Explore {otherLabLabel}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </footer>
        </PageContainer>
      </article>
    </PageShell>
  );
}
