import { REPO_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export function GET() {
  const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

Memescope Monday is a weekly community event. The directory counts down to the next one, every Monday at 10:00 UTC. Coins are listed per chain (Solana, Base, BNB Chain), either already launched or upcoming with a launch date. Each coin page shows live market data from DexScreener, an A to F safety score, a social buzz score, a per-coin chat and news when a news API is configured. This is a community directory, not financial advice.

## Pages

- [Home](${SITE_URL}/): next Memescope Monday countdown, featured, trending and upcoming coins
- [Browse the directory](${SITE_URL}/coins): search, filter by chain (solana, base, bnb) and sort by votes, trending, newest, oldest or name
- [Submit a coin](${SITE_URL}/submit): submit an existing coin or an upcoming launch for review
- [Sitemap](${SITE_URL}/sitemap.xml): every approved coin page

## Public read endpoints (JSON)

- GET ${SITE_URL}/api/coins: approved coins, optional chain, featured, trending and q query parameters
- GET ${SITE_URL}/api/token-data?address=: DexScreener market data for a contract address or a pump.fun URL
- GET ${SITE_URL}/api/news?q=: coin news and sentiment (empty unless the operator configured a news API)

## Source

- [GitHub repository](${REPO_URL}): Next.js 15 app router, libSQL (Turso) with Drizzle ORM, Tailwind CSS
`;

  return new Response(body, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
