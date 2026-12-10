# Memescope Monday Directory

Memescope Monday Directory is a Next.js web app, backed by libSQL, where a community submits, upvotes and researches memecoins on Solana, Base and BNB Chain ahead of the weekly Memescope Monday (every Monday at 10:00 UTC).

**Hosted site:** the address this project was published at, `memescope.monday.directory`, returned no DNS answer when checked on 2026-12-10, so there is no working public instance to link to. Run it locally with the steps below or host your own copy.

## What it does

- Lists coins on Solana, Base and BNB Chain, either already launched or upcoming with a launch date and countdown.
- Search, chain filter, type filter (existing or upcoming) and sort (recommended, most upvoted, trending, newest, oldest, name).
- Accounts with email and password; one upvote per user per coin; a personal watchlist.
- A chat room on every coin page (messages up to 280 characters, refreshed every 4 seconds).
- Live market data from the DexScreener API: price, market cap, liquidity, 24 hour volume, 24 hour transaction counts and price change over 5 minutes, 1 hour, 6 hours and 24 hours, plus an embedded DexScreener chart.
- A Safety Score (grade A to F) and a Social Buzz score (Dead, Low, Moderate, Hot, Viral), both computed in [src/lib/scoring.ts](src/lib/scoring.ts).
- A submit form that can fill itself from a contract address or a pump.fun URL.
- Optional paid listing features: Expedited Review ($19), Trending Placement ($49), Bundle ($59), paid through NOWPayments (crypto) or Stripe (card).
- Optional news and sentiment per coin from a news API you configure.

## What it does not do

- It does not connect a wallet, sign transactions or trade. It only reads public market data.
- It has no moderation screen. New submissions are stored with status `pending`; approving one means updating its `status` in the database, which also happens when an Expedited Review payment completes.
- Scores are heuristics built from DexScreener data and listing metadata. They are not financial advice and not a security audit.

## Quick start

Requires Node.js 18.18 or newer (the minimum for Next.js 15) and npm.

```bash
git clone https://github.com/nirholas/memescope-monday-directory.git
cd memescope-monday-directory
npm install
npm run dev
```

The app runs at `http://localhost:3000`. With no environment variables it keeps a SQLite file at `data/memescope.db`, creates the tables on first use and, when the `coins` table is empty, inserts 7 placeholder coins from [src/lib/db/seed.ts](src/lib/db/seed.ts). Their contract addresses are not real. This seeding runs against any empty database, including a Turso one, so delete those rows before you go live.

Try the API once the server is up:

```bash
# approved coins on Solana
curl "http://localhost:3000/api/coins?chain=solana"

# DexScreener market data for a contract address (or a pump.fun URL)
curl "http://localhost:3000/api/token-data?address=<contract-address>"

# submit a coin (it is stored as pending)
curl -X POST http://localhost:3000/api/submit \
  -H "content-type: application/json" \
  -d '{"name":"Example","ticker":"$EXMPL","chain":"solana","contractAddress":"<contract-address>","description":"A short description.","category":"Meme","submitterEmail":"you@example.com"}'
```

`chain` is one of `solana`, `base`, `bnb`. `category` is one of Meme, Dog, Cat, AI, Gaming, DeFi, Culture, Celebrity, Political, Other. `description` is at most 500 characters.

## Configuration

Copy `.env.example` to `.env.local`. Every variable is optional for local development.

