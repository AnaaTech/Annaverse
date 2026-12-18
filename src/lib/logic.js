import { addDays, dayKey, parseKey, weekdayOf, monthKey } from './dates';

export function dayTypeFor(state, date) {
  const key = dayKey(date);
  const override = state.days[key]?.type;
  const id = override || state.semester.week[weekdayOf(date)] || 'off';
  return state.dayTypes.find((t) => t.id === id) || state.dayTypes[0];
}

export function habitDone(habit, value) {
  if (habit.kind === 'check') return value === true;
  if (habit.kind === 'number') return Number(value || 0) >= Number(habit.target || 0);
  if (habit.kind === 'prayers') return Array.isArray(value) && value.length === 5 && value.every(Boolean);
  return false;
}

// 0..1 partial progress, used to fill the cup smoothly.
export function habitProgress(habit, value) {
  if (habit.kind === 'check') return value === true ? 1 : 0;
  if (habit.kind === 'number') {
    const t = Number(habit.target || 1);
    return Math.min(1, Number(value || 0) / t);
  }
  if (habit.kind === 'prayers') return Array.isArray(value) ? value.filter(Boolean).length / 5 : 0;
  return 0;
}

export function dayStats(state, date) {
  const type = dayTypeFor(state, date);
  const values = state.days[dayKey(date)]?.values || {};
  const byId = Object.fromEntries(state.habits.map((h) => [h.id, h]));
  const floor = type.floor.map((id) => byId[id]).filter(Boolean);
  const ceiling = type.ceiling.map((id) => byId[id]).filter(Boolean);
  const floorProgress = floor.length
    ? floor.reduce((s, h) => s + habitProgress(h, values[h.id]), 0) / floor.length
    : 1;
  const ceilingProgress = ceiling.length
    ? ceiling.reduce((s, h) => s + habitProgress(h, values[h.id]), 0) / ceiling.length
    : 0;
  const floorDone = floor.every((h) => habitDone(h, values[h.id]));
  const ceilingDone = floorDone && ceiling.every((h) => habitDone(h, values[h.id]));
  return { type, floor, ceiling, values, floorProgress, ceilingProgress, floorDone, ceilingDone };
}

/*
 Streak with bounce-back: a day counts when its floor is met.
 One missed day pauses the streak (it is not counted but does not break it).
 Two missed days in a row end it. Today only counts once it's met.
*/
export function streak(state, today = new Date()) {
  let count = 0;
  let missesInRow = 0;
  let d = new Date(today);
  // Today only counts once it's met; an unfinished today is not a miss yet.
  if (!dayStats(state, d).floorDone) d = addDays(d, -1);
  const keys = Object.keys(state.days).sort();
  const stop = keys.length ? parseKey(keys[0]) : today;
  while (d >= stop) {
    if (dayStats(state, d).floorDone) { count += 1; missesInRow = 0; }
    else if (++missesInRow >= 2) break;
    d = addDays(d, -1);
  }
  const resting = count > 0 && !dayStats(state, addDays(today, -1)).floorDone && !dayStats(state, today).floorDone;
  return { count, resting };
}

export function weekDays(start) {
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function slipsThisMonth(state, dontId, date = new Date()) {
  const mk = monthKey(date);
  return Object.entries(state.days)
    .filter(([k, v]) => k.startsWith(mk) && v.slips?.includes(dontId))
    .length;
}

export function money(state, mk) {
  const entries = state.money.entries.filter((e) => e.date.startsWith(mk));
  const sum = (t) => entries.filter((e) => e.type === t).reduce((s, e) => s + Number(e.amount || 0), 0);
  return { entries, income: sum('income'), spent: sum('expense'), saved: sum('saving') };
}

export function totalSaved(state) {
  return state.money.entries.filter((e) => e.type === 'saving').reduce((s, e) => s + Number(e.amount || 0), 0);
}

export const fmtMoney = (state, n) =>
  `${state.money.currency} ${Math.round(Number(n || 0)).toLocaleString('en-PK')}`;
