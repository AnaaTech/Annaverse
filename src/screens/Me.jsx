import { useRef, useState } from 'react';
import { useStore } from '../store';
import { WEEKDAY_NAMES, uid } from '../lib/dates';
import { EditableList, Section } from '../components/ui';
import { sendCode, signOut, syncConfigured, verifyCode } from '../lib/sync';
import { makeDefaultState } from '../data/defaults';

const ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export default function Me() {
  const { state, update } = useStore();
  return (
    <div className="screen">
      <blockquote className="motto">
        <textarea value={state.profile.motto} rows={2} aria-label="Your motto"
          onChange={(e) => update((s) => { s.profile.motto = e.target.value; })} />
      </blockquote>

      <Section title="Dream life">
        <EditableList items={state.dreams} checkable={false} placeholder="Add who you're becoming"
          onChange={(items) => update((s) => { s.dreams = items; })} />
      </Section>

      <Section title="Standards">
        {state.standards.map((g) => (
          <details key={g.id} className="fold">
            <summary>{g.title}</summary>
            <EditableList items={g.items} checkable={false} placeholder={`Add a ${g.title.toLowerCase()} standard`}
              onChange={(items) => update((s) => { s.standards.find((x) => x.id === g.id).items = items; })} />
          </details>
        ))}
      </Section>

      <Timetable />
      <HabitsEditor />
      <DontsEditor />
      <WeeklyEditor />
      <Sync />
      <Backup />
    </div>
  );
}

