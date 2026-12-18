import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { unstable_cache } from 'next/cache';
import {
  DEFAULT_PROFILE,
  DEFAULT_SITE_SETTINGS,
  SKILL_GROUPS,
  TRAJECTORY_ITEMS,
  type SkillGroup,
  type TrajectoryItem,
} from '@/lib/site';
import { PORTFOLIO_PROJECTS } from '@/lib/projects';
import { getAllJournalPosts } from '@/lib/journal';
import { sanitizePublicUrl } from '@/lib/sanitize-url';
import type {
  JournalHeading,
  JournalPostDetail,
  JournalPostSummary,
  TiptapNode,
} from '@/types/journal';
import type {
  NowUpdateItem,
  PlaygroundItem,
  ProfileData,
  ProfileStat,
  SiteSettingsData,
} from '@/types/portfolio';
import type {
  HardwareSpecsData,
  MediaOrientation,
  ProjectComponentItem,
  ProjectItem,
  ProjectMediaItem,
  ProjectSpec,
  ProjectVisualKind,
  ProjectWorld,
  SoftwareSpecsData,
  TechStackGroup,
} from '@/types/project';
import type {
  WorkshopItem,
  WorkshopRelatedProjectItem,
  WorkshopResourceItem,
  WorkshopSnippetItem,
} from '@/types/workshop';

type UnknownRow = Record<string, unknown>;

const DEFAULT_REVALIDATE_SECONDS = 60;

function getPublicSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

function createPublicSupabaseClient(): SupabaseClient | null {
  const config = getPublicSupabaseConfig();
  if (!config) return null;

  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

function isRowPubliclyVisible(row: UnknownRow): boolean {
  if (typeof row.status === 'string' && row.status !== 'published') {
    return false;
  }
  if (typeof row.visibility === 'string' && row.visibility !== 'public') {
    return false;
  }
  return true;
}

function asString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function asRecord(value: unknown): UnknownRow | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as UnknownRow)
    : null;
}

function estimateReadingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function extractTextFromTiptap(node: TiptapNode | null | undefined): string {
  if (!node) return '';
  const parts: string[] = [];
  if (typeof node.text === 'string') parts.push(node.text);
  if (Array.isArray(node.content)) {
    for (const child of node.content) {
      parts.push(extractTextFromTiptap(child));
    }
  }
  return parts.join(' ');
}

function extractHeadingsFromTiptap(
  node: TiptapNode | null | undefined
): JournalHeading[] {
  if (!node || !Array.isArray(node.content)) return [];
  const headings: JournalHeading[] = [];

  for (const child of node.content) {
    if (child.type === 'heading') {
      const levelRaw = asNumber(child.attrs?.level, 2);
      const level = levelRaw === 3 ? 3 : 2;
      const text = extractTextFromTiptap(child).trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
      if (text && id) {
        headings.push({ id, text, level });
      }
    }
  }

  return headings;
}

function extractHeadingsFromMarkdown(markdown: string): JournalHeading[] {
  const headings: JournalHeading[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].trim();
    const id = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    if (id) headings.push({ id, text, level });
  }
  return headings;
}

function publicMediaUrl(value: unknown): string | undefined {
  const media = asRecord(value);
  if (!media || media.visibility !== 'public' || media.bucket !== 'portfolio-public') return undefined;
  return sanitizePublicUrl(asString(media.public_url));
}

function mapProfileRow(row: UnknownRow | null): ProfileData {
  if (!row || !isRowPubliclyVisible(row)) return DEFAULT_PROFILE;

  const bioFromArray = asStringArray(row.bio_paragraphs ?? row.bio);
  const singleBio = asString(row.bio);
  const bioParagraphs =
    bioFromArray.length > 0
      ? bioFromArray
      : singleBio
        ? singleBio.split(/\n\s*\n/).filter(Boolean)
        : DEFAULT_PROFILE.bioParagraphs;

  const rawStats = Array.isArray(row.stats) ? row.stats : [];
  const mappedStats: ProfileStat[] = rawStats
    .map((entry) => {
      const rec = asRecord(entry);
      if (!rec) return null;
      const value = asString(rec.value ?? rec.number);
      const label = asString(rec.label ?? rec.text);
      return value && label ? { value, label } : null;
    })
    .filter((entry): entry is ProfileStat => entry !== null);

  const socials = Array.isArray(row.social_links) ? row.social_links.map(asRecord) : null;
  const social = (labels: string[], legacy: unknown, fallback?: string) =>
    socials ? sanitizePublicUrl(asString(socials.find(link => labels.includes(asString(link?.label)?.toLowerCase() ?? ''))?.url))
      : sanitizePublicUrl(asString(legacy)) ?? fallback;

  return {
    slug: asString(row.slug) ?? DEFAULT_PROFILE.slug,
    name: asString(row.display_name ?? row.name ?? row.full_name) ?? DEFAULT_PROFILE.name,
    role: asString(row.role ?? row.headline) ?? DEFAULT_PROFILE.role,
    tagline: asString(row.hero_tagline ?? row.tagline) ?? DEFAULT_PROFILE.tagline,
    availability:
      row.is_available === false ? 'Unavailable for work' : asString(row.availability_label ?? row.availability ?? row.availability_text) ??
      DEFAULT_PROFILE.availability,
    email: asString(row.email) ?? DEFAULT_PROFILE.email,
    aboutHeading:
      asString(row.about_heading) ?? DEFAULT_PROFILE.aboutHeading,
    bioParagraphs,
    stats: mappedStats.length > 0 ? mappedStats : DEFAULT_PROFILE.stats,
    portraitUrl:
      publicMediaUrl(row.portrait_media) ??
      sanitizePublicUrl(asString(row.portrait_url)) ??
      DEFAULT_PROFILE.portraitUrl,
    cvUrl: publicMediaUrl(row.cv_media) ?? sanitizePublicUrl(asString(row.cv_url)),
    socials: {
      github: social(['github'], row.github_url, DEFAULT_PROFILE.socials.github),
      linkedin: social(['linkedin'], row.linkedin_url, DEFAULT_PROFILE.socials.linkedin),
      x: social(['x', 'twitter', 'twitter/x', 'x / twitter'], row.x_url ?? row.twitter_url, DEFAULT_PROFILE.socials.x),
    },
    seoTitle: asString(row.seo_title) ?? DEFAULT_PROFILE.seoTitle,
    seoDescription:
      asString(row.seo_description) ?? DEFAULT_PROFILE.seoDescription,
  };
}

