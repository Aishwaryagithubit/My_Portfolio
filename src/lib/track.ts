import { hasSupabase } from './config';
import { sb } from './supabase';

/** Anonymous, cookie-free analytics stored in Supabase (insert-only for visitors). */
function sid() {
  try {
    let s = localStorage.getItem('aw_sid');
    if (!s) {
      s = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem('aw_sid', s);
    }
    return s;
  } catch {
    return null;
  }
}
const BOT = /bot|crawl|spider|slurp|headless|lighthouse/i;

export function track(type: string, meta?: Record<string, any>) {
  if (!hasSupabase || BOT.test(navigator.userAgent) || location.pathname.startsWith('/admin')) return;
  const row = { type, path: location.pathname, ref: document.referrer || null, sid: sid(), meta: meta || null };
  sb()
    .then((c) => c.from('analytics_events').insert(row))
    .catch(() => {});
}
