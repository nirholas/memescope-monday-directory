// Canonical site facts shared by metadata, sitemap, robots, llms.txt and payment callbacks.
// Set NEXT_PUBLIC_BASE_URL to the address the app is served from.

const DEFAULT_SITE_URL = 'https://memescope.monday.directory';

export const SITE_URL = (process.env.NEXT_PUBLIC_BASE_URL ?? DEFAULT_SITE_URL).replace(/\/+$/, '');

export const SITE_NAME = 'Memescope Monday';

export const SITE_TITLE = 'Memescope Monday: Memecoin Directory for Solana, Base and BNB Chain';

export const SITE_DESCRIPTION =
  'Memescope Monday is a community directory of memecoins on Solana, Base and BNB Chain. Submit a pick, upvote the best, and follow live DexScreener market data and a safety score for each coin.';

export const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 2048,
  height: 1152,
  alt: 'Memescope Monday logo',
} as const;

export const REPO_URL = 'https://github.com/nirholas/memescope-monday-directory';

// Serialise JSON-LD for an inline script tag without letting "</script>" end it early.
export function jsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