function mapSiteSettingsRow(row: UnknownRow | null): SiteSettingsData {
  if (!row) return DEFAULT_SITE_SETTINGS;

  const vis = asRecord(row.section_visibility);
  const anim = asRecord(row.animation_preferences);

  return {
    key: asString(row.key) ?? 'default',
    sectionVisibility: {
      hero: asBoolean(vis?.hero, DEFAULT_SITE_SETTINGS.sectionVisibility.hero),
      about: asBoolean(
        vis?.about,
        DEFAULT_SITE_SETTINGS.sectionVisibility.about
      ),
      skills: asBoolean(
        vis?.skills,
        DEFAULT_SITE_SETTINGS.sectionVisibility.skills
      ),
      trajectory: asBoolean(
        vis?.trajectory,
        DEFAULT_SITE_SETTINGS.sectionVisibility.trajectory
      ),
      projects: asBoolean(
        vis?.projects,
        DEFAULT_SITE_SETTINGS.sectionVisibility.projects
      ),
      workshops: asBoolean(vis?.workshops, true),
      journal: asBoolean(
        vis?.journal,
        DEFAULT_SITE_SETTINGS.sectionVisibility.journal
      ),
      now: asBoolean(vis?.now, DEFAULT_SITE_SETTINGS.sectionVisibility.now),
      contact: asBoolean(
        vis?.contact,
        DEFAULT_SITE_SETTINGS.sectionVisibility.contact
      ),
    },
    animationPreferences: {
      enableAnimations: asBoolean(
        anim?.enable_animations ?? anim?.enableAnimations,
        DEFAULT_SITE_SETTINGS.animationPreferences.enableAnimations
      ),
      reducedMotion: asBoolean(
        anim?.reduced_motion ?? anim?.reducedMotion,
        DEFAULT_SITE_SETTINGS.animationPreferences.reducedMotion
      ),
      enableHeroGlow: asBoolean(
        anim?.enable_hero_glow ?? anim?.enableHeroGlow,
        DEFAULT_SITE_SETTINGS.animationPreferences.enableHeroGlow
      ),
      enableParallax: asBoolean(
        anim?.enable_parallax ?? anim?.enableParallax,
        DEFAULT_SITE_SETTINGS.animationPreferences.enableParallax
      ),
    },
  };
}

function resolveVisualKind(
  slug: string,
  rawVisual: string | undefined
): ProjectVisualKind | undefined {
  if (
    rawVisual === 'rfid-schematic' ||
    rawVisual === 'edge-ai-schematic' ||
    rawVisual === 'sparkhub-ui' ||
    rawVisual === 'printora-ui'
  ) {
    return rawVisual;
  }
  if (slug === 'rfid-attendance-system') return 'rfid-schematic';
  if (slug === 'imagine-cup-mvp') return 'edge-ai-schematic';
  if (slug === 'sparkhub') return 'sparkhub-ui';
  if (slug === 'printora') return 'printora-ui';
  return undefined;
}

function resolveMediaOrientation(
  width?: number,
  height?: number
): MediaOrientation | undefined {
  if (!width || !height || width <= 0 || height <= 0) return undefined;
  if (height > width * 1.08) return 'portrait';
  if (width > height * 1.15) return 'landscape';
  return 'square';
}

function isConciseSpecValue(value: string | undefined, maxLength = 80): value is string {
  if (!value) return false;
  if (/[\r\n]/.test(value)) return false;
  return value.length <= maxLength;
}

function splitRespectingParentheses(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '(') depth++;
    else if (ch === ')' && depth > 0) depth--;
    else if (ch === ',' && depth === 0) {
      const piece = input.slice(start, i).trim();
      if (piece) parts.push(piece);
      start = i + 1;
    }
  }
  const tail = input.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

function parseTechStackGroups(details: string | undefined): TechStackGroup[] {
  if (!details) return [];
  const groups: TechStackGroup[] = [];
  const lines = details
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines) {
    const cleanLine = line.replace(/^[-*•]\s*/, '');
    const match = /^([A-Za-z0-9 &/+._-]{2,40}):\s+(.+)$/.exec(cleanLine);
    if (!match) {
      // If a non-empty line is prose rather than Category: items, avoid partial misparsing
      return [];
    }
    const category = match[1].trim();
    const items = splitRespectingParentheses(match[2]);
    if (category && items.length > 0) {
      groups.push({ category, items });
    }
  }

  return groups;
}

