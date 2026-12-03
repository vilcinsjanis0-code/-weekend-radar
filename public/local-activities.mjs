export const localMoods = [
  ['any', 'Surprise Me'], ['food', 'Food & Markets'], ['culture', 'Art & Culture'],
  ['nature', 'Parks & Outdoors'], ['events', 'Events']
];

export const localActivities = [
  {
    id: 'local-riga-vermanes',
    name: 'Vērmanes Garden', city: 'Riga', vibe: 'nature', tag: 'Public park', free: true,
    img: '/images/riga/vermanes-garden.webp',
    desc: 'Take a quiet walk through a park in central Riga.',
    why: 'An outdoor idea for a flexible weekend. Check the city guide for visitor information.',
    link: 'https://www.liveriga.com/en/visit/what-to-see/sightseeing/parks-and-gardens/vermanes-garden-park'
  },
  {
    id: 'local-riga-lucavsala', name: 'Lucavsala', city: 'Riga', vibe: 'nature', tag: 'Outdoors', free: true,
    img: '/images/riga/lucavsala.webp',
    desc: 'Spend some time outdoors on a Daugava island within Riga.',
    why: 'Look for the public recreation area in the city guide. Check local conditions before heading out.',
    link: 'https://www.liveriga.com/en/visit/what-to-see/sightseeing/parks-and-gardens/lucavsala-island'
  },
  {
    id: 'local-riga-central-market', name: 'Riga Central Market', city: 'Riga', vibe: 'food', tag: 'Food market',
    img: '/images/riga/riga-central-market.webp',
    desc: 'Browse the market pavilions and discover Latvian food.',
    why: 'Check the market page for hours. Food and other purchases are not included.',
    link: 'https://www.liveriga.com/en/visit/what-to-see/top-sights/riga-central-market'
  },
  {
    id: 'local-riga-national-museum-of-art', name: 'Latvian National Museum of Art', city: 'Riga', vibe: 'culture', tag: 'Art museum',
    img: '/images/riga/latvian-national-museum-of-art.webp',
    desc: 'Make time for Latvian art in the museum’s main building.',
    why: 'Check the museum for current exhibitions, hours, and admission.',
    link: 'https://lnmm.gov.lv/en/latvian-national-museum-of-art/visit/lnma-tickets'
  },
  {
    id: 'local-riga-kalnciema-christmas-market-2026', name: 'Kalnciema Quarter Christmas Market', city: 'Riga', vibe: 'events', tag: 'Seasonal market', free: true,
    img: '/images/riga/kalnciema-quarter-market.webp',
    dates: ['2026-12-05', '2026-12-12', '2026-12-19', '2026-12-26'],
    desc: 'Explore the seasonal market on Kalnciema iela.',
    why: 'The city calendar lists free entrance. Food and purchases cost extra; check the calendar for changes.',
    link: 'https://www.liveriga.com/en/visit/events/markets-1/christmas-market-at-kalnciema-quarter'
  }
];

const rigaDate = new Intl.DateTimeFormat('en', {timeZone: 'Europe/Riga', year: 'numeric', month: '2-digit', day: '2-digit'});

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

export function findLocalActivities({origin, budget, when, vibe}, now = new Date()) {
  const {year, month, day} = Object.fromEntries(rigaDate.formatToParts(now).map(part => [part.type, part.value]));
  const today = new Date(`${year}-${month}-${day}T00:00:00Z`);
  const firstFriday = new Date(today);
  firstFriday.setUTCDate(today.getUTCDate() + (5 - today.getUTCDay() + 7) % 7);
  const sunday = new Date(firstFriday);
  sunday.setUTCDate(firstFriday.getUTCDate() + 2);
  const todayKey = dateKey(today);
  const fridayKey = dateKey(firstFriday);
  const sundayKey = dateKey(sunday);

  return localActivities.filter(activity => {
    if (activity.city !== origin || (vibe !== 'any' && activity.vibe !== vibe)) return false;
    if (budget === '0' && !activity.free) return false;
    if (!activity.dates) return true;
    return activity.dates.some(date => {
      if (date < todayKey) return false;
      if (when === 'soon') return date >= fridayKey && date <= sundayKey;
      if (when === 'month') return date.startsWith(`${year}-${month}-`) && [0, 5, 6].includes(new Date(date).getUTCDay());
      return when === 'flex';
    });
  });
}