function Timetable() {
  const { state, update } = useStore();
  return (
    <Section title="Semester timetable">
      <p className="muted">Your timetable changes every semester. Set what each weekday usually looks like and Today picks the right floor and ceiling. You can still change a single day from Today.</p>
      <label className="field">Semester
        <input value={state.semester.name} onChange={(e) => update((s) => { s.semester.name = e.target.value; })} />
      </label>
      <div className="timetable">
        {ORDER.map((d) => (
          <label key={d} className="tt-row">
            <span>{WEEKDAY_NAMES[d]}</span>
            <select value={state.semester.week[d]} onChange={(e) => update((s) => { s.semester.week[d] = e.target.value; })}>
              {state.dayTypes.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </label>
        ))}
      </div>
    </Section>
  );
}

function HabitsEditor() {
  const { state, update } = useStore();
  const [newLabel, setNewLabel] = useState('');
  const [newKind, setNewKind] = useState('check');

  const placement = (type, hid) => (type.floor.includes(hid) ? 'floor' : type.ceiling.includes(hid) ? 'ceiling' : 'skip');
  const place = (tid, hid, where) => update((s) => {
    const t = s.dayTypes.find((x) => x.id === tid);
    t.floor = t.floor.filter((x) => x !== hid);
    t.ceiling = t.ceiling.filter((x) => x !== hid);
    if (where === 'floor') t.floor.push(hid);
    if (where === 'ceiling') t.ceiling.push(hid);
  });

  return (
    <Section title="Daily habits and day types">
      <p className="muted">For each kind of day, choose whether a habit is part of the floor, the ceiling, or skipped.</p>
      {state.dayTypes.map((t) => (
        <details key={t.id} className="fold">
          <summary>{t.label}</summary>
          <label className="field">Name
            <input value={t.label} onChange={(e) => update((s) => { s.dayTypes.find((x) => x.id === t.id).label = e.target.value; })} />
          </label>
          <label className="field">Reminder for this kind of day
            <input value={t.hint} onChange={(e) => update((s) => { s.dayTypes.find((x) => x.id === t.id).hint = e.target.value; })} />
          </label>
          <div className="placements">
            {state.habits.map((h) => (
              <div key={h.id} className="place-row">
                <span>{h.label}</span>
                <div className="seg small" role="radiogroup" aria-label={`${h.label} on ${t.label}`}>
                  {['floor', 'ceiling', 'skip'].map((w) => (
                    <button key={w} type="button" role="radio" aria-checked={placement(t, h.id) === w}
                      className={placement(t, h.id) === w ? 'on' : ''} onClick={() => place(t.id, h.id, w)}>
                      {w === 'skip' ? 'Skip' : w === 'floor' ? 'Floor' : 'Ceiling'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </details>
      ))}

      <details className="fold">
        <summary>Edit habits</summary>
        <div className="habit-edit">
          {state.habits.map((h) => (
            <div key={h.id} className="he-row">
              <input value={h.label} aria-label="Habit name"
                onChange={(e) => update((s) => { s.habits.find((x) => x.id === h.id).label = e.target.value; })} />
              {h.kind === 'number' && (
                <label className="he-target">Target
                  <input inputMode="decimal" value={h.target}
                    onChange={(e) => update((s) => { s.habits.find((x) => x.id === h.id).target = Number(e.target.value) || 0; })} />
                  <span>{h.unit}</span>
                </label>
              )}
              <button type="button" className="ghost-x" aria-label={`Remove ${h.label}`} onClick={() => update((s) => {
                s.habits = s.habits.filter((x) => x.id !== h.id);
                s.dayTypes.forEach((t) => { t.floor = t.floor.filter((x) => x !== h.id); t.ceiling = t.ceiling.filter((x) => x !== h.id); });
              })}>×</button>
            </div>
          ))}
          <form className="add-row" onSubmit={(e) => {
            e.preventDefault();
            if (!newLabel.trim()) return;
            const id = uid();
            update((s) => {
              s.habits.push(newKind === 'number'
                ? { id, label: newLabel.trim(), kind: 'number', target: 1, unit: '', step: 1 }
                : { id, label: newLabel.trim(), kind: 'check' });
              s.dayTypes.forEach((t) => t.ceiling.push(id));
            });
            setNewLabel('');
          }}>
            <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="New habit" aria-label="New habit" />
            <select value={newKind} onChange={(e) => setNewKind(e.target.value)} aria-label="Habit type">
              <option value="check">Tick off</option>
              <option value="number">Count</option>
            </select>
            <button type="submit" className="btn small">Add</button>
          </form>
        </div>
      </details>
    </Section>
  );
}

function DontsEditor() {
  const { state, update } = useStore();
  const [draft, setDraft] = useState('');
  return (
    <Section title="Don'ts in 2027">
      <p className="muted">Set an allowance for any rule with planned exceptions, like sugar twice a month.</p>
      <div className="donts-edit">
        {state.donts.map((d) => (
          <div key={d.id} className="he-row">
            <input value={d.text} aria-label="Rule"
              onChange={(e) => update((s) => { s.donts.find((x) => x.id === d.id).text = e.target.value; })} />
            <label className="he-target">Allowed
              <input inputMode="numeric" value={d.allowance}
                onChange={(e) => update((s) => { s.donts.find((x) => x.id === d.id).allowance = Number(e.target.value) || 0; })} />
              <span>/mo</span>
            </label>
            <button type="button" className="ghost-x" aria-label={`Remove ${d.text}`}
              onClick={() => update((s) => { s.donts = s.donts.filter((x) => x.id !== d.id); })}>×</button>
          </div>
        ))}
        <form className="add-row" onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          update((s) => { s.donts.push({ id: uid(), text: draft.trim(), allowance: 0 }); });
          setDraft('');
        }}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a rule" aria-label="Add a rule" />
          <button type="submit" className="btn small">Add</button>
        </form>
      </div>
    </Section>
  );
}

function WeeklyEditor() {
  const { state, update } = useStore();
  const [draft, setDraft] = useState('');
  return (
    <Section title="Weekly session targets">
      <div className="donts-edit">
        {state.weeklyTargets.map((t) => (
          <div key={t.id} className="he-row">
            <input value={t.label} aria-label="Session name"
              onChange={(e) => update((s) => { s.weeklyTargets.find((x) => x.id === t.id).label = e.target.value; })} />
            <label className="he-target">Per week
              <input inputMode="numeric" value={t.target}
                onChange={(e) => update((s) => { s.weeklyTargets.find((x) => x.id === t.id).target = Number(e.target.value) || 0; })} />
            </label>
            <button type="button" className="ghost-x" aria-label={`Remove ${t.label}`}
              onClick={() => update((s) => { s.weeklyTargets = s.weeklyTargets.filter((x) => x.id !== t.id); })}>×</button>
          </div>
        ))}
        <form className="add-row" onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          update((s) => { s.weeklyTargets.push({ id: uid(), label: draft.trim(), target: 1 }); });
          setDraft('');
        }}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a weekly session" aria-label="Add a weekly session" />
          <button type="submit" className="btn small">Add</button>
        </form>
      </div>
    </Section>
  );
}

function Sync() {
  const { user, syncStatus, reconcile } = useStore();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const STATUS = {
    off: 'Sync isn\'t set up yet, so everything is saved on this device only.',
    'signed-out': 'Sign in to sync between your phone and laptop.',
    syncing: 'Syncing…',
    synced: 'Synced. Changes save to the cloud a moment after you make them.',
    offline: 'You\'re offline. Changes are saved here and will sync when you\'re back.',
    error: 'The last sync didn\'t go through. Tap Sync now to try again.',
  };

  return (
    <Section title="Sync">
      <p className={`sync-status ${syncStatus}`}>{STATUS[syncStatus]}</p>
      {!syncConfigured && (
        <p className="muted">To turn on sync, add your Supabase keys in Vercel. The README walks through it in about 10 minutes.</p>
      )}
      {syncConfigured && !user && (
        !sent ? (
          <form className="add-row" onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true); setMsg('');
            try { await sendCode(email.trim()); setSent(true); setMsg('Check your email for a 6-digit code.'); }
            catch (err) { setMsg(`Couldn't send the code: ${err.message}`); }
            setBusy(false);
          }}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Your email" required />
            <button type="submit" className="btn small" disabled={busy}>Send code</button>
          </form>
        ) : (
          <form className="add-row" onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true); setMsg('');
            try { await verifyCode(email.trim(), code.trim()); setMsg(''); }
            catch (err) { setMsg(`That code didn't work: ${err.message}`); }
            setBusy(false);
          }}>
            <input inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} placeholder="6-digit code" aria-label="6-digit code" required />
            <button type="submit" className="btn small" disabled={busy}>Sign in</button>
          </form>
        )
      )}
      {msg && <p className="muted">{msg}</p>}
      {user && (
        <div className="row-gap">
          <span className="muted">Signed in as {user.email}</span>
          <button type="button" className="btn ghost small" onClick={() => reconcile(user)}>Sync now</button>
          <button type="button" className="btn ghost small" onClick={() => signOut()}>Sign out</button>
        </div>
      )}
    </Section>
  );
}

function Backup() {
  const { state, replaceAll } = useStore();
  const fileRef = useRef(null);
  const [msg, setMsg] = useState('');
  return (
    <Section title="Backup">
      <div className="row-gap">
        <button type="button" className="btn ghost small" onClick={() => {
          const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `annaverse-backup-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
        }}>Download backup</button>
        <button type="button" className="btn ghost small" onClick={() => fileRef.current?.click()}>Restore from backup</button>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            const data = JSON.parse(await file.text());
            if (!data.habits || !data.days) throw new Error('not an Arc backup');
            replaceAll({ ...makeDefaultState(), ...data, updatedAt: Date.now() });
            setMsg('Backup restored.');
          } catch (err) { setMsg(`Couldn't restore: ${err.message}`); }
          e.target.value = '';
        }} />
      </div>
      {msg && <p className="muted">{msg}</p>}
    </Section>
  );
}