// Only explicitly public image assets may be rendered on the public site.
function mapPublicProjectImage(
  value: unknown,
  title: string,
  order = 0,
  mediaRole?: string
): ProjectMediaItem | undefined {
  const asset = asRecord(value);
  if (!asset || asset.visibility !== 'public' || asset.bucket !== 'portfolio-public') return undefined;
  const mime = asString(asset.mime_type);
  if (!mime?.startsWith('image/')) return undefined;
  const url = sanitizePublicUrl(asString(asset.public_url));
  const id = asString(asset.id);
  if (!id || !url || !/^https?:\/\//i.test(url)) return undefined;
  const rawWidth = asNumber(asset.width, 0);
  const rawHeight = asNumber(asset.height, 0);
  const width = rawWidth > 0 ? rawWidth : undefined;
  const height = rawHeight > 0 ? rawHeight : undefined;
  return {
    id,
    url,
    alt: asString(asset.alt_text) ?? `${title} project image`,
    caption: asString(asset.caption),
    mediaType: asString(asset.asset_kind),
    mediaRole,
    width,
    height,
    orientation: resolveMediaOrientation(width, height),
    displayOrder: order,
  };
}

const PROJECT_SELECT = '*, cover_media:media_assets!projects_cover_media_id_fkey(id,public_url,alt_text,caption,asset_kind,mime_type,width,height,visibility,bucket), project_media(*, media_assets!project_media_media_id_fkey(id,public_url,alt_text,caption,asset_kind,mime_type,width,height,visibility,bucket)), project_components(*)';

function mapProjectRow(row: UnknownRow, index: number): ProjectItem | null {
  if (!isRowPubliclyVisible(row)) return null;

  const slug = asString(row.slug);
  const title = asString(row.title);
  if (!slug || !title) return null;

  const rawWorld = asString(row.world ?? row.category ?? row.domain)?.toLowerCase();
  const world: ProjectWorld = rawWorld === 'software' ? 'software' : 'hardware';

  const isManaged =
    Object.prototype.hasOwnProperty.call(row, 'domain') ||
    Object.prototype.hasOwnProperty.call(row, 'tech_tags') ||
    Object.prototype.hasOwnProperty.call(row, 'hardware_specs') ||
    Object.prototype.hasOwnProperty.call(row, 'software_specs');

  const fallbackMatch = isManaged
    ? undefined
    : PORTFOLIO_PROJECTS.find((p) => p.slug === slug);

  const rawSpecs = Array.isArray(row.specs) ? row.specs : [];
  const specs: ProjectSpec[] = rawSpecs
    .map((entry) => {
      const rec = asRecord(entry);
      if (!rec) return null;
      const label = asString(rec.label);
      const value = asString(rec.value);
      return label && isConciseSpecValue(value, 80) ? { label, value } : null;
    })
    .filter((entry): entry is ProjectSpec => entry !== null);

  const rawMedia = Array.isArray(row.project_media) ? row.project_media : [];
  const rawCoverRec = asRecord(row.cover_media);
  const rawCoverId = asString(rawCoverRec?.id);
  const matchingCoverLink = rawCoverId
    ? rawMedia
        .map(asRecord)
        .find((rec) => asString(asRecord(rec?.media_assets)?.id ?? rec?.media_id) === rawCoverId)
    : null;

  const coverImage = mapPublicProjectImage(
    row.cover_media,
    title,
    0,
    asString(matchingCoverLink?.media_role)
  );

  const media: ProjectMediaItem[] = rawMedia
    .map((entry, idx): ProjectMediaItem | null => {
      const rec = asRecord(entry);
      if (!rec) return null;
      const image = mapPublicProjectImage(
        rec.media_assets,
        title,
        asNumber(rec.display_order, idx),
        asString(rec.media_role)
      );
      if (!image || image.id === coverImage?.id) return null;
      return {
        ...image,
        id: asString(rec.id) ?? image.id,
        caption: asString(rec.caption) ?? image.caption,
      };
    })
    .filter((entry): entry is ProjectMediaItem => entry !== null)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const rawComponents = Array.isArray(row.project_components)
    ? row.project_components
    : [];
  const components: ProjectComponentItem[] = rawComponents
    .map((entry, idx): ProjectComponentItem | null => {
      const rec = asRecord(entry);
      if (!rec) return null;
      const name = asString(rec.name ?? rec.component_name);
      if (!name) return null;
      return {
        id: asString(rec.id) ?? `${slug}-comp-${idx}`,
        name,
        partNumber: asString(rec.part_number),
        category: asString(rec.category),
        quantity: asString(rec.quantity !== undefined && rec.quantity !== null ? String(rec.quantity) : undefined),
        specification: asString(rec.specification ?? rec.spec),
        notes: asString(rec.notes),
        displayOrder: asNumber(rec.display_order, idx),
      };
    })
    .filter((entry): entry is ProjectComponentItem => entry !== null)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const rawCaseStudy = asRecord(row.case_study);
  const rawHardware = asRecord(row.hardware_specs);
  const rawSoftware = asRecord(row.software_specs);

  const hardwareSpecs: HardwareSpecsData | undefined = rawHardware
    ? {
        mcuOrPlatform: asString(rawHardware.mcu_or_platform),
        sensorPlatform: asString(rawHardware.sensor_platform ?? rawHardware.sensors),
        firmwareLanguage: asString(rawHardware.firmware_language),
        communicationProtocol: asString(rawHardware.communication_protocol ?? rawHardware.protocol),
        connectivity: asString(rawHardware.connectivity),
        powerProfile: asString(rawHardware.power_profile),
        specifications: asString(rawHardware.specifications),
        workingPrinciple: asString(rawHardware.working_principle),
        firmwareSummary: asString(rawHardware.firmware_summary),
        firmwareRepoUrl: sanitizePublicUrl(asString(rawHardware.firmware_repo_url)),
        architectureNotes: asString(rawHardware.architecture_notes),
        testingResults: asString(rawHardware.testing_results),
      }
    : undefined;

  const softwareSpecs: SoftwareSpecsData | undefined = rawSoftware
    ? {
        framework: asString(rawSoftware.framework),
        database: asString(rawSoftware.database),
        language: asString(rawSoftware.language),
        aiProvider: asString(rawSoftware.ai_provider),
        deploymentTarget: asString(rawSoftware.deployment_target),
        features: asStringArray(rawSoftware.features),
        architectureNotes: asString(rawSoftware.architecture_notes),
        techStackDetails: asString(rawSoftware.tech_stack_details),
        demoInstructions: asString(rawSoftware.demo_instructions),
      }
    : undefined;

  const derivedSpecs: ProjectSpec[] = [];
  if (specs.length === 0) {
    if (world === 'hardware' && hardwareSpecs) {
      if (isConciseSpecValue(hardwareSpecs.mcuOrPlatform, 56)) {
        derivedSpecs.push({ label: 'Platform', value: hardwareSpecs.mcuOrPlatform });
      }
      if (isConciseSpecValue(hardwareSpecs.sensorPlatform, 56)) {
        derivedSpecs.push({ label: 'Sensors', value: hardwareSpecs.sensorPlatform });
      }
      if (isConciseSpecValue(hardwareSpecs.firmwareLanguage, 56)) {
        derivedSpecs.push({ label: 'Firmware', value: hardwareSpecs.firmwareLanguage });
      }
      if (isConciseSpecValue(hardwareSpecs.communicationProtocol, 56)) {
        derivedSpecs.push({ label: 'Protocol', value: hardwareSpecs.communicationProtocol });
      }
      if (isConciseSpecValue(hardwareSpecs.connectivity, 56)) {
        derivedSpecs.push({ label: 'Connectivity', value: hardwareSpecs.connectivity });
      }
      if (isConciseSpecValue(hardwareSpecs.powerProfile, 56)) {
        derivedSpecs.push({ label: 'Power Supply', value: hardwareSpecs.powerProfile });
      }
    } else if (world === 'software' && softwareSpecs) {
      if (isConciseSpecValue(softwareSpecs.framework, 56)) {
        derivedSpecs.push({ label: 'Framework', value: softwareSpecs.framework });
      }
      if (isConciseSpecValue(softwareSpecs.database, 56)) {
        derivedSpecs.push({ label: 'Database', value: softwareSpecs.database });
      }
      if (isConciseSpecValue(softwareSpecs.language, 56)) {
        derivedSpecs.push({ label: 'Language', value: softwareSpecs.language });
      }
      if (isConciseSpecValue(softwareSpecs.aiProvider, 56)) {
        derivedSpecs.push({ label: 'AI Provider', value: softwareSpecs.aiProvider });
      }
      if (isConciseSpecValue(softwareSpecs.deploymentTarget, 84)) {
        derivedSpecs.push({ label: 'Deployment', value: softwareSpecs.deploymentTarget });
      }
    }
  }

  const rawDocCandidate = asRecord(row.description_doc);
  const overviewDoc =
    rawDocCandidate && rawDocCandidate.type === 'doc'
      ? (rawDocCandidate as unknown as TiptapNode)
      : null;
  const overviewMarkdown = asString(row.description_markdown) ?? null;

  const description =
    asString(row.summary ?? row.description) ??
    fallbackMatch?.description ??
    '';

  const parsedTechStackGroups = parseTechStackGroups(
    softwareSpecs?.techStackDetails
  );

  const rawCaseOverview = asString(rawCaseStudy?.overview ?? row.overview);
  const firmwareOverview =
    world === 'hardware'
      ? hardwareSpecs?.firmwareSummary
      : undefined;

  const longPowerNotes =
    world === 'hardware' &&
    hardwareSpecs?.powerProfile &&
    !isConciseSpecValue(hardwareSpecs.powerProfile, 56)
      ? hardwareSpecs.powerProfile
      : undefined;

  const longHardwareSpecsNotes =
    world === 'hardware' ? hardwareSpecs?.specifications : undefined;

  return {
    id: asString(row.id) ?? fallbackMatch?.id ?? slug,
    slug,
    number:
      asString(row.project_number ?? row.number ?? row.display_number) ??
      fallbackMatch?.number ??
      String(index + 1).padStart(2, '0'),
    world,
    featured: asBoolean(row.featured, fallbackMatch?.featured ?? true),
    isManaged,
    title,
    subtitle: asString(row.subtitle),
    description,
    tech: isManaged
      ? asStringArray(row.tech_tags)
      : asStringArray(row.tech ?? row.tech_stack),
    githubUrl: sanitizePublicUrl(
      asString(isManaged ? row.repo_url : row.github_url)
    ),
    liveUrl: sanitizePublicUrl(
      asString(isManaged ? row.demo_url : row.live_url)
    ),
    docsUrl: sanitizePublicUrl(asString(row.docs_url)),
    detailsUrl: `/${world}/${slug}`,
    visualKind: resolveVisualKind(slug, asString(row.visual_kind)),
    schematicCode:
      asString(row.schematic_code) ??
      fallbackMatch?.schematicCode ??
      `${world === 'hardware' ? 'HARDWARE LAB' : 'SOFTWARE STUDIO'}`,
    previewRoute:
      asString(row.preview_route) ??
      fallbackMatch?.previewRoute ??
      `${world === 'hardware' ? 'EMBEDDED' : 'DIGITAL PRODUCT'}`,
    specs:
      specs.length > 0
        ? specs
        : derivedSpecs.length > 0
          ? derivedSpecs
          : fallbackMatch?.specs ?? [],
    hardwareSpecs,
    softwareSpecs,
    caseStudy: {
      overview: rawCaseOverview ?? fallbackMatch?.caseStudy.overview,
      overviewDoc,
      overviewMarkdown,
      problemStatement:
        asString(rawCaseStudy?.problem_statement ?? row.problem_statement) ??
        fallbackMatch?.caseStudy.problemStatement,
      solution:
        asString(rawCaseStudy?.solution ?? row.solution) ??
        fallbackMatch?.caseStudy.solution,
      architectureSummary:
        asString(
          hardwareSpecs?.architectureNotes ??
            softwareSpecs?.architectureNotes ??
            rawCaseStudy?.architecture_summary ??
            row.architecture_summary
        ) ?? fallbackMatch?.caseStudy.architectureSummary,
      technicalImplementation: longHardwareSpecsNotes,
      firmwareOverview,
      powerAndElectrical: longPowerNotes,
      testingAndResults: hardwareSpecs?.testingResults,
      hardwareComponents:
        components.length > 0
          ? components.map((c) => c.name)
          : fallbackMatch?.caseStudy.hardwareComponents,
      softwareStack:
        asStringArray(rawCaseStudy?.software_stack).length > 0
          ? asStringArray(rawCaseStudy?.software_stack)
          : fallbackMatch?.caseStudy.softwareStack,
      techStackGroups:
        parsedTechStackGroups.length > 0 ? parsedTechStackGroups : undefined,
      features: softwareSpecs?.features,
      demoInstructions: softwareSpecs?.demoInstructions,
      workingPrinciple:
        hardwareSpecs?.workingPrinciple ??
        asString(rawCaseStudy?.working_principle) ??
        fallbackMatch?.caseStudy.workingPrinciple,
      challenges: asStringArray(rawCaseStudy?.challenges),
      futureImprovements: asStringArray(rawCaseStudy?.future_improvements),
    },
    coverImage,
    media,
    components,
  };
}

function mapArticleRow(row: UnknownRow): JournalPostDetail | null {
  if (!isRowPubliclyVisible(row)) return null;

  const slug = asString(row.slug);
  const title = asString(row.title);
  if (!slug || !title) return null;

  const categoryObj = asRecord(row.categories ?? row.category);
  const categoryName =
    asString(categoryObj?.name ?? row.category_name ?? row.category) ??
    'Engineering';

  const rawArticleTags = Array.isArray(row.article_tags)
    ? row.article_tags
    : [];
  const tagsFromJoin = rawArticleTags
    .map((entry) => {
      const rec = asRecord(entry);
      const tagRec = asRecord(rec?.tags ?? rec?.tag);
      return asString(tagRec?.name ?? tagRec?.slug);
    })
    .filter((tag): tag is string => Boolean(tag));

  const tags =
    tagsFromJoin.length > 0 ? tagsFromJoin : asStringArray(row.tags);

  const tiptapCandidate = asRecord(
    row.content_json ?? row.body_json ?? (asRecord(row.content) ? row.content : null)
  );
  const tiptapDoc =
    tiptapCandidate && tiptapCandidate.type === 'doc'
      ? (tiptapCandidate as unknown as TiptapNode)
      : null;

  const markdownBody = asString(
    row.content_markdown ??
      row.body_markdown ??
      (typeof row.content === 'string' ? row.content : undefined)
  );

  const bodyText = tiptapDoc
    ? extractTextFromTiptap(tiptapDoc)
    : markdownBody ?? '';

  const headings = tiptapDoc
    ? extractHeadingsFromTiptap(tiptapDoc)
    : markdownBody
      ? extractHeadingsFromMarkdown(markdownBody)
      : [];

  const dateRaw =
    asString(row.published_at ?? row.date ?? row.created_at) ??
    new Date().toISOString().slice(0, 10);

  return {
    slug,
    source: 'supabase',
    frontmatter: {
      title,
      description: asString(row.excerpt ?? row.description ?? row.summary) ?? '',
      date: dateRaw.slice(0, 10),
      category: categoryName,
      tags,
      published: true,
      coverImage: publicMediaUrl(row.cover_media) ?? sanitizePublicUrl(asString(row.cover_image ?? row.cover_url)),
      mediumUrl: sanitizePublicUrl(asString(row.medium_url)),
    },
    readingTimeMinutes: asNumber(
      row.reading_time_minutes,
      estimateReadingTime(bodyText)
    ),
    headings,
    tiptapDoc,
    markdownBody: markdownBody ?? null,
  };
}

export const getPublicProfile = unstable_cache(
  async (): Promise<ProfileData> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return DEFAULT_PROFILE;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*, portrait_media:media_assets!profiles_portrait_media_id_fkey(*), cv_media:media_assets!profiles_cv_media_id_fkey(*)')
        .eq('slug', 'primary')
        .maybeSingle();

      if (error || !data) return DEFAULT_PROFILE;
      return mapProfileRow(data as UnknownRow);
    } catch {
      return DEFAULT_PROFILE;
    }
  },
  ['supabase-public', 'profile', 'primary'],
  {
    revalidate: DEFAULT_REVALIDATE_SECONDS,
    tags: ['portfolio:all', 'portfolio:home', 'portfolio:profile'],
  }
);

