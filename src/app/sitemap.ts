import type { MetadataRoute } from 'next';
import { getApprovedCoins } from '@/lib/data';
import { SITE_URL } from '@/lib/site';

// Coin pages come from the database, so the sitemap is built per request.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const coins = await getApprovedCoins();

  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/coins`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/submit`, changeFrequency: 'monthly', priority: 0.5 },
  ];

  const coinPages: MetadataRoute.Sitemap = coins.map((coin) => ({
    url: `${SITE_URL}/coins/${coin.slug}`,
    lastModified: new Date(coin.submittedAt),
    changeFrequency: 'daily',
    priority: 0.7,
  }));

  return [...pages, ...coinPages];
}
