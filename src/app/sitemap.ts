import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';
import { SITE_URL, locationSlug } from '@/lib/seo';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL;
  const [cars, locations] = await Promise.all([
    prisma.car.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.location.findMany({ where: { active: true }, select: { name: true } }),
  ]);
  return ['', '/cars', '/locations', '/about', '/faqs']
    .map((path) => ({ url: base + path, lastModified: new Date() }))
    .concat(cars.map((c) => ({ url: `${base}/cars/${c.slug}`, lastModified: c.updatedAt })))
    .concat(
      [...new Set(locations.map((l) => locationSlug(l.name)).filter(Boolean))].map((slug) => ({
        url: `${base}/locations/${slug}`,
        lastModified: new Date(),
      })),
    );
}
