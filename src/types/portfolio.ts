import type { SkillGroup, TrajectoryItem } from '@/lib/site';

export interface ProfileStat {
  value: string;
  label: string;
}

export interface ProfileData {
  slug: string;
  name: string;
  role: string;
  tagline: string;
  availability: string;
  email: string;
  aboutHeading: string;
  bioParagraphs: string[];
  stats: ProfileStat[];
  portraitUrl?: string;
  cvUrl?: string;
  socials: {
    github?: string;
    linkedin?: string;
    x?: string;
  };
  seoTitle?: string;
  seoDescription?: string;
}

export interface NowUpdateItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  updatedAt?: string;
  linkUrl?: string;
}

export interface PlaygroundItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  demoUrl?: string;
  sourceUrl?: string;
}

export interface SectionVisibility {
  hero: boolean;
  about: boolean;
  skills: boolean;
  trajectory: boolean;
  projects: boolean;
  workshops?: boolean;
  journal: boolean;
  now: boolean;
  contact: boolean;
}

export interface AnimationPreferences {
  enableAnimations: boolean;
  reducedMotion: boolean;
  enableHeroGlow: boolean;
  enableParallax: boolean;
}

export interface SiteSettingsData {
  key: string;
  sectionVisibility: SectionVisibility;
  animationPreferences: AnimationPreferences;
}

export interface HomePageBundle {
  profile: ProfileData;
  skills: SkillGroup[];
  trajectory: TrajectoryItem[];
  settings: SiteSettingsData;
}