export const getPublicSiteSettings = unstable_cache(
  async (): Promise<SiteSettingsData> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return DEFAULT_SITE_SETTINGS;

    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('key', 'default')
        .maybeSingle();

      if (error || !data) return DEFAULT_SITE_SETTINGS;
      return mapSiteSettingsRow(data as UnknownRow);
    } catch {
      return DEFAULT_SITE_SETTINGS;
    }
  },
  ['supabase-public', 'site_settings', 'default'],
  {
    revalidate: DEFAULT_REVALIDATE_SECONDS,
    tags: ['portfolio:all', 'portfolio:home', 'portfolio:settings'],
  }
);

export const getPublicSkills = unstable_cache(
  async (): Promise<SkillGroup[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [...SKILL_GROUPS];

    try {
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('category_order', { ascending: true })
        .order('display_order', { ascending: true });

      if (error || !data) return [...SKILL_GROUPS];

      const grouped = new Map<string, string[]>();
      for (const raw of data as UnknownRow[]) {
        if (!isRowPubliclyVisible(raw)) continue;
        const category = asString(raw.category ?? raw.group_name ?? raw.group);
        const name = asString(raw.name ?? raw.label);
        if (!category || !name) continue;
        const list = grouped.get(category) ?? [];
        list.push(name);
        grouped.set(category, list);
      }

      return Array.from(grouped.entries()).map(([title, items]) => ({
        title,
        items,
      }));
    } catch {
      return [...SKILL_GROUPS];
    }
  },
  ['supabase-public', 'skills'],
  {
    revalidate: DEFAULT_REVALIDATE_SECONDS,
    tags: ['portfolio:all', 'portfolio:home', 'portfolio:skills'],
  }
);

