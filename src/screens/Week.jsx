import { useState } from 'react';
import { useStore } from '../store';
import { addDays, dayKey, fmtShort, monthKey, weekKey, weekStart } from '../lib/dates';
import { dayStats, fmtMoney, money, weekDays } from '../lib/logic';
import { Check, Section, Sheet } from '../components/ui';

const STEPS = [
  'Review the week',
  'Plan university and work',
  'Prep weekly meals',
  'Clean one space',
  'Review spending',
  'Set 3 priorities',
];

export default function Week() {
  const { state, update } = useStore();
  const [offset, setOffset] = useState(0);
  const [resetOpen, setResetOpen] = useState(false);
  const start = addDays(weekStart(), offset * 7);
  const wk = weekKey(start);
  const week = state.weeks[wk] || {};
  const days = weekDays(start);
  const todayKey = dayKey();

  const stats = days.map((d) => ({ d, ...dayStats(state, d) }));
  const past = stats.filter((x) => dayKey(x.d) <= todayKey);
  const floorDays = past.filter((x) => x.floorDone).length;
  const ceilingDays = past.filter((x) => x.ceilingDone).length;

  const bump = (id, n) => update((s) => {
    s.weeks[wk] ??= {};
    s.weeks[wk].counts ??= {};
    s.weeks[wk].counts[id] = Math.max(0, (s.weeks[wk].counts[id] || 0) + n);
  });

  const reset = week.reset;
  const label = offset === 0 ? 'This week' : offset === -1 ? 'Last week' : `Week of ${fmtShort(start)}`;

  return (
    <div className="screen">
      <div className="day-nav">
        <button type="button" className="icon-btn" aria-label="Previous week" onClick={() => setOffset(offset - 1)}>‹</button>
        <div>
          <p className="kicker">{fmtShort(start)} to {fmtShort(addDays(start, 6))}</p>
          <h1 className="date">{label}</h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Next week" disabled={offset >= 0} onClick={() => setOffset(offset + 1)}>›</button>
      </div>

      <div className="week-strip" aria-label="Days this week">
        {stats.map(({ d, floorDone, ceilingDone, floorProgress, type }) => {
          const k = dayKey(d);
          const future = k > todayKey;
          return (
            <div key={k} className={`wday ${future ? 'future' : ''} ${k === todayKey ? 'is-today' : ''}`}
              title={`${type.label}: ${floorDone ? 'floor met' : future ? 'ahead' : 'floor not met'}`}>
              <span className="wd">{d.toLocaleDateString('en-GB', { weekday: 'narrow' })}</span>
              <span className={`bean ${ceilingDone ? 'full' : floorDone ? 'floor' : ''}`}
                style={{ '--p': future ? 0 : floorProgress }} aria-hidden="true" />
              <span className="wtype">{type.id === 'off' ? 'free' : type.id === 'late' ? 'late' : 'uni'}</span>
            </div>
          );
        })}
      </div>
      <p className="muted center">{floorDays} floor days, {ceilingDays} full-cup days so far</p>

      <Section title="Weekly sessions">
        <div className="sessions">
          {state.weeklyTargets.map((t) => {
            const n = week.counts?.[t.id] || 0;
            return (
              <div key={t.id} className={`session ${n >= t.target ? 'met' : ''}`}>
                <div className="session-main">
                  <span>{t.label}</span>
                  <span className="dots" aria-label={`${n} of ${t.target}`}>
                    {Array.from({ length: Math.max(t.target, n) }, (_, i) => (
                      <i key={i} className={i < n ? (i < t.target ? 'on' : 'extra') : ''} />
                    ))}
                  </span>
                </div>
                <div className="session-btns">
                  <button type="button" aria-label={`Remove a ${t.label} session`} onClick={() => bump(t.id, -1)}>−</button>
                  <button type="button" aria-label={`Log a ${t.label} session`} onClick={() => bump(t.id, 1)}>+</button>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Sunday reset" aside={reset?.done ? <span className="tag olive">done</span> : null}>
        {reset?.done ? (
          <div className="reset-summary">
            {reset.priorities?.some(Boolean) && (
              <>
                <p className="muted">Priorities for next week</p>
                <ol className="priorities">{reset.priorities.filter(Boolean).map((p, i) => <li key={i}>{p}</li>)}</ol>
              </>
            )}
            {reset.review && <p><strong>Review:</strong> {reset.review}</p>}
            <button type="button" className="btn ghost" onClick={() => setResetOpen(true)}>Open reset</button>
          </div>
        ) : (
          <>
            <p className="muted">Six steps, about 30 minutes. Your 3 priorities show up on Today all next week.</p>
            <button type="button" className="btn" onClick={() => setResetOpen(true)}>Start Sunday reset</button>
          </>
        )}
      </Section>

      <Sheet open={resetOpen} onClose={() => setResetOpen(false)} title="Sunday reset">
        <ResetFlow wk={wk} floorDays={floorDays} ceilingDays={ceilingDays} weekStartDate={start}
          onFinish={() => setResetOpen(false)} />
      </Sheet>
    </div>
  );
}

function ResetFlow({ wk, floorDays, ceilingDays, weekStartDate, onFinish }) {
  const { state, update } = useStore();
  const [step, setStep] = useState(0);
  const r = state.weeks[wk]?.reset || {};
  const set = (field, value) => update((s) => {
    s.weeks[wk] ??= {};
    s.weeks[wk].reset ??= {};
    s.weeks[wk].reset[field] = value;
  });
  const counts = state.weeks[wk]?.counts || {};
  const met = state.weeklyTargets.filter((t) => (counts[t.id] || 0) >= t.target);
  const missed = state.weeklyTargets.filter((t) => (counts[t.id] || 0) < t.target);

  const startKey = dayKey(weekStartDate);
  const endKey = dayKey(addDays(weekStartDate, 6));
  const weekSpent = state.money.entries
    .filter((e) => e.type === 'expense' && e.date >= startKey && e.date <= endKey)
    .reduce((s, e) => s + Number(e.amount || 0), 0);
  const m = money(state, monthKey());
  const prios = r.priorities || ['', '', ''];

  return (
    <div className="reset">
      <ol className="steps" aria-label="Reset steps">
        {STEPS.map((t, i) => (
          <li key={t} className={i === step ? 'current' : i < step ? 'past' : ''}>
            <button type="button" onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined}>
              <span className="n">{i + 1}</span><span className="t">{t}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="step-body">
        <h3>{STEPS[step]}</h3>
        {step === 0 && (
          <>
            <p>You met your floor on <strong>{floorDays}</strong> days and filled the whole cup on <strong>{ceilingDays}</strong>.</p>
            {met.length > 0 && <p>Sessions hit: {met.map((t) => t.label).join(', ')}.</p>}
            {missed.length > 0 && <p className="muted">Short on: {missed.map((t) => `${t.label} (${counts[t.id] || 0}/${t.target})`).join(', ')}.</p>}
            <textarea rows={3} value={r.review || ''} onChange={(e) => set('review', e.target.value)}
              placeholder="What worked, what didn't, what to change" />
          </>
        )}
        {step === 1 && (
          <textarea rows={5} value={r.plan || ''} onChange={(e) => set('plan', e.target.value)}
            placeholder="Classes, deadlines, quizzes, ETL tasks, client work" />
        )}
        {step === 2 && (
          <>
            <Check checked={!!r.meals} onChange={(v) => set('meals', v)} label="Meals planned and prepped" />
            <textarea rows={3} value={r.mealPlan || ''} onChange={(e) => set('mealPlan', e.target.value)}
              placeholder="What's on the menu this week" />
          </>
        )}
        {step === 3 && (
          <>
            <input value={r.space || ''} onChange={(e) => set('space', e.target.value)} placeholder="Which space? Desk, wardrobe, bag…" />
            <Check checked={!!r.cleaned} onChange={(v) => set('cleaned', v)} label="Cleaned" />
          </>
        )}
        {step === 4 && (
          <>
            <p>Spent this week: <strong>{fmtMoney(state, weekSpent)}</strong></p>
            <p>This month so far: {fmtMoney(state, m.spent)} of a {fmtMoney(state, state.money.budget)} budget, {fmtMoney(state, m.saved)} saved.</p>
            <Check checked={!!r.spending} onChange={(v) => set('spending', v)} label="Spending reviewed" />
          </>
        )}
        {step === 5 && (
          <div className="prio-inputs">
            {[0, 1, 2].map((i) => (
              <label key={i}>
                <span className="n">{i + 1}</span>
                <input value={prios[i] || ''} placeholder="A priority for next week"
                  onChange={(e) => set('priorities', prios.map((p, j) => (j === i ? e.target.value : p)))} />
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="step-actions">
        {step > 0 && <button type="button" className="btn ghost" onClick={() => setStep(step - 1)}>Back</button>}
        {step < STEPS.length - 1 ? (
          <button type="button" className="btn" onClick={() => setStep(step + 1)}>Next</button>
        ) : (
          <button type="button" className="btn" onClick={() => { set('done', true); onFinish(); }}>Finish reset</button>
        )}
      </div>
    </div>
  );
}
