import {findTrips, trips} from './destinations.mjs';

const search = document.getElementById('search');
const results = document.getElementById('results');
const resultTitle = document.getElementById('resultTitle');
const count = document.getElementById('count');
const chips = document.getElementById('chips');
const grid = document.getElementById('grid');
const empty = document.getElementById('empty');
const toast = document.getElementById('toast');
const savedChip = chips.querySelector('[data-filter="saved"]');
const favorites = new Set();
const api = '/api/favorites';
let applied = null;
let viewingSaved = false;
let favoritesRequest;
let favoritesLoaded = false;
let favoritesError = false;
let saving = false;
let toastTimer;

function selectedFilters() {
  const values = new FormData(search);
  return {
    origin: values.get('origin'),
    budget: Number(values.get('budget')),
    when: values.get('when'),
    vibe: values.get('vibe')
  };
}

function renderCard(trip, [min, max]) {
  return `<article class="trip">
    <div class="trip-summary">
      <div class="photo" style="background-image:url('${trip.img}')">
        <span class="tag">${trip.tag}</span>
        <button type="button" class="heart" aria-label="Favorite ${trip.name}" data-save="${trip.id}"></button>
      </div>
      <div class="tripbody">
        <h3>${trip.name}</h3><div class="country">${trip.country} · ${trip.duration}</div>
        <p class="desc">${trip.desc}</p>
        <div class="meta"><span>Est. per person</span><span class="price">€${min}–${max}</span></div>
        <button type="button" class="more" data-more aria-label="Explore ${trip.name}" aria-expanded="false" aria-controls="d-${trip.id}">Explore this escape +</button>
      </div>
    </div>
    <div class="details" id="d-${trip.id}" hidden>
      <p class="detailcopy">${trip.why}</p>
      <div class="actions"><a class="stay" href="${trip.stay}" target="_blank" rel="noopener">Find stays ↗</a><a class="things" href="${trip.things}" target="_blank" rel="noopener">Things to do ↗</a></div>
    </div>
  </article>`;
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
  const shown = viewingSaved ? trips.filter(trip => favorites.has(trip.id)) : filters ? findTrips(filters) : trips;
  resultTitle.textContent = viewingSaved ? 'Your favorite escapes' : filters ? `Escapes from ${filters.origin}` : 'Escapes worth the trip';
  count.textContent = viewingSaved && !favoritesLoaded ? '' : `${shown.length} ${viewingSaved ? 'saved' : filters ? 'matching' : 'curated'} ${shown.length === 1 ? 'idea' : 'ideas'}`;
  grid.innerHTML = shown.map(trip => renderCard(trip, filters ? trip.routes[filters.origin] : Object.values(trip.routes)[0])).join('');
  updateHearts();
  empty.hidden = shown.length !== 0;
  empty.textContent = shown.length ? '' : viewingSaved ? savedMessage() : 'No escapes match this combination yet. Try a higher budget, flexible dates, a different mood, or another starting city.';
}

function savedMessage() {
  if (favoritesError) return 'Favorites couldn’t load. Select Favorites again to retry.';
  if (!favoritesLoaded) return 'Loading your favorite escapes…';
  return 'No favorites yet. Tap a heart on an escape to save it here.';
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

search.addEventListener('submit', event => {
  event.preventDefault();
  applied = selectedFilters();
  viewingSaved = false;
  render();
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
  } else {
    search.elements.vibe.value = filter;
    applied = selectedFilters();
  }
  render();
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
  more.textContent = expanded ? 'Show less −' : 'Explore this escape +';
  const destination = more.closest('.trip').querySelector('h3').textContent;
  more.setAttribute('aria-label', expanded ? `Show less about ${destination}` : `Explore ${destination}`);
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

render();
void loadFavorites();
if (window.Telegram?.WebApp) initializeTelegram();
else document.getElementById('telegram-sdk').addEventListener('load', initializeTelegram, {once: true});
