export type ProjectWorld = 'hardware' | 'software';

export interface ProjectSpec {
  label: string;
  value: string;
}

export type ProjectVisualKind =
  | 'rfid-schematic'
  | 'edge-ai-schematic'
  | 'sparkhub-ui'
  | 'printora-ui';

export interface ProjectMediaItem {
  id: string;
  url: string;
  alt: string;
  caption?: string;
  mediaType?: string;
  displayOrder: number;
}

export interface ProjectComponentItem {
  id: string;
  name: string;
  partNumber?: string;
  category?: string;
  quantity?: string;
  specification?: string;
  notes?: string;
  displayOrder: number;
}

export interface CaseStudySections {
  overview: string;
  problemStatement?: string;
  solution?: string;
  architectureSummary?: string;
  hardwareComponents?: string[];
  softwareStack?: string[];
  workingPrinciple?: string;
  challenges?: string[];
  futureImprovements?: string[];
}

export interface ProjectItem {
  id: string;
  slug: string;
  number: string;
  world: ProjectWorld;
  featured: boolean;
  title: string;
  description: string;
  tech: string[];
  githubUrl?: string;
  liveUrl?: string;
  docsUrl?: string;
  detailsUrl: string;
  visualKind: ProjectVisualKind;
  schematicCode: string;
  previewRoute: string;
  specs: ProjectSpec[];
  caseStudy: CaseStudySections;
  coverImage?: ProjectMediaItem;
  media?: ProjectMediaItem[];
  components?: ProjectComponentItem[];
}

export interface WorldConfig {
  id: ProjectWorld;
  toggleLabel: string;
  label: string;
  heading: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  indexSummary: string;
  footerNote: string;
}
