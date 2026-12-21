import {findTrips, trips} from './destinations.mjs';
import {findLocalActivities, getLocalLocation, localActivities, localLocationOptions, localMoods} from './local-activities.mjs';
import {renderMiniRoutes} from './mini-routes.mjs';

const search = document.getElementById('search');
const results = document.getElementById('results');
const resultTitle = document.getElementById('resultTitle');
const count = document.getElementById('count');
const chips = document.getElementById('chips');
const grid = document.getElementById('grid');
const miniRoutes = document.getElementById('mini-routes');
const empty = document.getElementById('empty');
const toast = document.getElementById('toast');
const modes = document.getElementById('modes');
const allChip = chips.querySelector('[data-filter="any"]');
const savedChip = chips.querySelector('[data-filter="saved"]');
const escapeChips = [...chips.children].filter(chip => chip !== allChip && chip !== savedChip);
const localChips = localMoods.slice(1).map(([value, label]) => {
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'chip';
  chip.dataset.filter = value;
  chip.textContent = label;
  return chip;
});
const filterNames = ['origin', 'budget', 'when', 'vibe'];
const escapeOptions = Object.fromEntries(filterNames.map(name =>
  [name, Array.from(search.elements[name].options, option => [option.value, option.textContent])]));
const localOptions = {...escapeOptions, origin: localLocationOptions, budget: [['any', 'Any budget'], ['0', 'Free admission']], vibe: localMoods};
const offerCategories = [['stay', 'Where to stay'], ['activity', 'Things to do']];
const remembered = {escape: selectedFilters(), local: {origin: localLocationOptions[0]?.[0] ?? '', budget: 'any', when: 'soon', vibe: 'any'}};
const listings = [...trips, ...localActivities];
const dateLabel = new Intl.DateTimeFormat('en-GB', {timeZone: 'UTC', dateStyle: 'medium'});
const favorites = new Set();
const api = '/api/favorites';
let mode = 'escape';
let applied = null;
let viewingSaved = false;
let favoritesRequest;
let favoritesLoaded = false;
let favoritesError = false;
let saving = false;
let toastTimer;

function selectedFilters() {
  return Object.fromEntries(filterNames.map(name => [name, search.elements[name].value]));
}