export const getPublicTrajectory = unstable_cache(
  async (): Promise<TrajectoryItem[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [...TRAJECTORY_ITEMS];

    try {
      const [trajectoryRes, achievementsRes] = await Promise.all([
        supabase
          .from('trajectory')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('achievements')
          .select('*')
          .order('display_order', { ascending: true }),
      ]);

      const items: TrajectoryItem[] = [];

      if (!trajectoryRes.error && Array.isArray(trajectoryRes.data)) {
        for (const row of trajectoryRes.data as UnknownRow[]) {
          if (!isRowPubliclyVisible(row)) continue;
          const title = asString(row.title);
          const organization = asString(row.organization ?? row.org);
          const date = asString(row.date_label ?? row.date_range ?? row.date ?? row.period);
          const rawCat = asString(row.category ?? row.kind)?.toLowerCase();
          const category: TrajectoryItem['category'] =
            rawCat === 'positions' || rawCat === 'position'
              ? 'positions'
              : rawCat === 'achievements' || rawCat === 'achievement'
                ? 'achievements'
                : 'education';

          if (!title || !organization || !date) continue;
          items.push({
            category,
            date,
            title,
            organization,
            bullets: asStringArray(row.bullets ?? row.highlights),
          });
        }
      }

      if (!achievementsRes.error && Array.isArray(achievementsRes.data)) {
        for (const row of achievementsRes.data as UnknownRow[]) {
          if (!isRowPubliclyVisible(row)) continue;
          const title = asString(row.title);
          const organization = asString(
            row.organization ?? row.issuer ?? row.org
          );
          const date = asString(row.date_label ?? row.date_range ?? row.date ?? row.year);
          if (!title || !organization || !date) continue;
          items.push({
            category: 'achievements',
            date,
            title,
            organization,
            bullets: asStringArray(row.bullets ?? row.highlights ?? (asString(row.description) ? [asString(row.description)] : [])),
          });
        }
      }

      return trajectoryRes.error || achievementsRes.error ? [...TRAJECTORY_ITEMS] : items;
    } catch {
      return [...TRAJECTORY_ITEMS];
    }
  },
  ['supabase-public', 'trajectory-and-achievements'],
  {
    revalidate: DEFAULT_REVALIDATE_SECONDS,
    tags: [
      'portfolio:all',
      'portfolio:home',
      'portfolio:trajectory',
      'portfolio:achievements',
    ],
  }
);

