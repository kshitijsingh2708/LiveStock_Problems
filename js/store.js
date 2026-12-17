// Data layer. Everything lives in localStorage on the farmer's device.
const KEY = 'livestock-app:v1';

const DEFAULTS = {
  animals: [], vaccines: [], treatments: [], heat: [], breedings: [], weights: [],
  milk: [], income: [], expenses: [], listings: [], posts: [], questions: [],
  feed: { green: 0, dry: 0, concentrate: 0 },
  dailyFeedKg: { green: 0, dry: 0, concentrate: 0 },
  schemeAnswers: {},
  settings: { milkPrice: 40, lowMilkLitres: 2 },
};

const clone = (value) => JSON.parse(JSON.stringify(value));

function normalise(saved) {
  return {
    ...clone(DEFAULTS),
    ...saved,
    feed: { ...DEFAULTS.feed, ...(saved.feed || {}) },
    dailyFeedKg: { ...DEFAULTS.dailyFeedKg, ...(saved.dailyFeedKg || {}) },
    settings: { ...DEFAULTS.settings, ...(saved.settings || {}) },
  };
}

function load() {
  try {
    return normalise(JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch {
    return clone(DEFAULTS);
  }
}

let state = load();

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export const getState = () => state;
export const list = (collection) => state[collection];
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function add(collection, data) {
  const record = { id: uid(), createdAt: new Date().toISOString(), ...data };
  state[collection].push(record);
  save();
  return record;
}

export function remove(collection, id) {
  state[collection] = state[collection].filter((r) => r.id !== id);
  save();
}

// Merge values into an object collection such as 'settings' or 'feed'.
export function patch(key, values) {
  Object.assign(state[key], values);
  save();
}

export function exportJSON() {
  return JSON.stringify(state, null, 2);
}

export function importJSON(text) {
  const data = JSON.parse(text);
  if (typeof data !== 'object' || data === null || !Array.isArray(data.animals)) {
    throw new Error('Not a livestock backup file');
  }
  state = normalise(data);
  save();
}
