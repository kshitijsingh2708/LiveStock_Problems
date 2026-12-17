// Pure calculations: no DOM and no storage, so they are easy to test.
// Dates are local calendar days written as "YYYY-MM-DD".

export const VACCINES = {
  FMD: { label: 'Foot and mouth disease', days: 180 },
  HS: { label: 'Haemorrhagic septicaemia', days: 365 },
  BQ: { label: 'Black quarter', days: 365 },
};

export const GESTATION_DAYS = { cow: 283, buffalo: 310, goat: 150, sheep: 147 };
export const HEAT_CYCLE_DAYS = 21;
export const WITHDRAWAL_DEFAULT = 7;

export const SYMPTOMS = [
  { id: 'bloat', label: 'Belly is swollen', severity: 'severe' },
  { id: 'breath', label: 'Hard to breathe', severity: 'severe' },
  { id: 'stand', label: "Can't stand up", severity: 'severe' },
  { id: 'bloodyDiarrhoea', label: 'Bloody diarrhoea', severity: 'severe' },
  { id: 'noFood', label: 'Not eating', severity: 'mild' },
  { id: 'diarrhoea', label: 'Diarrhoea', severity: 'mild' },
  { id: 'limp', label: 'Limping', severity: 'mild' },
  { id: 'lowMilk', label: 'Milk dropped suddenly', severity: 'mild' },
  { id: 'cough', label: 'Coughing', severity: 'mild' },
];

const sum = (values) => values.reduce((total, v) => total + Number(v || 0), 0);
const round1 = (n) => Math.round(n * 10) / 10;

const toKey = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const todayKey = () => toKey(new Date());

