import type { SkillGroup } from '@/lib/site';

export type TechnologyCategory =
  | 'Hardware & Embedded'
  | 'Software & Cloud'
  | 'Simulation & EDA';

export interface TechnologyDefinition {
  id: string;
  name: string;
  logoPath: string;
  category: TechnologyCategory;
  /** Default visibility when Control Center has not overridden featured tools */
  featuredByDefault?: boolean;
  /** Matching names in the admin-managed `skills` table for future sync */
  skillAliases?: readonly string[];
}

export const FEATURED_TECHNOLOGIES: readonly TechnologyDefinition[] = [
  {
    id: 'arduino',
    name: 'Arduino',
    logoPath: '/images/technologies/arduino.svg',
    category: 'Hardware & Embedded',
    featuredByDefault: true,
    skillAliases: ['arduino'],
  },
  {
    id: 'espressif',
    name: 'Espressif',
    logoPath: '/images/technologies/espressif.svg',
    category: 'Hardware & Embedded',
    featuredByDefault: true,
    skillAliases: ['espressif', 'esp32', 'esp-idf', 'esp8266'],
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    logoPath: '/images/technologies/nextjs.svg',
    category: 'Software & Cloud',
    featuredByDefault: true,
    skillAliases: ['next.js', 'nextjs', 'next'],
  },
  {
    id: 'supabase',
    name: 'Supabase',
    logoPath: '/images/technologies/supabase.svg',
    category: 'Software & Cloud',
    featuredByDefault: true,
    skillAliases: ['supabase'],
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    logoPath: '/images/technologies/nodejs.svg',
    category: 'Software & Cloud',
    featuredByDefault: true,
    skillAliases: ['node.js', 'nodejs', 'node'],
  },
  {
    id: 'ltspice',
    name: 'LTspice',
    logoPath: '/images/technologies/ltspice.svg',
    category: 'Simulation & EDA',
    featuredByDefault: true,
    skillAliases: ['ltspice', 'spice'],
  },
];

export interface ResolvedTechnologyItem extends TechnologyDefinition {
  /** Whether the technology is currently also listed in synced skill groups */
  syncedFromSkills: boolean;
}

/**
 * Resolves the ordered list of featured technologies for the homepage carousel.
 * Prepared for future Control Center integration (e.g. featured IDs or skill flags)
 * without requiring database schema changes in this iteration.
 */
export function resolveCarouselTechnologies({
  technologies = FEATURED_TECHNOLOGIES,
  skills = [],
  featuredIds,
}: {
  technologies?: readonly TechnologyDefinition[];
  skills?: readonly SkillGroup[];
  featuredIds?: readonly string[];
} = {}): ResolvedTechnologyItem[] {
  const normalizedSkillNames = new Set(
    skills.flatMap((group) => group.items.map((item) => item.trim().toLowerCase()))
  );

  const selected =
    featuredIds && featuredIds.length > 0
      ? featuredIds
          .map((id) => technologies.find((item) => item.id === id))
          .filter((item): item is TechnologyDefinition => Boolean(item))
      : technologies.filter((item) => item.featuredByDefault !== false);

  return selected.map((tech) => {
    const aliases = [tech.name, tech.id, ...(tech.skillAliases ?? [])];
    const syncedFromSkills = aliases.some((alias) =>
      normalizedSkillNames.has(alias.toLowerCase())
    );

    return {
      ...tech,
      syncedFromSkills,
    };
  });
}
