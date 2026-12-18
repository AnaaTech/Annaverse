import { useEffect, useState } from 'react';
import { StoreProvider, useStore } from './store';
import Today from './screens/Today';
import Week from './screens/Week';
import Goals from './screens/Goals';
import Money from './screens/Money';
import Me from './screens/Me';

const TABS = [
  { id: 'today', label: 'Today', icon: 'M5 13a7 7 0 0 0 14 0V8H5zM19 10h1.5a2.5 2.5 0 0 1 0 5H19M4 20h16' },
  { id: 'week', label: 'Week', icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
  { id: 'goals', label: 'Goals', icon: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z' },
  { id: 'money', label: 'Money', icon: 'M3 7h18v12H3zM3 11h18M7 15h3' },
  { id: 'me', label: 'Me', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6' },
];

function Shell() {
  const { state, syncStatus } = useStore();
  const [tab, setTab] = useState(() => location.hash.slice(1) || 'today');
  useEffect(() => {
    history.replaceState(null, '', `#${tab}`);
    window.scrollTo(0, 0);
  }, [tab]);

  const Screen = { today: Today, week: Week, goals: Goals, money: Money, me: Me }[tab] || Today;

  return (
    <div className="app">
      <aside className="side">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">27</span>
          <div>
            <p className="brand-name">AnnaVerse</p>
            <p className="brand-sub">{state.semester.name}</p>
          </div>
        </div>
        <p className="side-motto">{state.profile.motto}</p>
        <span className={`sync-dot ${syncStatus}`} title={`Sync: ${syncStatus}`} />
      </aside>
      <main>
        <Screen go={setTab} />
      </main>
      <nav className="tabs" aria-label="Sections">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => setTab(t.id)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
