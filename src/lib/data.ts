import { hasSupabase, WEB3FORMS_KEY } from './config';
import { sb } from './supabase';
import { seed } from './seed';
import type { Entry, GalleryCategory, GalleryMedia, GalleryPerson, Item, Table } from './types';

/** Use the starter content when Supabase isn't configured or hasn't been filled yet. */
let mode: Promise<'db' | 'seed'> | null = null;
function source() {
  if (!mode)
    mode = (async () => {
      if (!hasSupabase) return 'seed' as const;
      try {
        const c = await sb();
        const { count, error } = await c.from('site_settings').select('key', { count: 'exact', head: true });
        return !error && (count || 0) > 0 ? ('db' as const) : ('seed' as const);
      } catch {
        return 'seed' as const;
      }
    })();
  return mode;
}

const bySort = (a: Item, b: Item) =>
  (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.created_at.localeCompare(b.created_at);

export async function getSettings(): Promise<Record<string, any>> {
  const out: Record<string, any> = structuredClone(seed.settings);
  if ((await source()) === 'db') {
    const { data } = await (await sb()).from('site_settings').select('key,value');
    for (const r of data || []) out[r.key] = { ...(out[r.key] || {}), ...(r.value || {}) };
  }
  return out;
}

export async function listPublished(table: Table): Promise<Item[]> {
  if ((await source()) === 'seed') return (seed[table] as Item[]).filter((x) => x.status === 'published').sort(bySort);
  const { data, error } = await (
    await sb()
  )
    .from(table)
    .select('*')
    .eq('status', 'published')
    .order('sort_order')
    .order('created_at');
  if (error) throw error;
  return data as Item[];
}

/** preview=true returns drafts too — only works for a signed-in admin (enforced by Supabase RLS). */
export async function getBySlug(table: Table, slug: string, preview = false): Promise<Item | null> {
  if ((await source()) === 'seed')
    return (seed[table] as Item[]).find((x) => x.slug === slug && (preview || x.status === 'published')) || null;
  let q = (await sb()).from(table).select('*').eq('slug', slug);
  if (!preview) q = q.eq('status', 'published');
  const { data } = await q.maybeSingle();
  return (data as Item) || null;
}

async function galleryRaw(preview = false) {
  if ((await source()) === 'seed') {
    return {
      entries: seed.gallery_entries.filter((e) => preview || e.status === 'published'),
      media: seed.gallery_media,
      categories: seed.gallery_categories,
      people: [] as GalleryPerson[],
    };
  }
  const c = await sb();
  let eq = c.from('gallery_entries').select('*');
  if (!preview) eq = eq.eq('status', 'published');
  const [e, m, k, p] = await Promise.all([
    eq,
    c.from('gallery_media').select('*').order('display_order'),
    c.from('gallery_categories').select('*').order('display_order'),
    c.from('gallery_people').select('*').eq('permission_confirmed', true),
  ]);
  return {
    entries: e.data || [],
    media: (m.data || []) as GalleryMedia[],
    categories: (k.data || []) as GalleryCategory[],
    people: (p.data || []) as GalleryPerson[],
  };
}

function hydrate(raw: Awaited<ReturnType<typeof galleryRaw>>): Entry[] {
  return raw.entries
    .map((e: any) => ({
      ...e,
      media: raw.media.filter((m) => m.gallery_entry_id === e.id).sort((a, b) => a.display_order - b.display_order),
      category: raw.categories.find((c) => c.id === e.category_id) || null,
      year: e.event_date ? String(e.event_date).slice(0, 4) : null,
    }))
    .filter((e: Entry) => e.media.length)
    .sort((a: Entry, b: Entry) =>
      String(b.event_date || b.published_at || b.created_at).localeCompare(
        String(a.event_date || a.published_at || a.created_at),
      ),
    );
}

export async function getGallery() {
  const raw = await galleryRaw();
  const entries = hydrate(raw);
  const categories = raw.categories
    .sort((a, b) => a.display_order - b.display_order)
    .map((c) => ({ ...c, count: entries.filter((e) => e.category_id === c.id).length }))
    .filter((c) => c.count > 0);
  return { entries, categories };
}

export async function getFeaturedMoments(limit = 6) {
  return (await getGallery()).entries.filter((e) => e.featured).slice(0, limit);
}

export async function getGalleryEntry(slug: string, preview = false) {
  const raw = await galleryRaw(preview);
  const all = hydrate(raw);
  const entry = all.find((e) => e.slug === slug);
  if (!entry || (!preview && entry.status !== 'published')) return null;
  const others = all.filter((x) => x.id !== entry.id && x.status === 'published');
  const related = [
    ...others.filter((x) => x.category_id === entry.category_id),
    ...others.filter((x) => x.featured),
    ...others,
  ]
    .filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i)
    .slice(0, 3);
  return { entry, related, people: raw.people.filter((p) => p.gallery_entry_id === entry.id) };
}

export async function getWorkshops() {
  const items = await listPublished('workshops');
  const today = new Date().toISOString().slice(0, 10);
  const end = (w: Item) => w.end_date || w.date;
  const isPast = (w: Item) => !!end(w) && end(w) < today;
  return {
    upcoming: items
      .filter((w) => !isPast(w))
      .sort((a, b) => String(a.date || '9999').localeCompare(String(b.date || '9999'))),
    past: items.filter(isPast).sort((a, b) => String(b.date).localeCompare(String(a.date))),
  };
}

type Inquiry = { name: string; email: string; subject: string; type: string; message: string };

/** Emails the message to the site owner through Web3Forms (https://web3forms.com), so no backend is needed. */
async function emailInquiry(d: Inquiry) {
  if (!WEB3FORMS_KEY) throw new Error('WEB3FORMS_KEY is empty in src/lib/config.ts');
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      access_key: WEB3FORMS_KEY,
      subject: `Portfolio message: ${d.subject || d.type || d.name}`,
      name: d.name,
      email: d.email,
      replyto: d.email,
      topic: d.type,
      message: d.message,
    }),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.success) throw new Error(out.body?.message || out.message || `Email service error ${res.status}`);
}

/** Emails the message and, when Supabase is connected, also saves it to the dashboard. Fails only if both fail. */
export async function sendInquiry(d: Inquiry) {
  const jobs = [emailInquiry(d)];
  if (hasSupabase) jobs.push(saveInquiry(d));
  const results = await Promise.allSettled(jobs);
  const failed = results.filter((r) => r.status === 'rejected');
  failed.forEach((r) => console.error('Contact form:', r.reason));
  if (failed.length === results.length) throw new Error('Message was not delivered');
}

async function saveInquiry(d: Inquiry) {
  const { error } = await (await sb()).from('inquiries').insert({ id: crypto.randomUUID(), ...d, status: 'new' });
  if (error) throw error;
}
