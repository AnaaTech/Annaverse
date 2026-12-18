import { useState } from 'react';
import { useStore } from '../store';
import { fmtMonth, monthKey, quarterOf, uid } from '../lib/dates';
import { Bar, Check, EditableList, Section } from '../components/ui';

const Q_MONTHS = { 1: 'Jan to Mar', 2: 'Apr to Jun', 3: 'Jul to Sep', 4: 'Oct to Dec' };

export default function Goals() {
  const { state, update } = useStore();
  const now = new Date();
  const currentQ = now.getFullYear() === 2027 ? quarterOf(now) : 1;
  const [q, setQ] = useState(currentQ);
  const [mOffset, setMOffset] = useState(0);
  const quarter = state.quarters.find((x) => x.q === q);
  const qDone = quarter.items.filter((i) => i.done).length;

  const mDate = new Date(now.getFullYear(), now.getMonth() + mOffset, 1);
  const mk = monthKey(mDate);
  const month = state.months[mk] || {};
  const setMonth = (field, id, v) => update((s) => {
    s.months[mk] ??= {};
    s.months[mk][field] ??= {};
    s.months[mk][field][id] = v;
  });

  const expDone = state.experiences.filter((e) => e.done).length;

  return (
    <div className="screen">
      <h1 className="page-title">2027 goals</h1>

      <Section title="Quarters">
        <div className="quarter-tabs" role="tablist">
          {state.quarters.map((x) => {
            const done = x.items.filter((i) => i.done).length;
            return (
              <button key={x.q} type="button" role="tab" aria-selected={x.q === q}
                className={`qtab ${x.q === q ? 'on' : ''} ${x.q === currentQ ? 'now' : ''}`} onClick={() => setQ(x.q)}>
                <span className="qname">{x.theme}</span>
                <span className="qmeta">{Q_MONTHS[x.q]}</span>
                <Bar value={done} max={x.items.length || 1} tone={x.q === q ? 'maroon' : 'oak'} />
              </button>
            );
          })}
        </div>
        <p className="muted">{qDone} of {quarter.items.length} done in {quarter.theme.toLowerCase()}</p>
        <EditableList items={quarter.items} placeholder={`Add a ${quarter.theme.toLowerCase()} goal`}
          onChange={(items) => update((s) => { s.quarters.find((x) => x.q === q).items = items; })} />
      </Section>

      <Section title="Monthly goals" aside={
        <div className="mini-nav">
          <button type="button" className="icon-btn sm" aria-label="Previous month" onClick={() => setMOffset(mOffset - 1)}>‹</button>
          <span>{fmtMonth(mDate)}</span>
          <button type="button" className="icon-btn sm" aria-label="Next month" onClick={() => setMOffset(mOffset + 1)}>›</button>
        </div>}>
        <div className="monthly">
          {state.monthlyGoals.map((g) => (
            <div key={g.id} className="monthly-row">
              <Check checked={!!month.done?.[g.id]} onChange={(v) => setMonth('done', g.id, v)} label={g.label} />
              {g.input !== 'none' && (
                <input className="monthly-input" inputMode={g.input === 'number' ? 'decimal' : 'text'}
                  value={month.text?.[g.id] ?? ''} placeholder={g.placeholder} aria-label={`${g.label}: ${g.placeholder}`}
                  onChange={(e) => setMonth('text', g.id, e.target.value)} />
              )}
            </div>
          ))}
        </div>
        <WeightTrend state={state} />
      </Section>

      <Section title="GPA">
        <div className="gpa">
          {state.gpa.map((g) => {
            const hit = g.actual != null && g.actual !== '' && Number(g.actual) >= Number(g.target);
            return (
              <div key={g.id} className={`gpa-row ${hit ? 'met' : ''}`}>
                <input className="gpa-sem" value={g.semester} aria-label="Semester name"
                  onChange={(e) => update((s) => { s.gpa.find((x) => x.id === g.id).semester = e.target.value; })} />
                <label>Target
                  <input inputMode="decimal" value={g.target ?? ''} onChange={(e) => update((s) => { s.gpa.find((x) => x.id === g.id).target = e.target.value; })} />
                </label>
                <label>Actual
                  <input inputMode="decimal" value={g.actual ?? ''} placeholder="—" onChange={(e) => update((s) => { s.gpa.find((x) => x.id === g.id).actual = e.target.value; })} />
                </label>
              </div>
            );
          })}
          <button type="button" className="btn ghost small" onClick={() => update((s) => {
            s.gpa.push({ id: uid(), semester: 'Fall 2027', target: 3.6, actual: null });
          })}>Add semester</button>
        </div>
      </Section>

      <Section title="Things to experience in 2027" aside={<span className="count">{expDone} of {state.experiences.length}</span>}>
        <EditableList items={state.experiences} placeholder="Add an experience"
          onChange={(items) => update((s) => { s.experiences = items; })} />
      </Section>

      <Section title="Places to visit">
        <EditableList items={state.places} placeholder="Add a place"
          onChange={(items) => update((s) => { s.places = items; })} />
      </Section>

      {state.skills.map((grp) => (
        <Section key={grp.id} title={grp.title}>
          <EditableList items={grp.items} placeholder="Add a skill" strikeDone={false}
            onChange={(items) => update((s) => { s.skills.find((x) => x.id === grp.id).items = items; })} />
        </Section>
      ))}
    </div>
  );
}

function WeightTrend({ state }) {
  const points = Object.entries(state.months)
    .map(([k, v]) => [k, Number(v.text?.weight)])
    .filter(([, w]) => w > 0)
    .sort(([a], [b]) => a.localeCompare(b));
  if (points.length < 2) return null;
  const first = points[0][1];
  const last = points[points.length - 1][1];
  const diff = +(first - last).toFixed(1);
  return (
    <p className="muted">
      {diff > 0 ? `Down ${diff} kg since ${points[0][0]}.` : diff < 0 ? `Up ${-diff} kg since ${points[0][0]}.` : `Same as ${points[0][0]}.`}
    </p>
  );
}
