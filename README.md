# Weekend Radar — Telegram Mini App MVP

A mobile-first, Telegram-compatible prototype for curated weekend escapes from Riga, Vilnius and Tallinn.

## What works in this prototype
- **City Escape:** Departure-city, budget, date and mood filters over the existing destination catalog
- **Local Weekend:** Riga ideas with admission, date and mood filters and links to official sources
- Curated destination cards with indicative budget bands
- Clickable destination cards with expandable details and a favorites list saved to this browser
- Links to Booking.com accommodation search and GetYourGuide activity search
- Telegram WebApp SDK initialization when opened inside Telegram
- Responsive layout for mobile screens

## Important limitations
- This is a front-end MVP/prototype, not a deployed Telegram bot or production booking engine.
- No live airfare, hotel pricing, availability, account system, analytics or affiliate tracking is connected.
- Search uses curated routes, budget ranges, suggested seasons and planning lead times. A trip matches the budget only if the high end of its route's estimated total cost per person fits; weekend presets use upcoming Friday start dates. These are not live quotes, schedules, or availability.
- Riga listings show free admission only when supported; other listings refer visitors to the source. Dated events use published dates in Riga time, while undated ideas do not imply that a venue is open. Applied filters and mode are kept in the page URL so a refresh reopens the same search.
- Booking/GetYourGuide links are ordinary search links, not affiliate links. Apply and receive partner approval before adding tracking IDs.
- The current prototype uses curated sample destinations; do not present it as live personalized travel search.

## Preview locally
Run `npm install` and `netlify dev --port 8889` on Node.js 24 or newer. Search runs entirely in the browser, with no travel APIs. Favorites use Netlify Database and a browser cookie, without needing an account. Favorites require the database schema, which Netlify applies automatically on deploy. Internet access is required for the existing remote photos and outbound partner pages.

## Affiliate database foundation

The affiliate migrations add the schema and six City Escape registry entries. They do not create partners, offers, placements, or clicks. Netlify applies the schema migration before the registry seed. The seed leaves existing registry rows unchanged, including retired targets. For subsequent changes, keep the static destination IDs and registry in sync and add a new migration without editing an applied one.

Affiliate writers and redirects follow these rules:

- Normalize approved hosts by trimming outer ASCII spaces, lowercasing, validating DNS labels (ASCII or valid Punycode), and deduplicating and sorting. Reject empty entries, IPs and alternate numeric IP forms, wildcards, trailing dots, ports, user info, and non-host text. Parse outbound URLs with the WHATWG URL parser, allowing only absolute HTTPS with an omitted port or literal `:443`. Reject raw whitespace, control characters and backslashes, and reject user info or escapes in the authority. Require the parsed hostname to round-trip to the normalized authority host and match an approved hostname exactly. Database checks guard stored shape; they do not perform runtime URL parsing or authorize a host across tables.
- Require category `stay`, `activity`, or `transport` and source `manual` or `api`; a supplied external ID is opaque and case-sensitive, with no blank values, controls, or leading/trailing whitespace. Require an explicit offset or `Z` when accepting timestamp input. Resolve offer eligibility at one server time with an inclusive start and exclusive end; a null endpoint is unbounded. Outside the window, do not redirect or record a click.
- Count only eligible `GET` redirects; skip known crawlers, prefetch and prerender traffic. For a hard cap of 60 clicks per placement per rolling minute, lock the placement row with `SELECT ... FOR UPDATE` in a `READ COMMITTED` transaction. After acquiring the lock, use a separate statement to capture the current database time and count up to 60 recent rows using `(placement_id, clicked_at)`. Insert with that same timestamp only below the cap, then commit. All click writers must take the same lock; a count and insert outside one transaction is not a hard cap. Do not record personal identifiers.

`GET /api/affiliate/click/:placementId` resolves a placement UUID and returns a non-cacheable `302` to the exact approved URL. `HEAD` returns the same redirect without recording a click. Missing, inactive, out-of-window, or unsafe placements return `404` with no `Location`; an unavailable lookup returns `503`. The click cap limits records, not redirects, and a logging failure does not block a valid redirect. Bot and prefetch filtering uses request headers as signals, not as proof of a human visit. This endpoint does not add affiliate links to the UI or create any partners, offers, or placements.

For the planned 90-day retention policy, run a daily maintenance job that fixes a cutoff at database time minus `interval '2160 hours'`. In each short transaction, select up to 1,000 older event IDs ordered by `clicked_at`, then delete only those IDs. Use the time index, commit each batch, and stop when a batch is empty or the job's time budget is reached. Record only aggregate deletion counts and alert on purge failures. No retention scheduler is implemented in this phase.

## Connect to Telegram
1. Create a bot with `@BotFather`.
2. Host this folder on an HTTPS static host (e.g. Cloudflare Pages, Netlify or Vercel).
3. In BotFather, configure the bot's Main Mini App URL to the hosted `index.html` URL.
4. Test using the bot's Mini App button.
5. For production, implement a backend to validate Telegram `initData` server-side before trusting user identity.

Official docs: https://core.telegram.org/bots/webapps
