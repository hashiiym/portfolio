import type { TiptapNode } from '@/types/journal';

import type { ProjectCoverPresentation } from '@/lib/cover-presentation';

export type ProjectWorld = 'hardware' | 'software';

export type MediaOrientation = 'portrait' | 'landscape' | 'square';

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
  mediaRole?: string;
  width?: number;
  height?: number;
  orientation?: MediaOrientation;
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

export interface TechStackGroup {
  category: string;
  items: string[];
}

export interface HardwareSpecsData {
  mcuOrPlatform?: string;
  sensorPlatform?: string;
  firmwareLanguage?: string;
  communicationProtocol?: string;
  connectivity?: string;
  powerProfile?: string;
  specifications?: string;
  workingPrinciple?: string;
  firmwareSummary?: string;
  firmwareRepoUrl?: string;
  architectureNotes?: string;
  testingResults?: string;
}

export interface SoftwareSpecsData {
  framework?: string;
  database?: string;
  language?: string;
  aiProvider?: string;
  deploymentTarget?: string;
  features?: string[];
  architectureNotes?: string;
  techStackDetails?: string;
  demoInstructions?: string;
}

export interface CaseStudySections {
  overview?: string;
  overviewDoc?: TiptapNode | null;
  overviewMarkdown?: string | null;
  problemStatement?: string;
  solution?: string;
  architectureSummary?: string;
  technicalImplementation?: string;
  firmwareOverview?: string;
  powerAndElectrical?: string;
  testingAndResults?: string;
  hardwareComponents?: string[];
  softwareStack?: string[];
  techStackGroups?: TechStackGroup[];
  features?: string[];
  demoInstructions?: string;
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
  isManaged?: boolean;
  title: string;
  subtitle?: string;
  description: string;
  tech: string[];
  githubUrl?: string;
  liveUrl?: string;
  docsUrl?: string;
  detailsUrl: string;
  visualKind?: ProjectVisualKind;
  schematicCode: string;
  previewRoute: string;
  specs: ProjectSpec[];
  hardwareSpecs?: HardwareSpecsData;
  softwareSpecs?: SoftwareSpecsData;
  caseStudy: CaseStudySections;
  coverImage?: ProjectMediaItem;
  coverPresentation?: ProjectCoverPresentation;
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
