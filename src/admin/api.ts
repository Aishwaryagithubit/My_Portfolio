import { sb } from '../lib/supabase';
import { BUCKET } from '../lib/config';

const COLUMNS: Record<string, string[]> = {
  products: [
    'id',
    'title',
    'slug',
    'tagline',
    'summary',
    'description',
    'cover',
    'images',
    'url',
    'stage',
    'category',
    'role',
    'year',
    'features',
    'tags',
    'sort_order',
    'featured',
    'status',
    'published_at',
    'created_at',
    'updated_at',
  ],
  world_items: [
    'id',
    'title',
    'slug',
    'type',
    'platform',
    'video_url',
    'url',
    'date',
    'summary',
    'body',
    'cover',
    'sort_order',
    'featured',
    'status',
    'published_at',
    'created_at',
    'updated_at',
  ],
  workshops: [
    'id',
    'title',
    'slug',
    'date',
    'end_date',
    'time',
    'mode',
    'location',
    'capacity',
    'registration_url',
    'audience',
    'summary',
    'description',
    'cover',
    'sort_order',
    'featured',
    'status',
    'published_at',
    'created_at',
    'updated_at',
  ],
  links: [
    'id',
    'title',
    'slug',
    'url',
    'category',
    'platform',
    'description',
    'sort_order',
    'featured',
    'status',
    'published_at',
    'created_at',
    'updated_at',
  ],
  gallery_categories: ['id', 'name', 'slug', 'description', 'display_order', 'created_at', 'updated_at'],
  gallery_entries: [
    'id',
    'title',
    'slug',
    'description',
    'category_id',
    'event_name',
    'event_role',
    'location',
    'event_date',
    'external_url',
    'memorable_moments',
    'meaning',
    'featured',
    'status',
    'published_at',
    'created_at',
    'updated_at',
  ],
  gallery_media: [
    'id',
    'gallery_entry_id',
    'media_url',
    'storage_key',
    'alt_text',
    'caption',
    'display_order',
    'width',
    'height',
    'created_at',
  ],
  gallery_people: [
    'id',
    'gallery_entry_id',
    'person_name',
    'professional_role',
    'organization',
    'context',
    'permission_confirmed',
    'created_at',
  ],
};
export const pick = (table: string, row: Record<string, any>) =>
  Object.fromEntries(Object.entries(row).filter(([k]) => COLUMNS[table].includes(k)));

export const now = () => new Date().toISOString();
export const uuid = () => crypto.randomUUID();
export function slugify(s: string) {
  return (
    (s || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'item'
  );
}
export function uniqueSlug(base: string, taken: string[]) {
  const b = slugify(base);
  let s = b,
    i = 2;
  const set = new Set(taken);
  while (set.has(s)) s = `${b}-${i++}`;
  return s;
}

async function q<T = any>(p: PromiseLike<{ data: any; error: any }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(error.message || 'Database error');
  return data as T;
}
export const db = {
  async all(table: string, order = 'created_at') {
    return q<any[]>((await sb()).from(table).select('*').order(order));
  },
  async upsert(table: string, rows: any | any[]) {
    return q<any[]>(
      (await sb())
        .from(table)
        .upsert(Array.isArray(rows) ? rows.map((r) => pick(table, r)) : pick(table, rows))
        .select(),
    );
  },
  async update(table: string, id: string, patch: any) {
    return q<any[]>((await sb()).from(table).update(pick(table, patch)).eq('id', id).select());
  },
  async remove(table: string, id: string) {
    return q((await sb()).from(table).delete().eq('id', id));
  },
  async removeWhere(table: string, col: string, val: string) {
    return q((await sb()).from(table).delete().eq(col, val));
  },
  async settings() {
    return q<any[]>((await sb()).from('site_settings').select('*'));
  },
  async saveSetting(key: string, value: any) {
    return q((await sb()).from('site_settings').upsert({ key, value, updated_at: now() }));
  },
  async log(action: string, entity: string, title: string) {
    try {
      await (await sb()).from('activity_log').insert({ id: uuid(), action, entity, title });
    } catch {}
  },
};

// ---------- Images ----------
export const ACCEPT = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const MAX_MB = 15;
export function validate(files: File[]) {
  const ok: File[] = [],
    errors: string[] = [];
  for (const f of files) {
    if (!ACCEPT.includes(f.type)) errors.push(`${f.name}: not a supported image (JPG, PNG, WebP, AVIF, GIF).`);
    else if (f.size > MAX_MB * 1024 * 1024) errors.push(`${f.name}: larger than ${MAX_MB} MB.`);
    else ok.push(f);
  }
  return { ok, errors };
}

/** Resize in the browser (max 2400px) and convert to WebP before uploading — fast pages, small storage. */
async function optimise(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  if (file.type === 'image/gif') {
    const b = await createImageBitmap(file);
    return { blob: file, width: b.width, height: b.height };
  }
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as any);
  const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale),
    h = Math.round(bmp.height * scale);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
  const blob: Blob = await new Promise((res, rej) =>
    c.toBlob((b) => (b ? res(b) : rej(new Error('Could not process image'))), 'image/webp', 0.84),
  );
  return { blob, width: w, height: h };
}

export async function uploadImage(file: File, onProgress?: (p: number) => void) {
  onProgress?.(0.15);
  const { blob, width, height } = await optimise(file);
  onProgress?.(0.45);
  const d = new Date();
  const ext = blob.type === 'image/gif' ? 'gif' : 'webp';
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}/${uuid()}.${ext}`;
  const c = await sb();
  const { error } = await c.storage
    .from(BUCKET)
    .upload(key, blob, { contentType: blob.type, cacheControl: '31536000', upsert: false });
  if (error) throw new Error(`${file.name}: ${error.message}`);
  onProgress?.(1);
  return { url: c.storage.from(BUCKET).getPublicUrl(key).data.publicUrl, key, width, height };
}
export async function deleteImages(keys: string[]) {
  const ks = keys.filter((k) => k && !k.startsWith('static/'));
  if (ks.length) await (await sb()).storage.from(BUCKET).remove(ks);
}

/** Activity-log verb for a status change (or a plain update). */
export function statusAction(before: string | undefined, after: string) {
  if (!before) return 'created';
  if (before === after) return 'updated';
  return after === 'published' ? 'published' : after === 'archived' ? 'archived' : 'unpublished';
}
