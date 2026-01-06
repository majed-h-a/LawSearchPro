
import { createClient } from '@supabase/supabase-js';

/**
 * Robust environment variable retrieval for both Vite (import.meta.env) 
 * and standard Node-like (process.env) environments.
 */
const getEnv = (key: string): string => {
  // @ts-ignore - Handle potential absence of process or import.meta
  const processEnv = typeof process !== 'undefined' ? process.env : {};
  // @ts-ignore
  const metaEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
  
  return metaEnv[key] || processEnv[key] || '';
};

const supabaseUrl = getEnv('VITE_SUPABASE_URL');
const supabaseAnonKey = getEnv('VITE_SUPABASE_ANON_KEY');

const isPlaceholder = !supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('placeholder');

if (isPlaceholder) {
  console.warn("Supabase Warning: Connection keys missing or using placeholders. Registry features are disabled.");
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

export const checkSupabaseConnection = () => {
  return {
    isConnected: !isPlaceholder,
    url: supabaseUrl || 'NOT_CONFIGURED',
    hasKey: !!supabaseAnonKey
  };
};
