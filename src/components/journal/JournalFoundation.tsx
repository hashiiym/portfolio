import Link from 'next/link';
import type { JournalPostSummary } from '@/types/journal';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';

interface JournalFoundationProps {
  posts: JournalPostSummary[];
}

const JOURNAL_CATEGORIES = [
  'Engineering',
  'Software Development',
  'Artificial Intelligence',
  'Technical Tutorials',
  'Project Logs',
  'Personal Thoughts',
  'Learning Experiences',
  'Experiments',
] as const;

export function JournalFoundation({ posts }: JournalFoundationProps) {
  return (
    <div>
      <div className="mb-10">
        <TechnicalLabel className="mb-3">Configured Topics</TechnicalLabel>
        <div className="flex flex-wrap gap-2">
          {JOURNAL_CATEGORIES.map((category) => (
            <Badge key={category}>{category}</Badge>
          ))}
        </div>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          label="MDX INFRASTRUCTURE READY"
          title="No published articles yet."
          description="The local MDX publishing pipeline is active for repository-managed essays, build logs, and technical notes in content/journal/. Published entries will appear here automatically."
          actionHref="/"
          actionLabel="Return Home"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="rounded border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                  <span>{post.frontmatter.category}</span>
                  <span>
                    {post.frontmatter.date} · {post.readingTimeMinutes} min read
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white mb-2">
                  <Link
                    href={`/journal/${post.slug}`}
                    className="hover:underline underline-offset-4"
                  >
                    {post.frontmatter.title}
                  </Link>
                </h2>
                <p className="font-sans text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {post.frontmatter.description}
                </p>
              </div>
              <div className="pt-2 border-t border-[var(--color-border-subtle)] flex items-center justify-between">
                <Link
                  href={`/journal/${post.slug}`}
                  className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.12em] text-white hover:underline underline-offset-4"
                >
                  Read Entry →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
