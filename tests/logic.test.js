import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/logic.js';

test('addDays crosses month and year boundaries', () => {
  assert.equal(L.addDays('2027-01-31', 1), '2027-02-01');
  assert.equal(L.addDays('2026-12-31', 1), '2027-01-01');
});

test('heat comes back 21 days after the last heat', () => {
  const heats = [{ animalId: 'a', date: '2027-01-01' }];
  assert.equal(L.heatNext(heats, 'a'), '2027-01-22');
  assert.equal(L.heatNext(heats, 'b'), null);
});

test('vaccine is overdue after its interval passes', () => {
  const vaccines = [{ animalId: 'a', vaccine: 'FMD', date: '2026-01-01' }];
  const fmd = L.nextVaccineDue({ id: 'a' }, vaccines, '2026-12-01').find((v) => v.vaccine === 'FMD');
  assert.equal(fmd.due, '2026-06-30');
  assert.equal(fmd.overdue, true);
});

test('a never-vaccinated animal is due today', () => {
  const due = L.nextVaccineDue({ id: 'a' }, [], '2026-12-01');
  assert.ok(due.every((v) => v.due === '2026-12-01' && v.never));
});

test('withdrawal period sets the safe-to-sell date', () => {
  assert.equal(L.safeToSellDate({ date: '2027-01-01', withdrawalDays: 7 }), '2027-01-08');
});

test('calving date uses species gestation', () => {
  assert.equal(L.calvingDate({ date: '2026-01-01' }, 'cow'), L.addDays('2026-01-01', 283));
  assert.equal(L.calvingDate({ date: '2026-01-01' }, 'buffalo'), L.addDays('2026-01-01', 310));
});

test('feed rules of thumb', () => {
  assert.equal(L.dryMatterNeed(400), 10);
  assert.equal(L.concentrateNeed(5), 2);
  assert.equal(L.fodderDaysLeft(100, 30), 3);
  assert.equal(L.fodderDaysLeft(100, 0), Infinity);
});

test('daily milk averages over the window, counting empty days as zero', () => {
  const milk = [{ animalId: 'a', date: '2027-01-07', litres: 7 }];
  assert.equal(L.dailyMilk(milk, 'a', '2027-01-07', 7), 1);
});

test('symptom advice escalates with severity', () => {
  assert.equal(L.symptomAdvice(['bloat']).level, 'urgent');
  assert.equal(L.symptomAdvice(['noFood']).level, 'watch');
  assert.equal(L.symptomAdvice(['noFood', 'limp']).level, 'soon');
  assert.equal(L.symptomAdvice([]).level, 'ok');
  assert.equal(L.symptomAdvice(['noFood', 'bloat']).level, 'urgent');
});

test('reminders include a vaccine due within the week and sorted by date', () => {
  const state = {
    animals: [{ id: 'a', name: 'Lakshmi', species: 'cow' }],
    vaccines: [{ animalId: 'a', vaccine: 'FMD', date: '2026-01-01' }],
    heat: [], breedings: [], treatments: [],
    feed: { green: 0, dry: 0, concentrate: 0 },
    dailyFeedKg: { green: 0, dry: 0, concentrate: 0 },
  };
  const out = L.reminders(state, '2026-12-16');
  assert.ok(out.some((r) => r.kind === 'vaccine' && r.text.includes('overdue')));
  const dates = out.map((r) => r.date);
  assert.deepEqual(dates, [...dates].sort());
});

test('finance: milk income uses the milk price, profit subtracts expenses', () => {
  const state = {
    milk: [{ litres: 10 }], income: [], expenses: [{ amount: 100 }], settings: { milkPrice: 40 },
  };
  const f = L.financeSummary(state);
  assert.equal(f.milkIncome, 400);
  assert.equal(f.profit, 300);
});

test('scheme suggestions respect existing answers', () => {
  const names = L.schemeSuggestions({ hasLivestock: true, hasKCC: true }).map((s) => s.name);
  assert.ok(!names.some((n) => n.includes('Credit Card')));
  assert.ok(names.some((n) => n.includes('insurance')));
});