export const getPublicProjects = unstable_cache(
  async (): Promise<ProjectItem[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [...PORTFOLIO_PROJECTS];

    try {
      const { data, error } = await supabase
        .from('projects')
        .select(PROJECT_SELECT)
        .order('display_order', { ascending: true });

      if (error || !data) throw new Error('Published project query failed');

      const mapped = (data as UnknownRow[])
        .map((row, index) => mapProjectRow(row, index))
        .filter((item): item is ProjectItem => item !== null);

      return mapped;
    } catch {
      throw new Error('Unable to load published projects');
    }
  },
  ['supabase-public', 'projects', 'all'],
  {
    revalidate: DEFAULT_REVALIDATE_SECONDS,
    tags: [
      'portfolio:all',
      'portfolio:home',
      'portfolio:projects',
      'portfolio:hardware',
      'portfolio:software',
    ],
  }
);

export async function getPublicProjectsByWorld(
  world: ProjectWorld
): Promise<ProjectItem[]> {
  const all = await getPublicProjects();
  return all.filter((project) => project.world === world);
}

export async function getPublicProjectBySlug(
  world: ProjectWorld,
  slug: string
): Promise<ProjectItem | null> {
  const cachedFetcher = unstable_cache(
    async (): Promise<ProjectItem | null> => {
      const supabase = createPublicSupabaseClient();
      const fallback =
        PORTFOLIO_PROJECTS.find(
          (p) => p.world === world && p.slug === slug
        ) ?? null;

      if (!supabase) return fallback;

      try {
        const { data, error } = await supabase
          .from('projects')
          .select(PROJECT_SELECT)
          .eq('slug', slug)
          .maybeSingle();

        if (error) throw new Error('Published project query failed');
        if (!data) return null;
        const mapped = mapProjectRow(data as UnknownRow, 0);
        if (!mapped || mapped.world !== world) return null;
        return mapped;
      } catch {
        throw new Error('Unable to load published project');
      }
    },
    ['supabase-public', 'project', world, slug],
    {
      revalidate: DEFAULT_REVALIDATE_SECONDS,
      tags: [
        'portfolio:all',
        'portfolio:projects',
        `portfolio:${world}`,
        `portfolio:${world}:${slug}`,
        `portfolio:projects:${slug}`,
      ],
    }
  );

  return cachedFetcher();
}

export const getPublicArticles = unstable_cache(
  async (): Promise<JournalPostSummary[]> => {
    const localPosts = await getAllJournalPosts();
    const supabase = createPublicSupabaseClient();

    if (!supabase) {
      return localPosts;
    }

    try {
      const { data, error } = await supabase
        .from('articles')
        .select('*, cover_media:media_assets!articles_cover_media_id_fkey(*), categories(*), article_tags(tags(*))')
        .order('published_at', { ascending: false });

      if (error || !data || data.length === 0) {
        return localPosts;
      }

      const remotePosts = (data as UnknownRow[])
        .map((row) => mapArticleRow(row))
        .filter((item): item is JournalPostDetail => item !== null)
        .map(
          ({
            slug,
            source,
            frontmatter,
            readingTimeMinutes,
          }): JournalPostSummary => ({
            slug,
            source,
            frontmatter,
            readingTimeMinutes,
          })
        );

      const seenSlugs = new Set(remotePosts.map((p) => p.slug));
      const merged = [
        ...remotePosts,
        ...localPosts.filter((p) => !seenSlugs.has(p.slug)),
      ];

      return merged.sort((a, b) =>
        b.frontmatter.date.localeCompare(a.frontmatter.date)
      );
    } catch {
      return localPosts;
    }
  },
  ['supabase-public', 'articles', 'list'],
  {
    revalidate: DEFAULT_REVALIDATE_SECONDS,
    tags: ['portfolio:all', 'portfolio:home', 'portfolio:journal'],
  }
);

