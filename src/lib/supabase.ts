import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/** Demo build (VITE_DEMO=1): the database runs inside the browser, nothing is sent anywhere */
export const isDemo = import.meta.env.VITE_DEMO === '1';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** true when the .env file with the Supabase project keys is present (or in demo mode) */
export const isConfigured = isDemo || Boolean(url && key && !url.includes('YOUR-PROJECT'));

// the condition is replaced at build time, so the normal build contains no demo code
const demoFetch: typeof fetch | undefined = import.meta.env.VITE_DEMO === '1'
  ? async (input, init) => (await import('../demo/backend')).demoFetch(input, init) : undefined;

// Only the public "anon" key is used in the browser. Security is enforced by
// Row Level Security policies and server-side SQL functions in Supabase.
export const supabase: SupabaseClient = createClient(
  isDemo ? 'https://demo.it-olymp.local' : isConfigured ? url! : 'https://not-configured.supabase.co',
  isDemo ? 'demo' : isConfigured ? key! : 'not-configured',
  {
    // PKCE puts the login code in ?code=… which works with the #/ routes of the app
    auth: { flowType: 'pkce', detectSessionInUrl: !isDemo, persistSession: true },
    ...(demoFetch ? { global: { fetch: demoFetch } } : {}),
  },
);

/** Where e-mail links (confirmation, password reset) should return to */
export const appUrl = (query = '') => `${window.location.origin}${window.location.pathname}${query}`;
