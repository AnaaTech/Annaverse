import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { makeDefaultState } from './data/defaults';
import { supabase, syncConfigured, pullRemote, pushRemote } from './lib/sync';

const KEY = 'arc2027:state';
const Ctx = createContext(null);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return makeDefaultState();
    const saved = JSON.parse(raw);
    // Fill in anything added to the app since this copy was saved.
    return { ...makeDefaultState(), ...saved };
  } catch {
    return makeDefaultState();
  }
}

function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: the app keeps working in memory */
  }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState(syncConfigured ? 'signed-out' : 'off');
  const pushTimer = useRef(null);
  const lastPushed = useRef(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  const update = useCallback((mutate) => {
    setState((prev) => {
      const next = structuredClone(prev);
      mutate(next);
      next.updatedAt = Date.now();
      save(next);
      return next;
    });
  }, []);

  const replaceAll = useCallback((next) => {
    save(next);
    setState(next);
  }, []);

  // Pull from the cloud and keep whichever copy is newer.
  const reconcile = useCallback(async (u) => {
    if (!u) return;
    setSyncStatus('syncing');
    try {
      const remote = await pullRemote(u.id);
      const local = stateRef.current;
      if (remote && (remote.updatedAt || 0) > (local.updatedAt || 0)) {
        const merged = { ...makeDefaultState(), ...remote };
        save(merged);
        setState(merged);
        lastPushed.current = merged.updatedAt;
      } else if (!remote || (local.updatedAt || 0) > (remote.updatedAt || 0)) {
        await pushRemote(u.id, local);
        lastPushed.current = local.updatedAt;
      }
      setSyncStatus('synced');
    } catch (e) {
      console.error(e);
      setSyncStatus('error');
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) reconcile(u);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      const u = session?.user ?? null;
      setUser(u);
      setSyncStatus(u ? 'synced' : 'signed-out');
      if (u) reconcile(u);
    });
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        supabase.auth.getSession().then(({ data }) => data.session && reconcile(data.session.user));
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      sub.subscription.unsubscribe();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [reconcile]);

  // Push changes a moment after you stop tapping.
  useEffect(() => {
    if (!user || !state.updatedAt || state.updatedAt === lastPushed.current) return;
    clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(async () => {
      setSyncStatus('syncing');
      try {
        await pushRemote(user.id, stateRef.current);
        lastPushed.current = stateRef.current.updatedAt;
        setSyncStatus('synced');
      } catch (e) {
        console.error(e);
        setSyncStatus(navigator.onLine ? 'error' : 'offline');
      }
    }, 1200);
    return () => clearTimeout(pushTimer.current);
  }, [state, user]);

  return (
    <Ctx.Provider value={{ state, update, replaceAll, user, syncStatus, reconcile }}>
      {children}
    </Ctx.Provider>
  );
}

export const useStore = () => useContext(Ctx);
