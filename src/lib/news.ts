export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  sentiment?: 'positive' | 'negative' | 'neutral' | null;
  imageUrl?: string | null;
}

// Loose shape of one article from the configurable news API (field names vary by provider).
interface RawNewsArticle {
  title: string;
  description?: string;
  summary?: string;
  url?: string;
  link?: string;
  source?: string | { name?: string };
  publishedAt?: string;
  pubDate?: string;
  date?: string;
  sentiment?: NewsArticle['sentiment'];
  imageUrl?: string;
  image?: string;
  urlToImage?: string;
}

// Configurable news API endpoint (compatible with free-crypto-news format)
const NEWS_API_URL = process.env.CRYPTO_NEWS_API_URL || '';

export async function fetchCoinNews(query: string, limit = 10): Promise<NewsArticle[]> {
  // If a crypto news API is configured (e.g., free-crypto-news instance)
  if (NEWS_API_URL) {
    try {
      const res = await fetch(
        `${NEWS_API_URL}/api/news?q=${encodeURIComponent(query)}&limit=${limit}`,
        { next: { revalidate: 300 } } // cache 5 minutes
      );
      if (res.ok) {
        const data = await res.json();
        return (data.articles ?? data.data ?? []).slice(0, limit).map((a: RawNewsArticle) => ({
          title: a.title,
          description: a.description || a.summary || '',
          url: a.url || a.link,
          source: (typeof a.source === 'string' ? a.source : a.source?.name) || 'Unknown',
          publishedAt: a.publishedAt || a.pubDate || a.date || new Date().toISOString(),
          sentiment: a.sentiment || null,
          imageUrl: a.imageUrl || a.image || a.urlToImage || null,
        }));
      }
    } catch {
      // the news API is optional: fall through to the empty list
    }
  }

  // No news API configured, or it did not answer: say so with an empty list.
  // The news panel shows an empty state that explains how to configure one.
  return [];
}

export function analyzeSentiment(articles: NewsArticle[]): {
  score: number; // -1 to 1
  label: 'Bearish' | 'Neutral' | 'Bullish' | 'Very Bullish' | 'Very Bearish';
  articleCount: number;
} {
  if (articles.length === 0) {
    return { score: 0, label: 'Neutral', articleCount: 0 };
  }

  const sentimentMap = { positive: 1, neutral: 0, negative: -1 };
  const total = articles.reduce((sum, a) => sum + (sentimentMap[a.sentiment ?? 'neutral'] ?? 0), 0);
  const score = total / articles.length;

  let label: 'Bearish' | 'Neutral' | 'Bullish' | 'Very Bullish' | 'Very Bearish';
  if (score > 0.5) label = 'Very Bullish';
  else if (score > 0.15) label = 'Bullish';
  else if (score > -0.15) label = 'Neutral';
  else if (score > -0.5) label = 'Bearish';
  else label = 'Very Bearish';

  return { score, label, articleCount: articles.length };
}
