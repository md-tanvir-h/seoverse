import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';
import { isDbData } from './types';

const DEMO_EMAIL = 'demo@seoverse.app';
const DEMO_PASS = 'demo1234';

export function useAuth() {
  const [session, setSession] = useState<unknown>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = (email: string, password: string) => supabase.auth.signInWithPassword({ email, password });

  const signUp = async (email: string, password: string) => {
    const res = await supabase.auth.signUp({ email, password });
    if (res.error) return res;
    if (!res.data.session) {
      return supabase.auth.signInWithPassword({ email, password });
    }
    return res;
  };

  const demoSignIn = () => signIn(DEMO_EMAIL, DEMO_PASS);

  return { session, ready, signIn, signUp, demoSignIn, demoEmail: DEMO_EMAIL, demoPass: DEMO_PASS };
}

/** Generic live data hook backed by a Supabase table. */
export function useTable<T extends { id: string }>(table: string) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const mounted = useRef(true);

  const refresh = useCallback(async () => {
    const res = await supabase.from(table).select('*').order('created_at', { ascending: false });
    if (!mounted.current) return;
    try { setRows(isDbData<T[]>(res as never)); } catch { setRows([]); }
    setLoading(false);
  }, [table]);

  useEffect(() => {
    mounted.current = true;
    refresh();
    const channel = supabase
      .channel(`rt-${table}`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, () => refresh())
      .subscribe();
    return () => { mounted.current = false; supabase.removeChannel(channel); };
  }, [refresh, table]);

  const insert = async (row: Partial<T>) => {
    const { error } = await supabase.from(table).insert(row);
    if (error) throw error;
    await refresh();
  };

  const update = async (id: string, patch: Partial<T>) => {
    const { error } = await supabase.from(table).update(patch).eq('id', id);
    if (error) throw error;
    await refresh();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw error;
    await refresh();
  };

  return { rows, loading, refresh, insert, update, remove };
}

/** Ensures the demo account exists and the workspace has seed data. */
export async function ensureDemoAccount() {
  const { error } = await supabase.auth.signInWithPassword({ email: DEMO_EMAIL, password: DEMO_PASS });
  if (error && /invalid login/i.test(error.message)) {
    await supabase.auth.signUp({ email: DEMO_EMAIL, password: DEMO_PASS });
    await supabase.auth.signInWithPassword({ email: DEMO_EMAIL, password: DEMO_PASS });
  }
}
