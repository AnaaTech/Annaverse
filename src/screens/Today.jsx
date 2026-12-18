import { useState } from 'react';
import { useStore } from '../store';
import { addDays, dayKey, fmtDay, weekKey } from '../lib/dates';
import { dayStats, habitDone, slipsThisMonth, streak } from '../lib/logic';
import { PRAYERS } from '../data/defaults';
import { Check, Cup, Section, Stepper } from '../components/ui';

export default function Today({ go }) {
  const { state, update } = useStore();
  const [offset, setOffset] = useState(0);
  const [showDonts, setShowDonts] = useState(false);
  const date = addDays(new Date(), offset);
  const key = dayKey(date);
  const s = dayStats(state, date);
  const st = streak(state);
  const day = state.days[key] || {};
  const isToday = offset === 0;

  const setValue = (id, v) => update((d) => {
    d.days[key] ??= { values: {} };
    d.days[key].values ??= {};
    d.days[key].values[id] = v;
  });
  const setType = (t) => update((d) => {
    d.days[key] ??= { values: {} };
    if (t === d.semester.week[['sun','mon','tue','wed','thu','fri','sat'][date.getDay()]]) delete d.days[key].type;
    else d.days[key].type = t;
  });
  const toggleSlip = (id) => update((d) => {
    d.days[key] ??= { values: {} };
    const slips = new Set(d.days[key].slips || []);
    slips.has(id) ? slips.delete(id) : slips.add(id);
    d.days[key].slips = [...slips];
  });

  // Priorities come from the most recent Sunday reset (last week's).
  const lastWeek = weekKey(addDays(date, -7));
  const priorities = (state.weeks[lastWeek]?.reset?.priorities || []).filter(Boolean);
  const slips = day.slips || [];
  const floorCount = s.floor.filter((h) => habitDone(h, s.values[h.id])).length;

  return (
    <div className="screen today">
      <div className="day-nav">
        <button type="button" className="icon-btn" aria-label="Previous day" onClick={() => setOffset(offset - 1)}>‹</button>
        <div>
          <p className="kicker">{isToday ? 'Today' : offset === -1 ? 'Yesterday' : 'Catching up'}</p>
          <h1 className="date">{fmtDay(date)}</h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Next day" disabled={offset >= 0} onClick={() => setOffset(offset + 1)}>›</button>
      </div>

      <div className="hero">
        <Cup floor={s.floorProgress} ceiling={s.ceilingProgress} floorDone={s.floorDone} />
        <div className="hero-copy">
          <label className="type-pick">
            <span className="sr">Kind of day</span>
            <select value={s.type.id} onChange={(e) => setType(e.target.value)}>
              {state.dayTypes.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </label>
          <p className="hint">{s.type.hint}</p>
          <p className="floor-count">
            {s.ceilingDone ? 'Floor and ceiling both done. Full cup.'
              : s.floorDone ? 'Floor done. Anything more is crema.'
              : `${floorCount} of ${s.floor.length} floor habits done`}
          </p>
          <p className="streak">
            <strong>{st.count}</strong> {st.count === 1 ? 'day' : 'days'} on the floor
            {st.resting && isToday && <span className="resting">Yesterday was a miss. Meet today's floor and the streak carries on.</span>}
          </p>
        </div>
      </div>

      {state.semester.week && date.getDay() === 0 && isToday && (
        <button type="button" className="banner" onClick={() => go('week')}>
          It's Sunday. Start your weekly reset
        </button>
      )}

      {priorities.length > 0 && (
        <Section title="This week's priorities">
          <ol className="priorities">{priorities.map((p, i) => <li key={i}>{p}</li>)}</ol>
        </Section>
      )}

      <Section title="Floor" aside={<span className="tag olive">the minimum that counts</span>}>
        <div className="habits">
          {s.floor.map((h) => <Habit key={h.id} habit={h} value={s.values[h.id]} onChange={(v) => setValue(h.id, v)} />)}
        </div>
      </Section>

      <Section title="Ceiling" aside={<span className="tag oak">if the day allows</span>}>
        <div className="habits">
          {s.ceiling.map((h) => <Habit key={h.id} habit={h} value={s.values[h.id]} onChange={(v) => setValue(h.id, v)} tone="oak" />)}
        </div>
      </Section>

      <Section title="Don'ts" aside={
        <button type="button" className="link" onClick={() => setShowDonts(!showDonts)} aria-expanded={showDonts}>
          {showDonts ? 'Hide' : slips.length ? `${slips.length} slip${slips.length > 1 ? 's' : ''} today` : 'Kept all today'}
        </button>}>
        {showDonts && (
          <>
            <p className="muted">Tap any you slipped on. A slip is information, not a verdict.</p>
            <div className="donts">
              {state.donts.map((dn) => {
                const used = slipsThisMonth(state, dn.id, date);
                return (
                  <Check key={dn.id} checked={slips.includes(dn.id)} onChange={() => toggleSlip(dn.id)} tone="maroon"
                    label={dn.text}
                    sub={dn.allowance ? `${used} of ${dn.allowance} allowed this month` : null} />
                );
              })}
            </div>
          </>
        )}
      </Section>

      <Section title="One line about the day">
        <textarea className="note" rows={2} value={day.note || ''} placeholder="What went well, what got in the way"
          onChange={(e) => update((d) => { d.days[key] ??= { values: {} }; d.days[key].note = e.target.value; })} />
      </Section>
    </div>
  );
}

function Habit({ habit, value, onChange, tone }) {
  if (habit.kind === 'check') {
    return <Check checked={value === true} onChange={onChange} label={habit.label} tone={tone} />;
  }
  if (habit.kind === 'prayers') {
    const v = Array.isArray(value) ? value : [false, false, false, false, false];
    return (
      <div className={`habit-row ${habitDone(habit, v) ? 'met' : ''}`}>
        <span className="habit-label">{habit.label}</span>
        <div className="prayers">
          {PRAYERS.map((p, i) => (
            <button key={p} type="button" className={`pill ${v[i] ? 'on' : ''}`} aria-pressed={!!v[i]}
              onClick={() => onChange(v.map((x, j) => (j === i ? !x : x)))}>{p}</button>
          ))}
        </div>
      </div>
    );
  }
  const met = habitDone(habit, value);
  return (
    <div className={`habit-row number ${met ? 'met' : ''}`}>
      <span className="habit-label">
        {habit.label}
        <small>{met ? 'Target met' : `Target ${Number(habit.target).toLocaleString()} ${habit.unit}`}</small>
      </span>
      <Stepper value={value} onChange={onChange} step={habit.step || 1} label={habit.label} />
    </div>
  );
}
