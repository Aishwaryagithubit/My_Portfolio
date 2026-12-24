import { esc } from '../../lib/ui';
import { sb } from '../../lib/supabase';
import { seed } from '../../lib/seed';
import { db } from '../api';
import { toast } from '../feedback';

const countPublished = (list: { status: string }[]) => list.filter((x) => x.status === 'published').length;

export async function overview(view: HTMLElement) {
  const c = await sb();
  const [settings, products, world, workshops, entries, media, inq, act, ev] = await Promise.all([
    db.settings(),
    db.all('products'),
    db.all('world_items'),
    db.all('workshops'),
    db.all('gallery_entries'),
    c.from('gallery_media').select('id', { count: 'exact', head: true }),
    db.all('inquiries'),
    c.from('activity_log').select('*').order('at', { ascending: false }).limit(10),
    c
      .from('analytics_events')
      .select('sid', { count: 'exact' })
      .eq('type', 'pageview')
      .gte('at', new Date(Date.now() - 30 * 864e5).toISOString())
      .limit(5000),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = workshops.filter(
    (w) => w.status === 'published' && (!w.date || (w.end_date || w.date) >= today),
  ).length;
  const visitors = new Set((ev.data || []).map((r: any) => r.sid).filter(Boolean)).size;
  const empty = !settings.length;
  view.innerHTML = `
  <div class="admin-top"><div><h1>Hello ✦</h1><p>Here's what's happening on your website.</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><a href="#/gallery/new" class="a-btn primary">+ New gallery entry</a><a href="#/products" class="a-btn">+ Product</a></div></div>
  ${
    empty
      ? `<div class="panel" style="margin-bottom:18px;border-color:var(--wine)"><h2>Your database is empty</h2>
    <p class="muted">The public site is showing the built-in starter content. Import it into Supabase so you can edit everything from here.</p>
    <button class="a-btn primary" id="import">Import starter content</button></div>`
      : ''
  }
  <div class="stats">
    ${[
      ['Published products', countPublished(products), '#/products'],
      ['Published content items', countPublished(world), '#/my-world'],
      [
        'Gallery entries',
        entries.length,
        '#/gallery',
        `${countPublished(entries)} published · ${media.count || 0} photos`,
      ],
      ['Upcoming workshops', upcoming, '#/workshops'],
      ['New inquiries', inq.filter((i) => i.status === 'new').length, '#/inquiries'],
      ['Page views (30 days)', ev.count || 0, '#/analytics', `${visitors} unique visitors`],
    ]
      .map(
        ([k, n, h, sub]) =>
          `<a href="${h}" class="stat"><div class="n">${n}</div><div class="k">${k}</div>${sub ? `<div class="k" style="font-weight:500;font-size:.78rem">${sub}</div>` : ''}</a>`,
      )
      .join('')}
  </div>
  <div class="a-grid2" style="margin-top:18px">
    <div class="panel"><h2>Recent content updates</h2><div class="kv">${(act.data || []).map((x: any) => `<div><span><b style="text-transform:capitalize">${esc(x.action)}</b> ${esc(x.entity)} — ${esc(x.title)}</span><span class="muted" style="flex:none">${new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span></div>`).join('') || '<p class="muted">No updates yet.</p>'}</div></div>
    <div class="panel"><h2>Website analytics</h2>${(ev.count || 0) === 0 ? '<p class="muted">No visits recorded yet. Real numbers appear here as soon as people visit the site.</p>' : `<p><b>${ev.count}</b> page views and <b>${visitors}</b> unique visitors in the last 30 days.</p>`}<a href="#/analytics" class="a-btn">Full analytics</a></div>
  </div>`;
  view.querySelector('#import')?.addEventListener('click', async (e) => {
    const b = e.currentTarget as HTMLButtonElement;
    b.disabled = true;
    b.textContent = 'Importing…';
    try {
      for (const [k, v] of Object.entries(seed.settings)) await db.saveSetting(k, v);
      for (const t of [
        'products',
        'world_items',
        'workshops',
        'links',
        'gallery_categories',
        'gallery_entries',
        'gallery_media',
      ] as const)
        await db.upsert(t, (seed as any)[t]);
      await db.log('imported', 'site', 'Starter content');
      toast('Starter content imported ✓');
      overview(view);
    } catch (err: any) {
      toast(err.message, true);
      b.disabled = false;
      b.textContent = 'Import starter content';
    }
  });
}