function configureMode(next, overrides = {}) {
  mode = next;
  const local = mode === 'local';
  const options = local ? localOptions : escapeOptions;
  for (const name of filterNames) {
    const select = search.elements[name];
    select.replaceChildren(...options[name].map(([value, label]) => new Option(label, value)));
    const override = overrides[name];
    select.value = options[name].some(([value]) => value === override) ? override : remembered[mode][name];
  }
  search.querySelector('label[for="origin"]').textContent = local ? 'Spending the weekend in' : 'Departing from';
  search.querySelector('label[for="budget"]').textContent = local ? 'Budget' : 'Total budget / person';
  allChip.textContent = local ? 'All ideas' : 'All escapes';
  chips.setAttribute('aria-label', local ? 'Show local ideas' : 'Show escapes');
  chips.replaceChildren(allChip, savedChip, ...(local ? localChips : escapeChips));
  for (const button of modes.querySelectorAll('[data-mode]')) {
    const active = button.dataset.mode === mode;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
}

function applyFilters() {
  applied = selectedFilters();
  viewingSaved = false;
  const url = new URL(location.href);
  url.searchParams.set('mode', mode);
  for (const name of filterNames) url.searchParams.set(name, applied[name]);
  history.replaceState(history.state, '', url);
  render();
}

function renderCard(trip, range) {
  const local = !trip.routes;
  const locationLabel = local ? trip.city : `${trip.country} · ${trip.duration}`;
  const cost = local ? (trip.free ? 'Free' : 'Check listing') : `€${range[0]}–${range[1]}`;
  const photo = trip.img ? ` style="background-image:url('${trip.img}')"` : '';
  const dates = trip.dates ? `<p class="detailcopy">Listed dates: ${trip.dates.map(date => dateLabel.format(new Date(date))).join(', ')}</p>` : '';
  const detailsAction = local ? `<div class="actions"><a class="stay" href="${trip.link}" target="_blank" rel="noopener">Check details ↗</a></div>` :
    `<p class="affiliate-status" role="status"></p><div class="affiliate-offers" data-catalog-id="${trip.id}"></div>`;
  return `<article class="trip">
    <div class="trip-summary">
      <div class="photo"${photo}>
        <span class="tag">${trip.tag}</span>
        <button type="button" class="heart" aria-label="Favorite ${trip.name}" data-save="${trip.id}"></button>
      </div>
      <div class="tripbody">
        <h3>${trip.name}</h3><div class="country">${locationLabel}</div>
        <p class="desc">${trip.desc}</p>
        <div class="meta"><span>${local ? 'Admission' : 'Est. per person'}</span><span class="price">${cost}</span></div>
        <button type="button" class="more" data-more="${local ? 'idea' : 'escape'}" aria-label="Explore ${trip.name}" aria-expanded="false" aria-controls="d-${trip.id}">Explore this ${local ? 'idea' : 'escape'} +</button>
      </div>
    </div>
    <div class="details" id="d-${trip.id}" hidden>
      <p class="detailcopy">${trip.why}</p>
      ${dates}${detailsAction}
    </div>
  </article>`;
}

async function loadAffiliateOffers(container) {
  if (container.getAttribute('aria-busy') === 'true') return;
  const status = container.previousElementSibling;
  container.setAttribute('aria-busy', 'true');
  container.replaceChildren();
  status.textContent = 'Loading partner offers…';

  try {
    const catalogId = encodeURIComponent(container.dataset.catalogId);
    const response = await fetch(`/api/affiliate/offers/city_escape_destination/${catalogId}`);
    if (!response.ok) throw new Error('Affiliate offers unavailable');
    const {offers} = await response.json();

    for (const [category, title] of offerCategories) {
      const matching = offers.filter(offer => offer.category === category);
      if (!matching.length) continue;

      const section = document.createElement('section');
      const heading = document.createElement('h4');
      heading.textContent = title;
      const list = document.createElement('ul');
      for (const {placementId, label, partnerName} of matching) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `/api/affiliate/click/${encodeURIComponent(placementId)}`;
        link.target = '_blank';
        link.rel = 'sponsored noopener';
        const partner = document.createElement('span');
        partner.textContent = partnerName;
        link.append(document.createTextNode(label), partner);
        item.append(link);
        list.append(item);
      }
      section.append(heading, list);
      container.append(section);
    }
    status.textContent = '';
  } catch {
    status.textContent = 'Partner offers couldn’t load.';
  } finally {
    container.removeAttribute('aria-busy');
  }
}

function updateHearts() {
  for (const button of grid.querySelectorAll('[data-save]')) {
    const saved = favorites.has(button.dataset.save);
    button.textContent = saved ? '♥' : '♡';
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-disabled', String(saving));
  }
}

function render() {
  const active = viewingSaved ? 'saved' : applied?.vibe || 'any';
  for (const chip of chips.querySelectorAll('[data-filter]')) {
    const pressed = chip.dataset.filter === active;
    chip.classList.toggle('active', pressed);
    chip.setAttribute('aria-pressed', String(pressed));
  }

  const filters = viewingSaved ? null : applied;
  const local = mode === 'local';
  const localLocation = local && filters ? getLocalLocation(filters.origin) : null;
  const shown = viewingSaved ? listings.filter(listing => favorites.has(listing.id)) :
    local ? findLocalActivities(filters) : filters ? findTrips({...filters, budget: Number(filters.budget)}) : trips;
  resultTitle.textContent = viewingSaved ? 'Your favorites' : localLocation ? `Things to do in ${localLocation.name}` : local ? 'Local Weekend' :
    filters ? `Escapes from ${filters.origin}` : 'Escapes worth the trip';
  count.textContent = viewingSaved && !favoritesLoaded ? '' : `${shown.length} ${viewingSaved ? 'saved' : filters ? 'matching' : 'curated'} ${shown.length === 1 ? 'idea' : 'ideas'}`;
  grid.innerHTML = shown.map(trip => renderCard(trip, trip.routes && (filters ? trip.routes[filters.origin] : Object.values(trip.routes)[0]))).join('');
  renderMiniRoutes(miniRoutes, local && filters?.origin === 'Riga');
  updateHearts();
  empty.hidden = shown.length !== 0;
  empty.textContent = shown.length ? '' : viewingSaved ? savedMessage() : local ?
    localLocation?.activities.length ? 'No local ideas match yet. Try any budget, flexible dates, or another mood.' :
      'No local ideas are listed for this location yet.' :
    'No escapes match this combination yet. Try a higher budget, flexible dates, a different mood, or another starting city.';
}

