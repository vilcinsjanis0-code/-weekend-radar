import {getLocalLocation} from './local-activities.mjs';

const rigaPlaces = new Map(getLocalLocation('Riga').activities.map(place => [place.id, place]));
const market = rigaPlaces.get('local-riga-central-market');
const garden = rigaPlaces.get('local-riga-vermanes');
const museum = rigaPlaces.get('local-riga-national-museum-of-art');
const parks = 'https://www.liveriga.com/en/visit/what-to-see/sightseeing/parks-and-gardens/';

const routes = [
  {
    label: 'Food & river',
    title: 'Market to the river',
    summary: 'Browse the pavilions, take a look at the old warehouses, then finish beside the Daugava.',
    photo: market,
    duration: '1½–2½ hr',
    budget: '€0 before food',
    walking: '1.3 km',
    note: 'No admission planned. Coffee, snacks and lunch are optional and priced by the vendors.',
    stops: [
      {...market, plan: 'Start at the pavilions. Pick up something to eat if you like.'},
      {name: 'Spīķeri Quarter', link: 'https://www.spikeri.lv/en/spikeri-2/', walk: '340 m', plan: 'Walk through the brick warehouse quarter.'},
      {name: 'Daugava Promenade', link: `${parks}daugava-promenade`, walk: '930 m', plan: 'Follow the waterfront toward Akmens Bridge and pause for the river views.'},
    ],
  },
  {
    label: 'Family & outdoors',
    title: 'Two parks, one short walk',
    summary: 'A low-cost outing with two parks and a landmark in between. Take it at your own pace.',
    photo: garden,
    duration: '1–2 hr',
    budget: '€0',
    walking: '0.7 km',
    note: 'Outdoor stops only. Bring your own snacks to keep the outing free.',
    stops: [
      {...garden, plan: 'Start with a loop through the garden.'},
      {name: 'Freedom Monument', link: 'https://www.liveriga.com/en/3231-freedom-monument', walk: '620 m', plan: 'Pause in the square for a look at the monument.'},
      {name: 'Bastion Hill (Bastejkalns)', link: `${parks}bastion-hill`, walk: '70 m', plan: 'Finish with a stroll by the canal.'},
    ],
  },
  {
    label: 'Art & green space',
    title: 'An art break between parks',
    summary: 'Start outside, spend time with Latvian art, and end with a quiet canal-side walk.',
    photo: museum,
    duration: '2–3 hr',
    budget: '€7 per adult',
    walking: '0.9 km',
    note: 'Estimate covers the permanent exhibitions only. Check the museum for current ticket options.',
    stops: [
      {name: 'Esplanāde', link: `${parks}esplanade`, plan: 'Cross the park toward the museum.'},
      {...museum, walk: '240 m', plan: 'Visit the permanent galleries in the main building.'},
      {name: 'Kronvalda Park', link: `${parks}kronvalda-park`, walk: '620 m', plan: 'Wind down with a walk beside the canal.'},
    ],
  },
];

export function renderMiniRoutes(section, visible) {
  section.hidden = !visible;
  const grid = section.querySelector('.mini-route-grid');
  if (!visible || grid.childElementCount) return;
  grid.innerHTML = routes.map(route => `<article class="mini-route">
    <img class="mini-route-photo" src="${route.photo.img}" alt="${route.photo.name}" width="720" height="480" loading="lazy">
    <div class="mini-route-body">
      <p class="mini-route-label">${route.label}</p>
      <h3>${route.title}</h3>
      <p class="mini-route-summary">${route.summary}</p>
      <dl class="mini-route-meta">
        <div><dt>Est. time</dt><dd>${route.duration}</dd></div>
        <div><dt>Est. budget</dt><dd>${route.budget}</dd></div>
        <div><dt>Est. walk</dt><dd>${route.walking}</dd></div>
      </dl>
      <ol class="mini-route-stops">${route.stops.map(stop => `<li>
        ${stop.walk ? `<p class="mini-route-leg">~${stop.walk} from previous stop</p>` : ''}
        <a href="${stop.link}" target="_blank" rel="noopener noreferrer">${stop.name}</a>
        <p>${stop.plan}</p>
      </li>`).join('')}</ol>
      <p class="mini-route-note">${route.note}</p>
    </div>
  </article>`).join('');
}
