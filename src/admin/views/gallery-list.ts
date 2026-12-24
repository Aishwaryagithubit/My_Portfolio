import { esc } from '../../lib/ui';
import { sb } from '../../lib/supabase';
import { db, now, uuid, uniqueSlug } from '../api';
import { toast, confirmDelete, badge } from '../feedback';

export async function galleryList(view: HTMLElement) {
  const c = await sb();
  let [entries, cats, mediaRows] = await Promise.all([
    db.all('gallery_entries'),
    db.all('gallery_categories', 'display_order'),
    c
      .from('gallery_media')
      .select('gallery_entry_id,media_url,display_order')
      .order('display_order')
      .then((r) => r.data || []),
  ]);
  entries.sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
  const cover = (id: string) => mediaRows.find((m: any) => m.gallery_entry_id === id)?.media_url;
  const n = (id: string) => mediaRows.filter((m: any) => m.gallery_entry_id === id).length;
  let filter = 'all',
    cat = 'all',
    q = '',
    editing = '';
  const render = () => {
    const shown = entries.filter(
      (e) =>
        (filter === 'all' || e.status === filter) &&
        (cat === 'all' || e.category_id === cat) &&
        (!q || e.title.toLowerCase().includes(q.toLowerCase())),
    );
    view.innerHTML = `<div class="admin-top"><div><h1>Gallery</h1><p>${entries.filter((e) => e.status === 'published').length} published · ${entries.length} entries · ${mediaRows.length} photos</p></div><a href="#/gallery/new" class="a-btn primary">+ New gallery entry</a></div>
    <div class="gal-admin" style="display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:18px;align-items:start">
      <div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
        <div class="seg">${['all', 'published', 'draft', 'archived'].map((s) => `<button class="${filter === s ? 'on' : ''}" data-s="${s}" style="text-transform:capitalize">${s}</button>`).join('')}</div>
        <select class="a-input" id="cat" style="width:auto"><option value="all">All categories</option>${cats.map((c) => `<option value="${c.id}" ${cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        <input class="a-input" id="q" placeholder="Search…" value="${esc(q)}" style="flex:1 1 160px"></div>
        <div class="a-list">${
          shown
            .map(
              (
                e,
              ) => `<div class="a-row">${cover(e.id) ? `<img class="thumb" src="${esc(cover(e.id))}" alt="">` : '<div class="thumb"></div>'}
          <a href="#/gallery/${e.id}" class="info"><b>${esc(e.title)}</b><small>${esc([cats.find((c) => c.id === e.category_id)?.name || 'Uncategorised', `${n(e.id)} photo${n(e.id) === 1 ? '' : 's'}`, e.event_date].filter(Boolean).join(' · '))}</small></a>
          ${badge(e.status)}<button class="a-btn icon" data-feat="${e.id}" title="${e.featured ? 'Featured on homepage' : 'Feature on homepage'}" aria-pressed="${!!e.featured}">${e.featured ? '★' : '☆'}</button>
          <a class="a-btn" href="#/gallery/${e.id}">Edit</a></div>`,
            )
            .join('') || '<div class="panel muted">No entries match.</div>'
        }</div></div>
      <div class="panel"><h2>Categories</h2><div class="a-list">${cats
        .map(
          (c, i) =>
            `<div style="border:1px solid #f0dfdb;border-radius:12px;padding:10px">${
              editing === c.id
                ? `<div style="display:grid;gap:6px"><input class="a-input" id="cn" value="${esc(c.name)}" aria-label="Name"><textarea class="a-input" id="cd" style="min-height:60px" aria-label="Description">${esc(c.description || '')}</textarea><div style="display:flex;gap:6px"><button class="a-btn primary" data-csave="${c.id}">Save</button><button class="a-btn" data-ccancel>Cancel</button></div></div>`
                : `<div style="display:flex;gap:4px;align-items:center"><span style="flex:1;font-weight:700;font-size:.9rem">${esc(c.name)} <small class="muted">(${entries.filter((e) => e.category_id === c.id).length})</small></span>
          <button class="a-btn icon" data-cmv="${i}:-1" aria-label="Move up">↑</button><button class="a-btn icon" data-cmv="${i}:1" aria-label="Move down">↓</button><button class="a-btn icon" data-cedit="${c.id}" aria-label="Edit">✎</button><button class="a-btn icon danger" data-cdel="${c.id}" aria-label="Delete">✕</button></div>`
            }</div>`,
        )
        .join('')}</div>
        <div style="display:flex;gap:6px;margin-top:12px"><input class="a-input" id="newcat" placeholder="New category"><button class="a-btn primary" id="addcat">+</button></div></div>
    </div><style>@media (max-width:1100px){.gal-admin{grid-template-columns:1fr!important}}</style>`;
    view.querySelectorAll<HTMLElement>('[data-s]').forEach((b) =>
      b.addEventListener('click', () => {
        filter = b.dataset.s!;
        render();
      }),
    );
    view.querySelector<HTMLSelectElement>('#cat')!.addEventListener('change', (e) => {
      cat = (e.target as HTMLSelectElement).value;
      render();
    });
    const qi = view.querySelector<HTMLInputElement>('#q')!;
    qi.addEventListener('change', () => {
      q = qi.value;
      render();
    });
    view.querySelectorAll<HTMLElement>('[data-feat]').forEach((b) =>
      b.addEventListener('click', async () => {
        const e = entries.find((x) => x.id === b.dataset.feat)!;
        try {
          await db.update('gallery_entries', e.id, { featured: !e.featured, updated_at: now() });
          e.featured = !e.featured;
          toast(e.featured ? 'Featured on the homepage' : 'Removed from featured');
          render();
        } catch (err: any) {
          toast(err.message, true);
        }
      }),
    );
    const add = async () => {
      const name = view.querySelector<HTMLInputElement>('#newcat')!.value.trim();
      if (!name) return;
      const t = now();
      const row = {
        id: uuid(),
        name,
        slug: uniqueSlug(
          name,
          cats.map((c) => c.slug),
        ),
        description: '',
        display_order: cats.length,
        created_at: t,
        updated_at: t,
      };
      try {
        await db.upsert('gallery_categories', row);
        await db.log('created', 'gallery category', name);
        cats.push(row);
        toast('Category added');
        render();
      } catch (e: any) {
        toast(e.message, true);
      }
    };
    view.querySelector('#addcat')!.addEventListener('click', add);
    view.querySelector<HTMLInputElement>('#newcat')!.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') add();
    });
    view.querySelectorAll<HTMLElement>('[data-cedit]').forEach((b) =>
      b.addEventListener('click', () => {
        editing = b.dataset.cedit!;
        render();
      }),
    );
    view.querySelector('[data-ccancel]')?.addEventListener('click', () => {
      editing = '';
      render();
    });
    view.querySelector<HTMLElement>('[data-csave]')?.addEventListener('click', async (e) => {
      const c = cats.find((x) => x.id === (e.currentTarget as HTMLElement).dataset.csave)!;
      const name = view.querySelector<HTMLInputElement>('#cn')!.value.trim();
      if (!name) return toast('Name is required', true);
      const patch = {
        name,
        slug: uniqueSlug(
          name,
          cats.filter((x) => x.id !== c.id).map((x) => x.slug),
        ),
        description: view.querySelector<HTMLTextAreaElement>('#cd')!.value,
        updated_at: now(),
      };
      try {
        await db.update('gallery_categories', c.id, patch);
        Object.assign(c, patch);
        editing = '';
        toast('Category saved');
        render();
      } catch (err: any) {
        toast(err.message, true);
      }
    });
    view.querySelectorAll<HTMLElement>('[data-cdel]').forEach((b) =>
      b.addEventListener('click', async () => {
        const c = cats.find((x) => x.id === b.dataset.cdel)!;
        if (!confirmDelete(c.name)) return;
        try {
          await db.remove('gallery_categories', c.id);
          cats = cats.filter((x) => x.id !== c.id);
          entries.forEach((e) => {
            if (e.category_id === c.id) e.category_id = null;
          });
          toast('Category deleted — its entries are now uncategorised');
          render();
        } catch (err: any) {
          toast(err.message, true);
        }
      }),
    );
    view.querySelectorAll<HTMLElement>('[data-cmv]').forEach((b) =>
      b.addEventListener('click', async () => {
        const [i, d] = b.dataset.cmv!.split(':').map(Number);
        const j = i + d;
        if (j < 0 || j >= cats.length) return;
        [cats[i], cats[j]] = [cats[j], cats[i]];
        render();
        try {
          await Promise.all(cats.map((c, k) => db.update('gallery_categories', c.id, { display_order: k })));
        } catch (e: any) {
          toast(e.message, true);
        }
      }),
    );
  };
  render();
}
