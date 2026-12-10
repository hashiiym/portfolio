import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import type {
  JournalCategory,
  JournalFrontmatter,
  JournalHeading,
  JournalPostDetail,
  JournalPostSummary,
} from '@/types/journal';

const JOURNAL_CONTENT_DIR = path.join(process.cwd(), 'content', 'journal');
const VALID_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const ALLOWED_CATEGORIES: ReadonlySet<JournalCategory> = new Set([
  'Engineering',
  'Software Development',
  'Artificial Intelligence',
  'Technical Tutorials',
  'Project Logs',
  'Personal Thoughts',
  'Learning Experiences',
  'Experiments',
]);

function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function extractHeadings(content: string): JournalHeading[] {
  const headings: JournalHeading[] = [];
  const lines = content.split(/\r?\n/);

  for (const line of lines) {
    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].trim();
    const id = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    if (id) {
      headings.push({ id, text, level });
    }
  }

  return headings;
}

function parseFrontmatter(
  rawData: Record<string, unknown>,
  slug: string
): JournalFrontmatter | null {
  const title = typeof rawData.title === 'string' ? rawData.title.trim() : '';
  const description =
    typeof rawData.description === 'string' ? rawData.description.trim() : '';
  const date = typeof rawData.date === 'string' ? rawData.date.trim() : '';
  const published = rawData.published === true;
  const rawCategory =
    typeof rawData.category === 'string' ? rawData.category.trim() : '';

  if (!title || !description || !date || !published) {
    return null;
  }

  const category: JournalCategory = ALLOWED_CATEGORIES.has(
    rawCategory as JournalCategory
  )
    ? (rawCategory as JournalCategory)
    : 'Engineering';

  const tags = Array.isArray(rawData.tags)
    ? rawData.tags.filter((tag): tag is string => typeof tag === 'string')
    : [];

  return {
    title: title || slug,
    description,
    date,
    category,
    tags,
    published,
    coverImage:
      typeof rawData.coverImage === 'string' ? rawData.coverImage : undefined,
    mediumUrl:
      typeof rawData.mediumUrl === 'string' ? rawData.mediumUrl : undefined,
  };
}

export async function getAllJournalPosts(): Promise<JournalPostSummary[]> {
  let entries: string[] = [];
  try {
    entries = await fs.readdir(JOURNAL_CONTENT_DIR);
  } catch {
    return [];
  }

  const mdxFiles = entries.filter(
    (file) => file.endsWith('.mdx') || file.endsWith('.md')
  );

  const posts: JournalPostSummary[] = [];

  for (const filename of mdxFiles) {
    const slug = filename.replace(/\.(mdx|md)$/, '');
    if (!VALID_SLUG_REGEX.test(slug)) continue;

    const fullPath = path.join(JOURNAL_CONTENT_DIR, filename);
    const source = await fs.readFile(fullPath, 'utf8');
    const parsed = matter(source);
    const frontmatter = parseFrontmatter(parsed.data, slug);

    if (!frontmatter) continue;

    posts.push({
      slug,
      source: 'local-mdx',
      frontmatter,
      readingTimeMinutes: estimateReadingTime(parsed.content),
    });
  }

  return posts.sort((a, b) =>
    b.frontmatter.date.localeCompare(a.frontmatter.date)
  );
}

export async function getJournalPost(
  slug: string
): Promise<{ meta: JournalPostDetail; content: string } | null> {
  if (!VALID_SLUG_REGEX.test(slug)) return null;

  const candidates = [`${slug}.mdx`, `${slug}.md`];
  for (const filename of candidates) {
    const fullPath = path.join(JOURNAL_CONTENT_DIR, filename);
    try {
      const source = await fs.readFile(fullPath, 'utf8');
      const parsed = matter(source);
      const frontmatter = parseFrontmatter(parsed.data, slug);
      if (!frontmatter) return null;

      return {
        meta: {
          slug,
          source: 'local-mdx',
          frontmatter,
          readingTimeMinutes: estimateReadingTime(parsed.content),
          headings: extractHeadings(parsed.content),
        },
        content: parsed.content,
      };
    } catch {
      continue;
    }
  }

  return null;
}

export async function getJournalPostMeta(
  slug: string
): Promise<JournalPostDetail | null> {
  const result = await getJournalPost(slug);
  return result ? result.meta : null;
}

export function isValidJournalSlug(slug: string): boolean {
  return VALID_SLUG_REGEX.test(slug);
}
