import { t } from './i18n.js';
import * as dashboard from './views/dashboard.js';
import * as animals from './views/animals.js';
import * as health from './views/health.js';
import * as feeding from './views/feeding.js';
import * as milk from './views/milk.js';
import * as breeding from './views/breeding.js';
import * as finance from './views/finance.js';
import * as schemes from './views/schemes.js';
import * as market from './views/market.js';
import * as community from './views/community.js';

const ROUTES = [
  { hash: '#/', key: 'dashboard', icon: '🏠', view: dashboard },
  { hash: '#/animals', key: 'animals', icon: '🐄', view: animals },
  { hash: '#/health', key: 'health', icon: '💉', view: health },
  { hash: '#/feeding', key: 'feeding', icon: '🌾', view: feeding },
  { hash: '#/milk', key: 'milk', icon: '🥛', view: milk },
  { hash: '#/breeding', key: 'breeding', icon: '🐣', view: breeding },
  { hash: '#/finance', key: 'finance', icon: '💰', view: finance },
  { hash: '#/schemes', key: 'schemes', icon: '🏛️', view: schemes },
  { hash: '#/market', key: 'market', icon: '🛒', view: market },
  { hash: '#/community', key: 'community', icon: '🤝', view: community },
];

const nav = document.getElementById('nav');
const view = document.getElementById('view');

function currentRoute() {
  return ROUTES.find((r) => r.hash === (location.hash || '#/')) || ROUTES[0];
}

function draw() {
  const route = currentRoute();
  nav.innerHTML = ROUTES.map((r) => {
    const active = r.hash === route.hash;
    return `<a href="${r.hash}" class="${active ? 'active' : ''}" ${active ? 'aria-current="page"' : ''}><span>${r.icon}</span>${t(r.key)}</a>`;
  }).join('');
  route.view.render(view);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', draw);
draw();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js'));
}
