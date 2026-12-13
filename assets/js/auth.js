// Prijava z Google prek Supabase Auth.
import { CONFIG } from './config.js';

let client = null;

export function getClient() {
  if (client) return client;
  if (!CONFIG.supabase.url || !CONFIG.supabase.anonKey) return null;
  return import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
    .then(({ createClient }) => {
      client = createClient(CONFIG.supabase.url, CONFIG.supabase.anonKey, {
        auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true }
      });
      return client;
    });
}

export async function signInWithGoogle() {
  const sb = await getClient();
  if (!sb) return false;
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: CONFIG.siteUrl }
  });
  if (error) throw error;
  return true;
}
