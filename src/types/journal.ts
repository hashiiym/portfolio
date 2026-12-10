export type JournalCategory =
  | 'Engineering'
  | 'Software Development'
  | 'Artificial Intelligence'
  | 'Technical Tutorials'
  | 'Project Logs'
  | 'Personal Thoughts'
  | 'Learning Experiences'
  | 'Experiments';

export interface TiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: TiptapMark[];
  text?: string;
}

export interface JournalFrontmatter {
  title: string;
  description: string;
  date: string;
  category: JournalCategory | string;
  tags: string[];
  published: boolean;
  coverImage?: string;
  mediumUrl?: string;
}

export interface JournalHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface JournalPostSummary {
  slug: string;
  source: 'supabase' | 'local-mdx';
  frontmatter: JournalFrontmatter;
  readingTimeMinutes: number;
}

export interface JournalPostDetail extends JournalPostSummary {
  headings: JournalHeading[];
  tiptapDoc?: TiptapNode | null;
  markdownBody?: string | null;
}