function savedMessage() {
  if (favoritesError) return 'Favorites couldn’t load. Select Favorites again to retry.';
  if (!favoritesLoaded) return 'Loading your favorites…';
  return 'No favorites yet. Tap a heart on any idea to save it here.';
}

function notify(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
}

function loadFavorites() {
  if (favoritesLoaded) return Promise.resolve(true);
  if (favoritesRequest) return favoritesRequest;
  favoritesError = false;
  favoritesRequest = (async () => {
    try {
      const response = await fetch(api);
      if (!response.ok) throw new Error('Favorites unavailable');
      const {ids} = await response.json();
      for (const id of ids) favorites.add(id);
      favoritesLoaded = true;
    } catch {
      favoritesError = true;
    } finally {
      favoritesRequest = null;
      if (viewingSaved) render();
      else updateHearts();
    }
    return favoritesLoaded;
  })();
  return favoritesRequest;
}

async function toggleFavorite(button) {
  if (saving) return;
  const id = button.dataset.save;
  saving = true;
  updateHearts();
  try {
    if (!await loadFavorites()) throw new Error('Favorites unavailable');
    const saved = !favorites.has(id);
    const response = await fetch(api, {
      method: 'PUT',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({id, saved})
    });
    if (!response.ok) throw new Error('Favorite not saved');
    if (saved) favorites.add(id);
    else favorites.delete(id);
    if (viewingSaved) {
      const focused = document.activeElement === button;
      render();
      if (focused) (grid.querySelector('[data-save]') || savedChip).focus();
    }
    notify(saved ? 'Saved to your favorites' : 'Removed from your favorites');
  } catch {
    notify('Couldn’t update your favorites. Please try again.');
  } finally {
    saving = false;
    updateHearts();
  }
}

modes.addEventListener('click', event => {
  const button = event.target.closest('[data-mode]');
  if (!button || (button.dataset.mode === mode && !viewingSaved)) return;
  remembered[mode] = selectedFilters();
  configureMode(button.dataset.mode);
  applyFilters();
});

search.addEventListener('submit', event => {
  event.preventDefault();
  applyFilters();
  resultTitle.focus({preventScroll: true});
  results.scrollIntoView({block: 'start'});
});

chips.addEventListener('click', event => {
  const chip = event.target.closest('[data-filter]');
  if (!chip) return;
  const filter = chip.dataset.filter;
  viewingSaved = filter === 'saved';
  if (viewingSaved) {
    void loadFavorites();
    render();
  } else {
    search.elements.vibe.value = filter;
    applyFilters();
  }
});

grid.addEventListener('click', event => {
  const heart = event.target.closest('[data-save]');
  if (heart) {
    void toggleFavorite(heart);
    return;
  }
  const more = event.target.closest('[data-more]');
  if (!more) return;
  const details = document.getElementById(more.getAttribute('aria-controls'));
  const expanded = details.hidden;
  details.hidden = !expanded;
  details.classList.toggle('open', expanded);
  more.setAttribute('aria-expanded', String(expanded));
  more.textContent = expanded ? 'Show less −' : `Explore this ${more.dataset.more} +`;
  const destination = more.closest('.trip').querySelector('h3').textContent;
  more.setAttribute('aria-label', expanded ? `Show less about ${destination}` : `Explore ${destination}`);
  const affiliateOffers = details.querySelector('.affiliate-offers');
  if (expanded && affiliateOffers) void loadAffiliateOffers(affiliateOffers);
});

function initializeTelegram() {
  const app = window.Telegram?.WebApp;
  if (!app) return;
  app.ready();
  app.expand();
  try {
    app.setHeaderColor('#101a2b');
    app.setBackgroundColor('#f5f7fb');
  } catch {}
}

const savedSearch = new URLSearchParams(location.search);
const savedMode = savedSearch.get('mode');
if (Object.hasOwn(remembered, savedMode)) {
  configureMode(savedMode, Object.fromEntries(savedSearch));
  applied = selectedFilters();
}
render();
void loadFavorites();
if (window.Telegram?.WebApp) initializeTelegram();
else document.getElementById('telegram-sdk').addEventListener('load', initializeTelegram, {once: true});
