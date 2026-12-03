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

## Connect to Telegram
1. Create a bot with `@BotFather`.
2. Host this folder on an HTTPS static host (e.g. Cloudflare Pages, Netlify or Vercel).
3. In BotFather, configure the bot's Main Mini App URL to the hosted `index.html` URL.
4. Test using the bot's Mini App button.
5. For production, implement a backend to validate Telegram `initData` server-side before trusting user identity.

Official docs: https://core.telegram.org/bots/webapps
