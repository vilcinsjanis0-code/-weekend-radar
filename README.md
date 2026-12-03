# Weekend Radar — Telegram Mini App MVP

A mobile-first, Telegram-compatible prototype for curated weekend escapes from Riga, Vilnius and Tallinn.

## What works in this prototype
- Starting-city, budget and mood selectors
- Curated destination cards with indicative budget bands
- Expandable destination details
- Links to Booking.com accommodation search and GetYourGuide activity search
- Telegram WebApp SDK initialization when opened inside Telegram
- Responsive layout for mobile screens

## Important limitations
- This is a front-end MVP/prototype, not a deployed Telegram bot or production booking engine.
- No live airfare, hotel pricing, availability, account system, analytics, backend or affiliate tracking is connected.
- Budget bands are indicative planning estimates, not live quotes or researched current fares.
- Booking/GetYourGuide links are ordinary search links, not affiliate links. Apply and receive partner approval before adding tracking IDs.
- The current prototype uses curated sample destinations; do not present it as live personalized travel search.

## Preview locally
Open `index.html` in a browser. Internet access is required for remote photos and outbound partner pages.

## Connect to Telegram
1. Create a bot with `@BotFather`.
2. Host this folder on an HTTPS static host (e.g. Cloudflare Pages, Netlify or Vercel).
3. In BotFather, configure the bot's Main Mini App URL to the hosted `index.html` URL.
4. Test using the bot's Mini App button.
5. For production, implement a backend to validate Telegram `initData` server-side before trusting user identity.

Official docs: https://core.telegram.org/bots/webapps
