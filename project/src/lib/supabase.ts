import { createClient } from '@supabase/supabase-js';
import { mockFetch } from './mockfetch';

const MOCK = import.meta.env.VITE_MOCK === 'true';
const url = MOCK ? 'http://preview.local' : (import.meta.env.VITE_SUPABASE_URL as string);
const anonKey = MOCK ? 'preview' : (import.meta.env.VITE_SUPABASE_ANON_KEY as string);

export const supabase = createClient(url, anonKey, MOCK ? { global: { fetch: mockFetch } } : undefined);
