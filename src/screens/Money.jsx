import { useState } from 'react';
import { useStore } from '../store';
import { dayKey, fmtMonth, monthKey, parseKey, fmtShort, uid } from '../lib/dates';
import { Bar, EditableList, Section, Sheet } from '../components/ui';
import { fmtMoney, money, totalSaved } from '../lib/logic';

const TYPES = [
  { id: 'expense', label: 'Spent' },
  { id: 'income', label: 'Earned' },
  { id: 'saving', label: 'Saved' },
];

export default function Money() {
  const { state, update } = useStore();
  const [mOffset, setMOffset] = useState(0);
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(dayKey());
  const [editTargets, setEditTargets] = useState(false);
  const now = new Date();
  const mDate = new Date(now.getFullYear(), now.getMonth() + mOffset, 1);
  const mk = monthKey(mDate);
  const m = money(state, mk);
  const f = (n) => fmtMoney(state, n);
  const saved = totalSaved(state);
  const left = state.money.budget - m.spent;

  const add = (e) => {
    e.preventDefault();
    const n = Number(String(amount).replace(/[^0-9.]/g, ''));
    if (!n) return;
    update((s) => { s.money.entries.push({ id: uid(), date, type, amount: n, note: note.trim() }); });
    setAmount('');
    setNote('');
  };

  return (
    <div className="screen">
      <div className="day-nav">
        <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => setMOffset(mOffset - 1)}>‹</button>
        <div>
          <p className="kicker">Money</p>
          <h1 className="date">{fmtMonth(mDate)}</h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Next month" disabled={mOffset >= 0} onClick={() => setMOffset(mOffset + 1)}>›</button>
      </div>

      <div className="ledger">
        <div className="ledger-row">
          <span>Left in budget</span>
          <strong className={left < 0 ? 'over' : ''}>{f(left)}</strong>
          <Bar value={m.spent} max={state.money.budget} tone={left < 0 ? 'maroon' : 'oak'} />
          <small>{f(m.spent)} spent of {f(state.money.budget)}</small>
        </div>
        <div className="ledger-row">
          <span>Saved this month</span>
          <strong>{f(m.saved)}</strong>
          <Bar value={m.saved} max={state.money.savingsTarget} tone="olive" />
          <small>target {f(state.money.savingsTarget)}</small>
        </div>
        <div className="ledger-row">
          <span>Earned this month</span>
          <strong>{f(m.income)}</strong>
          <Bar value={m.income} max={state.money.idealIncome} tone="espresso" />
          <small>toward an ideal {f(state.money.idealIncome)}</small>
        </div>
        <div className="ledger-row">
          <span>Emergency fund</span>
          <strong>{f(saved)}</strong>
          <Bar value={saved} max={state.money.emergencyTarget} tone="maroon" />
          <small>of {f(state.money.emergencyTarget)}, from everything saved</small>
        </div>
      </div>
      <button type="button" className="link" onClick={() => setEditTargets(true)}>Change budget and targets</button>

      <Section title="Add an entry">
        <form className="entry-form" onSubmit={add}>
          <div className="seg" role="radiogroup" aria-label="Entry type">
            {TYPES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={type === t.id}
                className={type === t.id ? 'on' : ''} onClick={() => setType(t.id)}>{t.label}</button>
            ))}
          </div>
          <div className="entry-fields">
            <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" aria-label="Amount" />
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What for" aria-label="What for" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" />
          </div>
          <button type="submit" className="btn">Add {TYPES.find((t) => t.id === type).label.toLowerCase()}</button>
        </form>
      </Section>

      <Section title="This month's entries">
        {m.entries.length === 0 ? (
          <p className="muted">Nothing logged for {fmtMonth(mDate)} yet. Log every spend, even small ones, so the Sunday review has real numbers.</p>
        ) : (
          <ul className="entries">
            {[...m.entries].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
              <li key={e.id} className={e.type}>
                <span className="e-date">{fmtShort(parseKey(e.date))}</span>
                <span className="e-note">{e.note || TYPES.find((t) => t.id === e.type).label}</span>
                <span className="e-amt">{e.type === 'expense' ? '−' : '+'}{f(e.amount)}</span>
                <button type="button" className="ghost-x" aria-label="Delete entry"
                  onClick={() => update((s) => { s.money.entries = s.money.entries.filter((x) => x.id !== e.id); })}>×</button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Wishlist" aside={<span className="count">{state.money.wishlist.filter((w) => w.done).length} bought</span>}>
        <EditableList items={state.money.wishlist} placeholder="Add something you want"
          onChange={(items) => update((s) => { s.money.wishlist = items; })} />
      </Section>

      <Sheet open={editTargets} onClose={() => setEditTargets(false)} title="Budget and targets">
        <div className="form-grid">
          {[
            ['budget', 'Monthly budget'],
            ['savingsTarget', 'Savings target per month'],
            ['emergencyTarget', 'Emergency fund goal'],
            ['incomeNow', 'Current monthly income'],
            ['idealIncome', 'Ideal monthly income'],
          ].map(([k, label]) => (
            <label key={k}>{label}
              <input inputMode="decimal" value={state.money[k]}
                onChange={(e) => update((s) => { s.money[k] = Number(e.target.value.replace(/[^0-9.]/g, '')) || 0; })} />
            </label>
          ))}
          <label>Currency label
            <input value={state.money.currency} onChange={(e) => update((s) => { s.money.currency = e.target.value; })} />
          </label>
        </div>
      </Sheet>
    </div>
  );
}
