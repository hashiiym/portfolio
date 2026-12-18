import type { TiptapNode } from '@/types/journal';
import type { ProjectMediaItem, ProjectWorld } from '@/types/project';

export interface WorkshopSnippetItem {
  id: string;
  title: string;
  description?: string;
  language: string;
  filename?: string;
  code: string;
  displayOrder: number;
}

export interface WorkshopResourceItem {
  id: string;
  title: string;
  description?: string;
  resourceType: string;
  url: string;
  isDownloadable: boolean;
  filename?: string;
  mimeType?: string;
  displayOrder: number;
}

export interface WorkshopRelatedProjectItem {
  id: string;
  slug: string;
  number: string;
  world: ProjectWorld;
  title: string;
  summary: string;
  detailsUrl: string;
  coverImage?: ProjectMediaItem;
  displayOrder: number;
}

export interface WorkshopItem {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  summary: string;
  descriptionDoc?: TiptapNode | null;
  descriptionMarkdown?: string | null;
  category?: string;
  eventDate?: string;
  location?: string;
  durationLabel?: string;
  audienceLevel?: string;
  prerequisites: string[];
  learningOutcomes: string[];
  tags: string[];
  repoUrl?: string;
  slidesUrl?: string;
  recordingUrl?: string;
  coverImage?: ProjectMediaItem;
  featured: boolean;
  displayOrder: number;
  publishedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
  codeSnippets: WorkshopSnippetItem[];
  resources: WorkshopResourceItem[];
  relatedProjects: WorkshopRelatedProjectItem[];
}
