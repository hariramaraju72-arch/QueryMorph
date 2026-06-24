import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || key === 'your-supabase-anon-key') {
    return null;
  }

  if (!url.startsWith('http')) {
    url = `https://${url}.supabase.co`;
  }

  return createBrowserClient(url, key);
}