export function addDays(key, n) {
  const d = new Date(key + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(from, to) {
  return Math.round((Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 86400000);
}

export function ageText(dob, today = todayKey()) {
  if (!dob) return 'age not set';
  const days = daysBetween(dob, today);
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  return years ? `${years} yr ${months} mo` : `${months} mo`;
}

export const latestBy = (records, field) =>
  records.slice().sort((a, b) => String(b[field]).localeCompare(String(a[field])))[0];

export function nextVaccineDue(animal, vaccines, today = todayKey()) {
  return Object.entries(VACCINES).map(([code, { days }]) => {
    const last = latestBy(vaccines.filter((v) => v.animalId === animal.id && v.vaccine === code), 'date');
    const due = last ? addDays(last.date, days) : today;
    return { animalId: animal.id, vaccine: code, due, overdue: due < today, never: !last };
  });
}

export function heatNext(heats, animalId) {
  const last = latestBy(heats.filter((h) => h.animalId === animalId), 'date');
  return last ? addDays(last.date, HEAT_CYCLE_DAYS) : null;
}

export function calvingDate(breeding, species) {
  return addDays(breeding.date, GESTATION_DAYS[species] ?? 283);
}

export function safeToSellDate(treatment) {
  return addDays(treatment.date, treatment.withdrawalDays ?? WITHDRAWAL_DEFAULT);
}

// Rough guide: about 2.5% of body weight as dry feed per day.
export function dryMatterNeed(weightKg) {
  return round1(weightKg * 0.025);
}

// Rough guide: 0.4 kg of concentrate for each litre of milk.
export function concentrateNeed(litresPerDay) {
  return round1(litresPerDay * 0.4);
}

export function fodderDaysLeft(stockKg, dailyKg) {
  return dailyKg > 0 ? Math.floor(stockKg / dailyKg) : Infinity;
}

// Average litres per day over the last `days` days, counting missing days as zero.
export function dailyMilk(milk, animalId, today = todayKey(), days = 7) {
  const from = addDays(today, -(days - 1));
  const total = sum(milk.filter((m) => m.animalId === animalId && m.date >= from && m.date <= today).map((m) => m.litres));
  return round1(total / days);
}

export function lowYieldAnimals(femaleAnimals, milk, today = todayKey(), thresholdLitres = 2) {
  return femaleAnimals.filter(
    (a) => milk.some((m) => m.animalId === a.id) && dailyMilk(milk, a.id, today, 14) < thresholdLitres
  );
}

export function latestWeight(weights, animalId) {
  const latest = latestBy(weights.filter((w) => w.animalId === animalId), 'date');
  return latest ? latest.kg : null;
}

// Tap-based symptom checker. Severe signs always win over mild ones.
export function symptomAdvice(ids) {
  const picked = SYMPTOMS.filter((s) => ids.includes(s.id));
  if (picked.some((s) => s.severity === 'severe')) {
    return { level: 'urgent', text: 'Call the vet today. Keep the animal calm and away from the rest of the herd.' };
  }
  const mild = picked.length;
  if (mild >= 2) return { level: 'soon', text: 'Call the vet within a day. Several signs together need a check.' };
  if (mild === 1) return { level: 'watch', text: 'Watch closely for 2 days. If it gets worse, call the vet.' };
  return { level: 'ok', text: 'No problem signs selected. Keep checking daily.' };
}

export function financeSummary(state) {
  const litres = sum(state.milk.map((m) => m.litres));
  const milkIncome = Math.round(litres * state.settings.milkPrice);
  const otherIncome = sum(state.income.map((i) => i.amount));
  const expenses = sum(state.expenses.map((e) => e.amount));
  const income = milkIncome + otherIncome;
  return { milkIncome, otherIncome, income, expenses, profit: income - expenses };
}

export function profitPerAnimal(state) {
  return state.animals.map((animal) => {
    const litres = sum(state.milk.filter((m) => m.animalId === animal.id).map((m) => m.litres));
    const milk = Math.round(litres * state.settings.milkPrice);
    const other = sum(state.income.filter((i) => i.animalId === animal.id).map((i) => i.amount));
    const cost = sum(state.expenses.filter((e) => e.animalId === animal.id).map((e) => e.amount));
    return { animal, income: milk + other, cost, profit: milk + other - cost };
  });
}

export function schemeSuggestions(answers) {
  const out = [];
  if (answers.hasLivestock && !answers.hasKCC) {
    out.push({ name: 'Pashu Kisan Credit Card (KCC)', why: 'Credit for animal care and feed. Ask your bank or the animal husbandry office about current rules.' });
  }
  if (answers.hasLivestock) {
    out.push({ name: 'Livestock insurance', why: 'Cover against the loss of an insured animal. Premium support may be available.' });
  }
  if (answers.vaccinesOverdue) {
    out.push({ name: 'Vaccination camps', why: 'Vaccination drives are often held free or at low cost by the animal husbandry department.' });
  }
  return out;
}

// Everything the farmer should act on in the next `windowDays` days.
export function reminders(state, today = todayKey(), windowDays = 7) {
  const horizon = addDays(today, windowDays);
  const out = [];
  for (const animal of state.animals) {
    const name = animal.name || 'Animal';
    for (const v of nextVaccineDue(animal, state.vaccines, today)) {
      if (v.due <= horizon) {
        out.push({ kind: 'vaccine', date: v.due, text: `${name}: ${VACCINES[v.vaccine].label} vaccine ${v.overdue ? 'is overdue' : 'is due'}` });
      }
    }
    const heat = heatNext(state.heat, animal.id);
    if (heat && heat >= today && heat <= addDays(today, 3)) {
      out.push({ kind: 'heat', date: heat, text: `${name} may come into heat soon` });
    }
  }
  for (const b of state.breedings) {
    const animal = state.animals.find((a) => a.id === b.animalId);
    const calf = calvingDate(b, animal?.species);
    if (calf >= today && calf <= addDays(today, 14)) {
      out.push({ kind: 'calving', date: calf, text: `${animal?.name || 'Animal'} is expected to calve around ${calf}` });
    }
  }
  for (const t of state.treatments) {
    const safe = safeToSellDate(t);
    const animal = state.animals.find((a) => a.id === t.animalId);
    if (safe >= today && safe <= horizon) {
      out.push({ kind: 'withdrawal', date: safe, text: `${animal?.name || 'Animal'}: milk and meat safe to sell from ${safe}` });
    }
  }
  const labels = { green: 'Green fodder', dry: 'Dry fodder', concentrate: 'Concentrate' };
  for (const type of Object.keys(labels)) {
    const days = fodderDaysLeft(state.feed[type] || 0, state.dailyFeedKg[type] || 0);
    if (days < 7) out.push({ kind: 'fodder', date: today, text: `${labels[type]}: about ${days} days left` });
  }
  return out.sort((x, y) => x.date.localeCompare(y.date));
}
