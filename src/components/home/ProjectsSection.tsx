import { PageContainer } from '@/components/layout/PageContainer';
import { ProjectShowcase } from '@/components/projects/ProjectShowcase';
import type { ProjectItem } from '@/types/project';

interface ProjectsSectionProps {
  projects?: ProjectItem[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section id="projects">
      <PageContainer>
        <ProjectShowcase projects={projects} />
      </PageContainer>
    </section>
  );
}
