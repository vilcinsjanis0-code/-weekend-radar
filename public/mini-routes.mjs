import {getLocalLocation} from './local-activities.mjs';

const rigaPlaces = new Map(getLocalLocation('Riga').activities.map(place => [place.id, place]));
const market = rigaPlaces.get('local-riga-central-market');
const garden = rigaPlaces.get('local-riga-vermanes');
const museum = rigaPlaces.get('local-riga-national-museum-of-art');
const routes = [
  {
    label: 'Food & river',
    title: 'Market to the river',
    summary: 'Browse the pavilions, take a look at the old warehouses, then finish beside the Daugava.',
    photo: {img: '/images/riga/route-spikeri-quarter.webp', alt: 'Brick warehouses in the Spīķeri Quarter, seen from above'},
    duration: '1½–2½ hr',
    budget: '€0 before food',
    walking: '1.3 km',
    note: 'No admission planned. Coffee, snacks and lunch are optional and priced by the vendors.',
    stops: [
      {name: market.name, pin: '56.944255,24.116737', plan: 'Start at the pavilions. Pick up something to eat if you like.'},
      {name: 'Spīķeri Quarter', pin: '56.942337,24.115198', walk: '340 m', plan: 'Walk through the brick warehouse quarter.'},
      {name: 'Daugava Promenade', pin: '56.946699,24.103431', walk: '930 m', plan: 'Follow the waterfront toward Akmens Bridge and pause for the river views.'},
    ],
  },
  {
    label: 'Family & outdoors',
    title: 'Two parks, one short walk',
    summary: 'A low-cost outing with two parks and a landmark in between. Take it at your own pace.',
    photo: {img: '/images/riga/route-bastion-hill.webp', alt: 'Snow-covered paths and trees at Bastion Hill'},
    duration: '1–2 hr',
    budget: '€0',
    walking: '0.7 km',
    note: 'Outdoor stops only. Bring your own snacks to keep the outing free.',
    stops: [
      {name: garden.name, pin: '56.951481,24.118981', plan: 'Start with a loop through the garden.'},
      {name: 'Freedom Monument', pin: '56.951491,24.110724', walk: '620 m', plan: 'Pause in the square for a look at the monument.'},
      {name: 'Bastion Hill (Bastejkalns)', pin: '56.951987,24.110763', walk: '70 m', plan: 'Finish with a stroll by the canal.'},
    ],
  },
  {
    label: 'Art & green space',
    title: 'An art break between parks',
    summary: 'Start outside, spend time with Latvian art, and end with a quiet canal-side walk.',
    photo: {img: '/images/riga/route-museum-interior.webp', alt: 'Arched gallery inside the Latvian National Museum of Art'},
    duration: '2–3 hr',
    budget: '€7 per adult',
    walking: '0.9 km',
    note: 'Estimate covers the permanent exhibitions only. Check the museum for current ticket options.',
    stops: [
      {name: 'Esplanāde', pin: '56.954828,24.114389', plan: 'Cross the park toward the museum.'},
      {name: museum.name, pin: '56.955775,24.113123', walk: '240 m', plan: 'Visit the permanent galleries in the main building.'},
      {name: 'Kronvalda Park', pin: '56.956676,24.105077', walk: '620 m', plan: 'Wind down with a walk beside the canal.'},
    ],
  },
];

function googleMapsUrl(action, params) {
  const query = new URLSearchParams({api: '1', ...params});
  return `https://www.google.com/maps/${action}/?${query}`.replaceAll('&', '&amp;');
}

function walkingDirections(stops) {
  const pins = stops.map(stop => stop.pin);
  return googleMapsUrl('dir', {
    origin: pins[0],
    waypoints: pins.slice(1, -1).join('|'),
    destination: pins.at(-1),
    travelmode: 'walking',
  });
}

export function renderMiniRoutes(section, visible) {
  section.hidden = !visible;
  const grid = section.querySelector('.mini-route-grid');
  if (!visible || grid.childElementCount) return;
  grid.innerHTML = routes.map(route => `<article class="mini-route">
    <img class="mini-route-photo" src="${route.photo.img}" alt="${route.photo.alt}" width="720" height="320" loading="lazy">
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
        <a href="${googleMapsUrl('search', {query: stop.pin})}" target="_blank" rel="noopener noreferrer">${stop.name}</a>
        <p>${stop.plan}</p>
      </li>`).join('')}</ol>
      <p class="mini-route-note">${route.note}</p>
      <a class="mini-route-directions" href="${walkingDirections(route.stops)}" target="_blank" rel="noopener noreferrer">Open full route in Google Maps</a>
    </div>
  </article>`).join('');
}