| Variable | Used for |
|----------|----------|
| `TURSO_DATABASE_URL` | libSQL database URL, for example `libsql://your-db.turso.io`. Defaults to the local file `file:data/memescope.db`. |
| `TURSO_AUTH_TOKEN` | Auth token for the Turso database. |
| `NEXT_PUBLIC_BASE_URL` | Public address of your deployment. Used for canonical links, Open Graph tags, `sitemap.xml`, `robots.txt`, `llms.txt` and payment return URLs. Defaults to `https://memescope.monday.directory`. |
| `NOWPAYMENTS_API_KEY`, `NOWPAYMENTS_IPN_SECRET` | Crypto payments through [NOWPayments](https://nowpayments.io), and verification of its callbacks. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Card payments through [Stripe](https://stripe.com), and verification of its webhook. |
| `CRYPTO_NEWS_API_URL` | Base URL of a news API that answers `GET /api/news?q=&limit=`, such as a [free-crypto-news](https://github.com/nirholas/free-crypto-news) instance. |

If both payment providers are configured, NOWPayments is used unless the request names Stripe. If neither is configured, checkout runs in demo mode and applies the paid feature without payment, so configure a provider before going public.

## Deploy

It is a standard Next.js server app. Build it and run it on any Node.js host, with `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` and `NEXT_PUBLIC_BASE_URL` set (the local SQLite file does not persist on hosts with an ephemeral disk):

```bash
npm run build
npm run start
```

Create a Turso database with the [Turso CLI](https://docs.turso.tech/cli): `turso db create memescope-monday`, then `turso db show memescope-monday --url` and `turso db tokens create memescope-monday`. The repository also has a `vercel.json` (region and function timeout for hosts that read it); the app does not need it.

## Scripts

```bash
npm run dev       # development server
npm run build     # production build
npm run start     # production server
npm run lint      # ESLint 9 flat config (eslint.config.mjs)
npx tsc --noEmit  # type check
```

There is no automated test suite.

## Stack

Next.js 15 (App Router) and React 19, TypeScript in strict mode, Tailwind CSS 3, [Drizzle ORM](https://orm.drizzle.team) over [libSQL](https://github.com/tursodatabase/libsql) (`@libsql/client`), `bcryptjs` for password hashes, cookie sessions (30 days, `httpOnly`).

## Project structure

```
src/app/            pages and route handlers (home, coins, coins/[slug], submit, login, register,
                    profile, watchlist, api/*), plus robots.ts, sitemap.ts and the llms.txt route
src/components/     coin cards, upvote and watchlist buttons, chart embed, market data, scores,
                    chat, news feed, countdowns, submit form, paid features
src/lib/db/         Drizzle schema (6 tables), connection and table creation, seed data
src/lib/            data queries, auth, DexScreener client, news client, scoring, payments, site constants
public/             og-image.jpg, the Open Graph image
```

Tables: `users`, `sessions`, `coins`, `votes`, `watchlist`, `chat_messages`, created with `CREATE TABLE IF NOT EXISTS` plus 12 indexes (two of them unique) on first use.

## API routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | No | Create an account and start a session |
| POST | `/api/auth/login` | No | Sign in |
| POST | `/api/auth/logout` | Session | Sign out |
| GET | `/api/auth/me` | Session | Current user |
| GET | `/api/coins` | No | Approved coins. Query: `chain`, `featured=true`, `trending=true`, `q` |
| POST | `/api/coins/[slug]/upvote` | Session | Upvote a coin (once per user) |
| GET | `/api/coins/[slug]/chat` | No | Chat messages, optional `after` timestamp |
| POST | `/api/coins/[slug]/chat` | No | Post a message (uses your username when signed in, otherwise `author` or `Anon`) |
| POST | `/api/submit` | No | Submit a coin for review |
| GET | `/api/checkout` | No | Which payment providers are configured |
| POST | `/api/checkout` | No | Start a paid feature checkout (`coinSlug`, `feature`, optional `provider`, `payCurrency`) |
| POST | `/api/webhooks/nowpayments` | Signature | NOWPayments callback (rejected without a valid `x-nowpayments-sig`) |
| POST | `/api/webhooks/stripe` | Signature | Stripe webhook (`checkout.session.completed`) |
| GET | `/api/watchlist` | Session | The signed-in user's watchlist |
| POST | `/api/watchlist` | Session | Add, or remove with `action: "remove"` |
| GET | `/api/watchlist/check` | Session | Whether a coin is on the watchlist |
| GET | `/api/news?q=` | No | News and sentiment for a query (empty list when no news API is configured) |
| GET | `/api/token-data?address=` | No | DexScreener market data for an address or pump.fun URL |

## FAQ

### What is Memescope Monday?

According to the site's own FAQ, it is a community event every Monday at 10:00 UTC where traders use the Memescope feature in the Phantom wallet to discover early memecoins together. This project is the directory around it: a place to list the coins people find, upvote them and look at their market data.

### Which chains are supported?

Solana, Base and BNB Chain. They map to the DexScreener chain ids `solana`, `base` and `bsc`. Other chains are rejected by the submit route.

### How do I add a coin?

Use the submit page or `POST /api/submit` with a name, ticker, chain, contract address, description, category and contact email. You can submit an already launched coin or an upcoming one with a launch date. A submission starts as `pending` and is not listed until its status is changed to `approved` or `featured`.

### How is the Safety Score calculated?

Six weighted factors: Liquidity 25%, Trading Activity 20%, Social Presence 20%, Buy/Sell Ratio 15%, Pair Age 10% and Community Votes 10%. The weighted total maps to a grade: A at 80 or more, B at 65, C at 45, D at 25, F below that. Coins with no DexScreener data score low on the on-chain factors. It is a heuristic, not an audit.

### Do I need a database server?

No. Without `TURSO_DATABASE_URL` it uses a local SQLite file at `data/memescope.db` through libSQL. For a hosted deployment point `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` at a Turso database.

### How do the paid features work?

Expedited Review costs $19 (sets the coin to approved), Trending Placement costs $49 (marks it trending) and the Bundle costs $59 (both). Payment goes through NOWPayments or Stripe when configured, and the provider's callback applies the feature. The checkout page text promises review within 1 hour and 24 hours of trending, but the code applies the feature when the payment callback arrives and does not expire it.

### Why is the news panel empty?

News comes from the API at `CRYPTO_NEWS_API_URL`. If it is unset or does not answer, the panel shows an empty state instead of articles.

### Can I reuse this code?

Not without permission. The [LICENSE](LICENSE) is proprietary, all rights reserved. Contact the repository owner through GitHub for terms.

## License

All rights reserved. See [LICENSE](LICENSE).

<!-- nirholas:watermark -->

---

<p align="center">
  Built by <a href="https://github.com/nirholas"><b>nirholas</b></a> · <a href="https://x.com/nichxbt">@nichxbt</a> · <a href="https://github.com/nirholas">github.com/nirholas</a>
</p>

<!-- /nirholas:watermark -->
