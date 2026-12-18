import { useEffect, useRef, useState } from 'react';
import { uid } from '../lib/dates';

export function Cup({ floor, ceiling, floorDone }) {
  // Cup interior spans y=40..170. Coffee fills up to 78% with the floor,
  // crema rises above it with the ceiling.
  const top = 40, bottom = 170, h = bottom - top;
  const coffeeH = h * 0.78 * floor;
  const cremaH = floorDone ? h * 0.22 * ceiling : 0;
  const coffeeY = bottom - coffeeH;
  const cremaY = coffeeY - cremaH;
  return (
    <svg className="cup" viewBox="0 0 220 210" role="img"
      aria-label={`Floor ${Math.round(floor * 100)}% done, ceiling ${Math.round(ceiling * 100)}% done`}>
      <defs>
        <clipPath id="cupInside">
          <path d="M30 40 H170 L158 162 Q156 172 146 172 H54 Q44 172 42 162 Z" />
        </clipPath>
      </defs>
      {floorDone && (
        <g className="steam" stroke="var(--oak)" strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M80 30 q-8 -10 0 -20 q8 -10 0 -20" />
          <path d="M100 32 q-8 -10 0 -20 q8 -10 0 -20" />
          <path d="M120 30 q-8 -10 0 -20 q8 -10 0 -20" />
        </g>
      )}
      <g clipPath="url(#cupInside)">
        <rect x="20" y="30" width="170" height="150" fill="var(--foam)" />
        <rect className="fill" x="20" y={coffeeY} width="170" height={coffeeH + 4} fill="var(--espresso)" />
        <rect className="fill" x="20" y={cremaY} width="170" height={cremaH + 1} fill="var(--oak)" />
      </g>
      <path d="M30 40 H170 L158 162 Q156 172 146 172 H54 Q44 172 42 162 Z"
        fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M168 66 q34 0 34 30 t-40 34" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="100" cy="188" rx="88" ry="9" fill="none" stroke="var(--ink)" strokeWidth="4" />
    </svg>
  );
}

export function Check({ checked, onChange, label, sub, tone }) {
  return (
    <button type="button" className={`check ${checked ? 'on' : ''} ${tone || ''}`}
      aria-pressed={checked} onClick={() => onChange(!checked)}>
      <span className="box" aria-hidden="true">
        <svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" /></svg>
      </span>
      <span className="check-text">
        <span>{label}</span>
        {sub && <small>{sub}</small>}
      </span>
    </button>
  );
}

export function Stepper({ value, onChange, step = 1, min = 0, label }) {
  const v = Number(value || 0);
  return (
    <div className="stepper">
      <button type="button" aria-label={`Less ${label}`} onClick={() => onChange(Math.max(min, +(v - step).toFixed(2)))}>−</button>
      <input inputMode="decimal" aria-label={label} value={value ?? ''} placeholder="0"
        onChange={(e) => {
          const n = e.target.value.replace(/[^0-9.]/g, '');
          onChange(n === '' ? '' : Number(n));
        }} />
      <button type="button" aria-label={`More ${label}`} onClick={() => onChange(+(v + step).toFixed(2))}>+</button>
    </div>
  );
}

export function Section({ title, aside, children, className = '' }) {
  return (
    <section className={`section ${className}`}>
      {(title || aside) && (
        <header className="section-head">
          {title && <h2>{title}</h2>}
          {aside && <div className="aside">{aside}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function Bar({ value, max, tone = 'olive' }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={`bar ${tone}`} role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

/* A checklist you can tick, edit, add to and remove from. */
export function EditableList({ items, onChange, placeholder = 'Add an item', checkable = true, strikeDone = true }) {
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState(null);
  const set = (fn) => onChange(fn(structuredClone(items)));

  return (
    <div className="elist">
      <ul>
        {items.map((it) => (
          <li key={it.id} className={it.done && strikeDone ? 'done' : ''}>
            {checkable && (
              <button type="button" className={`mini-box ${it.done ? 'on' : ''}`} aria-pressed={!!it.done}
                aria-label={it.done ? `Mark "${it.text}" not done` : `Mark "${it.text}" done`}
                onClick={() => set((xs) => xs.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)))}>
                <svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" /></svg>
              </button>
            )}
            {editing === it.id ? (
              <AutoInput initial={it.text}
                onDone={(text) => {
                  setEditing(null);
                  if (text.trim()) set((xs) => xs.map((x) => (x.id === it.id ? { ...x, text: text.trim() } : x)));
                }} />
            ) : (
              <button type="button" className="elist-text" onClick={() => setEditing(it.id)} title="Edit">
                {it.text}
              </button>
            )}
            <button type="button" className="ghost-x" aria-label={`Remove "${it.text}"`}
              onClick={() => set((xs) => xs.filter((x) => x.id !== it.id))}>×</button>
          </li>
        ))}
      </ul>
      <form className="add-row" onSubmit={(e) => {
        e.preventDefault();
        if (!draft.trim()) return;
        set((xs) => [...xs, { id: uid(), text: draft.trim(), done: false }]);
        setDraft('');
      }}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
        <button type="submit" className="btn small">Add</button>
      </form>
    </div>
  );
}

function AutoInput({ initial, onDone }) {
  const [v, setV] = useState(initial);
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <input ref={ref} className="inline-edit" value={v} onChange={(e) => setV(e.target.value)}
      onBlur={() => onDone(v)} onKeyDown={(e) => { if (e.key === 'Enter') onDone(v); if (e.key === 'Escape') onDone(initial); }} />
  );
}

export function Sheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="ghost-x big" aria-label="Close" onClick={onClose}>×</button>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}
