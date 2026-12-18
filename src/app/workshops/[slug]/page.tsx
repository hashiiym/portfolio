import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WorkshopDetailView } from '@/components/workshops/WorkshopDetailView';
import {
  getPublicWorkshopBySlug,
  getPublicWorkshops,
} from '@/lib/supabase-public';

type WorkshopSlugPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = true;

export async function generateStaticParams() {
  const workshops = await getPublicWorkshops();
  return workshops.map((workshop) => ({
    slug: workshop.slug,
  }));
}

export async function generateMetadata({
  params,
}: WorkshopSlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const workshop = await getPublicWorkshopBySlug(slug);
  if (!workshop) return { title: 'Workshop Not Found' };

  return {
    title: workshop.seoTitle || `${workshop.title} — Workshops`,
    description: workshop.seoDescription || workshop.summary,
    alternates: { canonical: `/workshops/${workshop.slug}` },
  };
}

export default async function WorkshopDetailPage({
  params,
}: WorkshopSlugPageProps) {
  const { slug } = await params;
  const workshop = await getPublicWorkshopBySlug(slug);

  if (!workshop) {
    notFound();
  }

  return <WorkshopDetailView workshop={workshop} />;
}
