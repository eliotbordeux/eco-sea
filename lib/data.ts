import type { DataApi } from './api';
import { demoApi } from './demo';
import { supabaseApi } from './supabase';

/** Mode Supabase si les deux variables d'environnement sont définies, sinon mode démo (localStorage). */
export const isDemo = !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const api: DataApi = isDemo ? demoApi : supabaseApi;