export async function getPublicArticleBySlug(
  slug: string
): Promise<JournalPostDetail | null> {
  const cachedFetcher = unstable_cache(
    async (): Promise<JournalPostDetail | null> => {
      const supabase = createPublicSupabaseClient();
      if (!supabase) return null;

      try {
        const { data, error } = await supabase
          .from('articles')
          .select('*, cover_media:media_assets!articles_cover_media_id_fkey(*), categories(*), article_tags(tags(*))')
          .eq('slug', slug)
          .maybeSingle();

        if (error || !data) return null;
        return mapArticleRow(data as UnknownRow);
      } catch {
        return null;
      }
    },
    ['supabase-public', 'article', slug],
    {
      revalidate: DEFAULT_REVALIDATE_SECONDS,
      tags: ['portfolio:all', 'portfolio:journal', `portfolio:journal:${slug}`],
    }
  );

  return cachedFetcher();
}

export const getPublicNowUpdates = unstable_cache(
  async (): Promise<NowUpdateItem[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    try {
      const { data, error } = await supabase
        .from('now_updates')
        .select('*')
        .order('display_order', { ascending: true });

      if (error || !data) return [];

      return (data as UnknownRow[])
        .map((row, idx): NowUpdateItem | null => {
          if (!isRowPubliclyVisible(row)) return null;
          const title = asString(row.title);
          const summary = asString(row.summary ?? row.description ?? row.content);
          if (!title || !summary) return null;
          return {
            id: asString(row.id) ?? `now-${idx}`,
            title,
            category: asString(row.focus_area ?? row.category) ?? 'Focus',
            summary,
            updatedAt: asString(row.updated_at ?? row.created_at)?.slice(0, 10),
            linkUrl: sanitizePublicUrl(asString(row.link_url ?? row.url)),
          };
        })
        .filter((item): item is NowUpdateItem => item !== null);
    } catch {
      return [];
    }
  },
  ['supabase-public', 'now_updates'],
  {
    revalidate: DEFAULT_REVALIDATE_SECONDS,
    tags: ['portfolio:all', 'portfolio:home', 'portfolio:now'],
  }
);

export const getPublicPlaygroundItems = unstable_cache(
  async (): Promise<PlaygroundItem[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    try {
      const { data, error } = await supabase
        .from('playground_items')
        .select('*')
        .order('display_order', { ascending: true });

      if (error || !data) return [];

      return (data as UnknownRow[])
        .map((row, idx): PlaygroundItem | null => {
          if (!isRowPubliclyVisible(row)) return null;
          const title = asString(row.title);
          const description = asString(row.description ?? row.summary);
          if (!title || !description) return null;
          const slug = asString(row.slug) ?? `experiment-${idx + 1}`;
          return {
            id: asString(row.id) ?? slug,
            slug,
            title,
            category: asString(row.kind ?? row.category) ?? 'Experiment',
            description,
            tags: asStringArray(row.tech_tags ?? row.tags),
            demoUrl: sanitizePublicUrl(asString(row.demo_url ?? row.live_url)),
            sourceUrl: sanitizePublicUrl(
              asString(row.source_url ?? row.github_url)
            ),
          };
        })
        .filter((item): item is PlaygroundItem => item !== null);
    } catch {
      return [];
    }
  },
  ['supabase-public', 'playground_items'],
  {
    revalidate: DEFAULT_REVALIDATE_SECONDS,
    tags: ['portfolio:all', 'portfolio:playground'],
  }
);

function asFlexibleStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return asStringArray(value);
  }
  if (typeof value === 'string') {
    return value
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter(Boolean);
  }
  return [];
}

const WORKSHOP_SELECT =
  '*, cover_media:media_assets!workshops_cover_media_id_fkey(id,public_url,alt_text,caption,asset_kind,mime_type,width,height,visibility,bucket), workshop_code_snippets(*), workshop_resources(*, media_assets!workshop_resources_media_id_fkey(id,public_url,alt_text,caption,asset_kind,mime_type,filename,visibility,bucket)), workshop_related_projects(*, projects(*, cover_media:media_assets!projects_cover_media_id_fkey(id,public_url,alt_text,caption,asset_kind,mime_type,width,height,visibility,bucket)))';

