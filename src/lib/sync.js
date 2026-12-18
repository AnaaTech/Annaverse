import { createClient } from '@supabase/supabase-js';

// Tidy up common copy-paste mistakes: spaces, quotes, a "NAME=" prefix, a missing https://
const clean = (v) => String(v || '').trim().replace(/^[A-Z_]+=/, '').replace(/^["']|["']$/g, '').trim();
let url = clean(import.meta.env.VITE_SUPABASE_URL);
const key = clean(import.meta.env.VITE_SUPABASE_ANON_KEY);
if (url && !/^https?:\/\//.test(url)) url = `https://${url}`;
url = url.replace(/\/+$/, '');

let client = null;
export let syncError = '';
if (url && key) {
  try {
    client = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } });
  } catch (e) {
    // A bad key or address should never stop the app from opening.
    syncError = `Sync settings in Vercel look wrong: ${e.message}`;
    console.error(e);
  }
}
export const supabase = client;
export const syncConfigured = Boolean(client);

const TABLE = 'arc_state';

export async function pullRemote(userId) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('data, updated_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data ? data.data : null;
}

export async function pushRemote(userId, state) {
  const { error } = await supabase
    .from(TABLE)
    .upsert({ user_id: userId, data: state, updated_at: new Date(state.updatedAt || Date.now()).toISOString() });
  if (error) throw error;
}

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  // If "Confirm email" is still on in Supabase, there is no session yet.
  return Boolean(data.session);
}

export async function signOut() {
  await supabase.auth.signOut();
}
