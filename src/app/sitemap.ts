import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/lib/site';
import {
  getPublicArticles,
  getPublicProjects,
  getPublicWorkshops,
} from '@/lib/supabase-public';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_CONFIG.url;

  const staticRoutes = [
    '',
    '/hardware',
    '/software',
    '/workshops',
    '/journal',
    '/playground',
    '/about',
    '/now',
    '/contact',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const [projects, workshops, articles] = await Promise.all([
    getPublicProjects(),
    getPublicWorkshops(),
    getPublicArticles(),
  ]);

  const projectRoutes = projects.map((project) => ({
    url: `${baseUrl}${project.detailsUrl}`,
    lastModified: new Date(),
  }));

  const workshopRoutes = workshops.map((workshop) => ({
    url: `${baseUrl}/workshops/${workshop.slug}`,
    lastModified: new Date(
      workshop.publishedAt ?? workshop.eventDate ?? Date.now()
    ),
  }));

  const journalRoutes = articles.map((post) => ({
    url: `${baseUrl}/journal/${post.slug}`,
    lastModified: new Date(post.frontmatter.date),
  }));

  return [
    ...staticRoutes,
    ...projectRoutes,
    ...workshopRoutes,
    ...journalRoutes,
  ];
}