function mapWorkshopRow(row: UnknownRow, index: number): WorkshopItem | null {
  if (!isRowPubliclyVisible(row) || row.archived_at) return null;

  const slug = asString(row.slug);
  const title = asString(row.title);
  if (!slug || !title) return null;

  const rawDocCandidate = asRecord(row.description_doc);
  const descriptionDoc =
    rawDocCandidate && rawDocCandidate.type === 'doc'
      ? (rawDocCandidate as unknown as TiptapNode)
      : null;

  const coverImage = mapPublicProjectImage(row.cover_media, title);

  const rawSnippets = Array.isArray(row.workshop_code_snippets)
    ? row.workshop_code_snippets
    : [];
  const codeSnippets: WorkshopSnippetItem[] = rawSnippets
    .map((entry, idx): WorkshopSnippetItem | null => {
      const rec = asRecord(entry);
      if (!rec) return null;
      const code = typeof rec.code === 'string' ? rec.code : '';
      if (!code.trim()) return null;
      const snippetTitle =
        asString(rec.title) ??
        asString(rec.filename) ??
        `Snippet ${String(idx + 1).padStart(2, '0')}`;
      return {
        id: asString(rec.id) ?? `${slug}-snippet-${idx}`,
        title: snippetTitle,
        description: asString(rec.description),
        language: asString(rec.language) ?? 'plaintext',
        filename: asString(rec.filename),
        code,
        displayOrder: asNumber(rec.display_order, idx),
      };
    })
    .filter((item): item is WorkshopSnippetItem => item !== null)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const rawResources = Array.isArray(row.workshop_resources)
    ? row.workshop_resources
    : [];
  const resources: WorkshopResourceItem[] = rawResources
    .map((entry, idx): WorkshopResourceItem | null => {
      const rec = asRecord(entry);
      if (!rec) return null;
      const mediaRec = asRecord(rec.media_assets);
      const publicAssetUrl =
        mediaRec &&
        mediaRec.visibility === 'public' &&
        mediaRec.bucket === 'portfolio-public'
          ? sanitizePublicUrl(asString(mediaRec.public_url))
          : undefined;
      const resolvedUrl =
        publicAssetUrl ?? sanitizePublicUrl(asString(rec.external_url));
      const resTitle =
        asString(rec.title) ??
        asString(mediaRec?.filename) ??
        `Resource ${String(idx + 1).padStart(2, '0')}`;
      if (!resolvedUrl || !resTitle) return null;
      return {
        id: asString(rec.id) ?? `${slug}-resource-${idx}`,
        title: resTitle,
        description: asString(rec.description),
        resourceType: asString(rec.resource_type) ?? 'resource',
        url: resolvedUrl,
        isDownloadable: asBoolean(
          rec.is_downloadable,
          Boolean(publicAssetUrl)
        ),
        filename: asString(mediaRec?.filename),
        mimeType: asString(mediaRec?.mime_type),
        displayOrder: asNumber(rec.display_order, idx),
      };
    })
    .filter((item): item is WorkshopResourceItem => item !== null)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const rawRelated = Array.isArray(row.workshop_related_projects)
    ? row.workshop_related_projects
    : [];
  const relatedProjects: WorkshopRelatedProjectItem[] = rawRelated
    .map((entry, idx): WorkshopRelatedProjectItem | null => {
      const rec = asRecord(entry);
      if (!rec) return null;
      const proj = asRecord(rec.projects);
      if (!proj || !isRowPubliclyVisible(proj)) return null;
      const pSlug = asString(proj.slug);
      const pTitle = asString(proj.title);
      if (!pSlug || !pTitle) return null;
      const rawWorld = asString(
        proj.world ?? proj.category ?? proj.domain
      )?.toLowerCase();
      const world: ProjectWorld =
        rawWorld === 'software' ? 'software' : 'hardware';
      return {
        id: asString(proj.id) ?? asString(rec.id) ?? `${slug}-proj-${idx}`,
        slug: pSlug,
        number:
          asString(proj.project_number ?? proj.number) ??
          String(idx + 1).padStart(2, '0'),
        world,
        title: pTitle,
        summary: asString(proj.summary ?? proj.description) ?? '',
        detailsUrl: `/${world}/${pSlug}`,
        coverImage: mapPublicProjectImage(proj.cover_media, pTitle),
        displayOrder: asNumber(rec.display_order, idx),
      };
    })
    .filter((item): item is WorkshopRelatedProjectItem => item !== null)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return {
    id: asString(row.id) ?? slug,
    slug,
    title,
    subtitle: asString(row.subtitle),
    summary: asString(row.summary) ?? '',
    descriptionDoc,
    descriptionMarkdown: asString(row.description_markdown) ?? null,
    category: asString(row.category),
    eventDate: asString(row.event_date)?.slice(0, 10),
    location: asString(row.location),
    durationLabel: asString(row.duration_label),
    audienceLevel: asString(row.audience_level),
    prerequisites: asFlexibleStringList(row.prerequisites),
    learningOutcomes: asFlexibleStringList(row.learning_outcomes),
    tags: asStringArray(row.tags),
    repoUrl: sanitizePublicUrl(asString(row.repo_url)),
    slidesUrl: sanitizePublicUrl(asString(row.slides_url)),
    recordingUrl: sanitizePublicUrl(asString(row.recording_url)),
    coverImage,
    featured: asBoolean(row.featured, false),
    displayOrder: asNumber(row.display_order, index),
    publishedAt: asString(row.published_at)?.slice(0, 10),
    seoTitle: asString(row.seo_title),
    seoDescription: asString(row.seo_description),
    codeSnippets,
    resources,
    relatedProjects,
  };
}

export const getPublicWorkshops = unstable_cache(
  async (): Promise<WorkshopItem[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    try {
      const { data, error } = await supabase
        .from('workshops')
        .select(WORKSHOP_SELECT)
        .order('display_order', { ascending: true });

      if (error || !data) return [];

      return (data as UnknownRow[])
        .map((row, index) => mapWorkshopRow(row, index))
        .filter((item): item is WorkshopItem => item !== null);
    } catch {
      return [];
    }
  },
  ['supabase-public', 'workshops', 'all'],
  {
    revalidate: DEFAULT_REVALIDATE_SECONDS,
    tags: ['portfolio:all', 'portfolio:workshops', 'portfolio:projects'],
  }
);

export async function getPublicWorkshopBySlug(
  slug: string
): Promise<WorkshopItem | null> {
  const cachedFetcher = unstable_cache(
    async (): Promise<WorkshopItem | null> => {
      const supabase = createPublicSupabaseClient();
      if (!supabase) return null;

      try {
        const { data, error } = await supabase
          .from('workshops')
          .select(WORKSHOP_SELECT)
          .eq('slug', slug)
          .maybeSingle();

        if (error || !data) return null;
        return mapWorkshopRow(data as UnknownRow, 0);
      } catch {
        return null;
      }
    },
    ['supabase-public', 'workshop', slug],
    {
      revalidate: DEFAULT_REVALIDATE_SECONDS,
      tags: [
        'portfolio:all',
        'portfolio:workshops',
        `portfolio:workshops:${slug}`,
        'portfolio:projects',
      ],
    }
  );

  return cachedFetcher();
}
