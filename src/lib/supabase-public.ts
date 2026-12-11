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
  ProjectComponentItem,
  ProjectItem,
  ProjectMediaItem,
  ProjectSpec,
  ProjectVisualKind,
  ProjectWorld,
} from '@/types/project';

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
  world: ProjectWorld,
  rawVisual: string | undefined
): ProjectVisualKind {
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
  return world === 'hardware' ? 'rfid-schematic' : 'sparkhub-ui';
}

// Only explicitly public image assets may be rendered on the public site.
function mapPublicProjectImage(value: unknown, title: string, order = 0): ProjectMediaItem | undefined {
  const asset = asRecord(value);
  if (!asset || asset.visibility !== 'public' || asset.bucket !== 'portfolio-public') return undefined;
  const mime = asString(asset.mime_type);
  if (!mime?.startsWith('image/')) return undefined;
  const url = sanitizePublicUrl(asString(asset.public_url));
  const id = asString(asset.id);
  if (!id || !url || !/^https?:\/\//i.test(url)) return undefined;
  return {
    id,
    url,
    alt: asString(asset.alt_text) ?? `${title} project image`,
    caption: asString(asset.caption),
    mediaType: asString(asset.asset_kind),
    displayOrder: order,
  };
}

const PROJECT_SELECT = '*, cover_media:media_assets!projects_cover_media_id_fkey(id,public_url,alt_text,caption,asset_kind,mime_type,visibility,bucket), project_media(*, media_assets!project_media_media_id_fkey(id,public_url,alt_text,caption,asset_kind,mime_type,visibility,bucket)), project_components(*)';

function mapProjectRow(row: UnknownRow, index: number): ProjectItem | null {
  if (!isRowPubliclyVisible(row)) return null;

  const slug = asString(row.slug);
  const title = asString(row.title);
  if (!slug || !title) return null;

  const rawWorld = asString(row.world ?? row.category ?? row.domain)?.toLowerCase();
  const world: ProjectWorld = rawWorld === 'software' ? 'software' : 'hardware';

  const fallbackMatch = PORTFOLIO_PROJECTS.find((p) => p.slug === slug);

  const rawSpecs = Array.isArray(row.specs) ? row.specs : [];
  const specs: ProjectSpec[] = rawSpecs
    .map((entry) => {
      const rec = asRecord(entry);
      if (!rec) return null;
      const label = asString(rec.label);
      const value = asString(rec.value);
      return label && value ? { label, value } : null;
    })
    .filter((entry): entry is ProjectSpec => entry !== null);

  const coverImage = mapPublicProjectImage(row.cover_media, title);
  const rawMedia = Array.isArray(row.project_media) ? row.project_media : [];
  const media: ProjectMediaItem[] = rawMedia
    .map((entry, idx): ProjectMediaItem | null => {
      const rec = asRecord(entry);
      if (!rec) return null;
      const image = mapPublicProjectImage(rec.media_assets, title, asNumber(rec.display_order, idx));
      if (!image || image.id === coverImage?.id) return null;
      return { ...image, id: asString(rec.id) ?? image.id, caption: asString(rec.caption) ?? image.caption };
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
        quantity: asString(rec.quantity ? String(rec.quantity) : undefined),
        specification: asString(rec.specification ?? rec.spec),
        notes: asString(rec.notes),
        displayOrder: asNumber(rec.display_order, idx),
      };
    })
    .filter((entry): entry is ProjectComponentItem => entry !== null)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const rawCaseStudy = asRecord(row.case_study);
  const hardware = asRecord(row.hardware_specs);
  const software = asRecord(row.software_specs);
  const isManaged = Object.prototype.hasOwnProperty.call(row, 'tech_tags');

  const derivedSpecs: ProjectSpec[] = [];
  if (specs.length === 0) {
    const platform = asString(hardware?.mcu_or_platform);
    const power = asString(hardware?.power_profile);
    const firmware = asString(hardware?.firmware_summary);
    const target = asString(software?.deployment_target);
    const stackDetails = asString(software?.tech_stack_details);
    if (platform) derivedSpecs.push({ label: 'PLATFORM', value: platform });
    if (power) derivedSpecs.push({ label: 'POWER', value: power });
    if (firmware) derivedSpecs.push({ label: 'FIRMWARE', value: firmware });
    if (target) derivedSpecs.push({ label: 'TARGET', value: target });
    if (stackDetails) derivedSpecs.push({ label: 'STACK', value: stackDetails });
  }
  const description =
    asString(row.description ?? row.summary) ??
    fallbackMatch?.description ??
    '';

  return {
    id: asString(row.id) ?? fallbackMatch?.id ?? slug,
    slug,
    number:
      asString(row.project_number ?? row.number ?? row.display_number) ??
      fallbackMatch?.number ??
      String(index + 1).padStart(2, '0'),
    world,
    featured: asBoolean(row.featured, fallbackMatch?.featured ?? true),
    title,
    description,
    tech: isManaged ? asStringArray(row.tech_tags) : asStringArray(row.tech ?? row.tech_stack),
    githubUrl: sanitizePublicUrl(asString(isManaged ? row.repo_url : row.github_url)),
    liveUrl: sanitizePublicUrl(asString(isManaged ? row.demo_url : row.live_url)),
    docsUrl: sanitizePublicUrl(asString(row.docs_url)),
    detailsUrl: `/${world}/${slug}`,
    visualKind: resolveVisualKind(slug, world, asString(row.visual_kind)),
    schematicCode:
      asString(row.schematic_code) ??
      fallbackMatch?.schematicCode ??
      `${world === 'hardware' ? 'FIG' : 'SYS'} ${String(index + 1).padStart(2, '0')}`,
    previewRoute:
      asString(row.preview_route) ??
      fallbackMatch?.previewRoute ??
      `${slug}`,
    specs:
      specs.length > 0
        ? specs
        : derivedSpecs.length > 0
          ? derivedSpecs.slice(0, 3)
          : fallbackMatch?.specs ?? [],
    caseStudy: {
      overview:
        asString(row.description_markdown ?? rawCaseStudy?.overview ?? row.overview) ??
        fallbackMatch?.caseStudy.overview ??
        description,
      problemStatement:
        asString(rawCaseStudy?.problem_statement ?? row.problem_statement) ??
        fallbackMatch?.caseStudy.problemStatement,
      solution:
        asString(rawCaseStudy?.solution ?? row.solution) ??
        fallbackMatch?.caseStudy.solution,
      architectureSummary:
        asString(
          hardware?.architecture_notes ?? software?.architecture_notes ?? rawCaseStudy?.architecture_summary ?? row.architecture_summary
        ) ?? fallbackMatch?.caseStudy.architectureSummary,
      hardwareComponents:
        components.length > 0
          ? components.map((c) => c.name)
          : fallbackMatch?.caseStudy.hardwareComponents,
      softwareStack:
        asStringArray(rawCaseStudy?.software_stack).length > 0
          ? asStringArray(rawCaseStudy?.software_stack)
          : fallbackMatch?.caseStudy.softwareStack,
      workingPrinciple:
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
