import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import * as jsxRuntime from 'react/jsx-runtime';
import { evaluate } from '@mdx-js/mdx';
import { PageShell } from '@/components/layout/PageShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import { Badge } from '@/components/ui/Badge';
import { SafeArticleRenderer } from '@/components/journal/SafeArticleRenderer';
import { useMDXComponents } from '@/mdx-components';
import { getJournalPost } from '@/lib/journal';
import {
  getPublicArticleBySlug,
  getPublicArticles,
} from '@/lib/supabase-public';

type JournalSlugProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = true;

export async function generateStaticParams() {
  const posts = await getPublicArticles();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: JournalSlugProps): Promise<Metadata> {
  const { slug } = await params;
  const remoteArticle = await getPublicArticleBySlug(slug);
  if (remoteArticle) {
    return {
      title: remoteArticle.frontmatter.title,
      description: remoteArticle.frontmatter.description,
      alternates: { canonical: `/journal/${slug}` },
    };
  }

  const localEntry = await getJournalPost(slug);
  if (!localEntry) return { title: 'Article Not Found' };

  return {
    title: localEntry.meta.frontmatter.title,
    description: localEntry.meta.frontmatter.description,
    alternates: { canonical: `/journal/${slug}` },
  };
}

export default async function JournalArticlePage({ params }: JournalSlugProps) {
  const { slug } = await params;

  // 1. Check Supabase articles first; render strictly via safe Tiptap/Markdown React renderer (never MDX/HTML).
  const remoteArticle = await getPublicArticleBySlug(slug);
  if (remoteArticle) {
    return (
      <PageShell>
        <section className="pt-24 pb-16 sm:pt-36 sm:pb-24">
          <PageContainer>
            <div className="mb-6 sm:mb-8">
              <Link
                href="/journal"
                className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)] hover:text-white transition-colors"
              >
                ← Back to Journal
              </Link>
            </div>

            <article className="max-w-3xl">
              <TechnicalLabel className="mb-3">
                {`${remoteArticle.frontmatter.category} · ${remoteArticle.frontmatter.date} · ${remoteArticle.readingTimeMinutes} MIN READ`}
              </TechnicalLabel>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-4 leading-[1.12]">
                {remoteArticle.frontmatter.title}
              </h1>
              <p className="font-sans text-[17px] leading-relaxed text-[var(--color-text-secondary)] mb-6">
                {remoteArticle.frontmatter.description}
              </p>

              {remoteArticle.frontmatter.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2 mb-8 pb-8 border-b border-[var(--color-border-subtle)]">
                  {remoteArticle.frontmatter.tags.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
              ) : (
                <div className="mb-8 pb-2 border-b border-[var(--color-border-subtle)]" />
              )}

              <div className="journal-prose">
                <SafeArticleRenderer
                  tiptapDoc={remoteArticle.tiptapDoc}
                  markdownBody={remoteArticle.markdownBody}
                />
              </div>
            </article>
          </PageContainer>
        </section>
      </PageShell>
    );
  }

  // 2. Fallback to trusted repository-managed local MDX files under content/journal/.
  const entry = await getJournalPost(slug);
  if (!entry) {
    notFound();
  }

  const { meta, content } = entry;
  const { default: ArticleContent } = await evaluate(content, {
    ...jsxRuntime,
    useMDXComponents,
  });

  return (
    <PageShell>
      <section className="pt-24 pb-16 sm:pt-36 sm:pb-24">
        <PageContainer>
          <div className="mb-6 sm:mb-8">
            <Link
              href="/journal"
              className="min-h-[44px] inline-flex items-center font-mono text-xs uppercase tracking-[0.14em] text-[var(--color-text-muted)] hover:text-white transition-colors"
            >
              ← Back to Journal
            </Link>
          </div>

          <article className="max-w-3xl">
            <TechnicalLabel className="mb-3">
              {`${meta.frontmatter.category} · ${meta.frontmatter.date} · ${meta.readingTimeMinutes} MIN READ`}
            </TechnicalLabel>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mb-4 leading-[1.12]">
              {meta.frontmatter.title}
            </h1>
            <p className="font-sans text-[17px] leading-relaxed text-[var(--color-text-secondary)] mb-10 pb-8 border-b border-[var(--color-border-subtle)]">
              {meta.frontmatter.description}
            </p>

            <div className="journal-prose">
              <ArticleContent />
            </div>
          </article>
        </PageContainer>
      </section>
    </PageShell>
  );
}
