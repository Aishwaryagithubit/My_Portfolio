import { esc } from '../../lib/ui';
import { COLLECTIONS } from '../content-config';
import { db, now, uuid, uniqueSlug, statusAction } from '../api';
import { mountForm } from '../fields';
import { toast, confirmDelete, badge } from '../feedback';
import { setDirtyGuard } from '../guard';

const countPublished = (list: { status: string }[]) => list.filter((x) => x.status === 'published').length;

export async function collectionView(view: HTMLElement, name: string) {
  const def = COLLECTIONS[name];
  let items = await db.all(name, 'sort_order');
  let filter = 'all',
    q = '';
  const list = () => {
    const shown = items.filter(
      (x) =>
        (filter === 'all' || x.status === filter) &&
        (!q || `${x.title} ${x.summary || ''}`.toLowerCase().includes(q.toLowerCase())),
    );
    view.innerHTML = `<div class="admin-top"><div><h1>${def.label}</h1><p>${countPublished(items)} published · ${items.length} total</p></div><button class="a-btn primary" id="new">+ New ${def.singular}</button></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px"><div class="seg">${['all', 'published', 'draft', 'archived'].map((s) => `<button class="${filter === s ? 'on' : ''}" data-s="${s}" style="text-transform:capitalize">${s}</button>`).join('')}</div>
      <input class="a-input" id="q" placeholder="Search…" value="${esc(q)}" style="max-width:320px"></div>
      <div class="a-list">${
        shown
          .map(
            (
              x,
            ) => `<div class="a-row">${x.cover ? `<img class="thumb" src="${esc(x.cover)}" alt="">` : '<div class="thumb"></div>'}
        <button class="info" data-edit="${x.id}" style="background:none;border:0;text-align:left;padding:0"><b>${esc(x.title)}</b><small>${esc(def.listMeta?.(x) || '')}</small></button>
        ${badge(x.status)}
        ${def.featured ? `<button class="a-btn icon" data-feat="${x.id}" title="Featured" aria-pressed="${!!x.featured}">${x.featured ? '★' : '☆'}</button>` : ''}
        ${filter === 'all' && !q ? `<button class="a-btn icon" data-mv="${x.id}:-1" aria-label="Move up">↑</button><button class="a-btn icon" data-mv="${x.id}:1" aria-label="Move down">↓</button>` : ''}
        <button class="a-btn" data-edit="${x.id}">Edit</button></div>`,
          )
          .join('') || '<div class="panel muted">Nothing here yet.</div>'
      }</div>`;
    view.querySelector('#new')!.addEventListener('click', () => edit({ status: 'draft', featured: false }));
    view.querySelectorAll<HTMLElement>('[data-s]').forEach((b) =>
      b.addEventListener('click', () => {
        filter = b.dataset.s!;
        list();
      }),
    );
    const qi = view.querySelector<HTMLInputElement>('#q')!;
    qi.addEventListener('change', () => {
      q = qi.value;
      list();
    });
    view
      .querySelectorAll<HTMLElement>('[data-edit]')
      .forEach((b) => b.addEventListener('click', () => edit(items.find((x) => x.id === b.dataset.edit))));
    view.querySelectorAll<HTMLElement>('[data-feat]').forEach((b) =>
      b.addEventListener('click', async () => {
        const it = items.find((x) => x.id === b.dataset.feat)!;
        try {
          await db.update(name, it.id, { featured: !it.featured, updated_at: now() });
          it.featured = !it.featured;
          list();
        } catch (e: any) {
          toast(e.message, true);
        }
      }),
    );
    view.querySelectorAll<HTMLElement>('[data-mv]').forEach((b) =>
      b.addEventListener('click', async () => {
        const [id, d] = b.dataset.mv!.split(':');
        const i = items.findIndex((x) => x.id === id);
        const j = i + Number(d);
        if (j < 0 || j >= items.length) return;
        [items[i], items[j]] = [items[j], items[i]];
        items.forEach((x, n) => (x.sort_order = n));
        list();
        try {
          await Promise.all([
            db.update(name, items[i].id, { sort_order: i }),
            db.update(name, items[j].id, { sort_order: j }),
          ]);
        } catch (e: any) {
          toast(e.message, true);
        }
      }),
    );
  };

  const edit = (orig: any) => {
    const state: any = structuredClone(orig);
    let dirty = false;
    setDirtyGuard(() => dirty);
    const render = () => {
      const isNew = !state.id;
      const preview =
        def.publicPath && state.slug && !isNew
          ? def.publicPath(state) + (state.status !== 'published' ? '&preview=1' : '')
          : '';
      view.innerHTML = `<div class="admin-top"><div><button class="a-btn" id="back">← All ${def.label.toLowerCase()}</button><h1 style="margin-top:12px">${isNew ? `New ${def.singular}` : `Edit ${def.singular}`}</h1>${!isNew ? `<p>${badge(state.status)}</p>` : ''}</div></div>
        <div class="panel"><form id="f"></form></div>
        <div class="actions-bar"><div class="grp">
          <button class="a-btn" data-act="${state.status === 'published' ? 'keep' : 'draft'}">${state.status === 'published' ? 'Save changes' : 'Save draft'}</button>
          ${state.status !== 'published' ? '<button class="a-btn ok" data-act="published">Publish</button>' : '<button class="a-btn" data-act="draft">Unpublish</button>'}
          ${!isNew && state.status !== 'archived' ? '<button class="a-btn" data-act="archived">Archive</button>' : ''}
          ${preview ? `<a class="a-btn" href="${esc(preview)}" target="_blank" rel="noopener">Preview ↗</a>` : ''}
        </div>${!isNew ? '<button class="a-btn danger" id="del">Delete</button>' : ''}</div>`;
      const fields = [
        ...def.fields,
        ...(def.featured ? [{ name: 'featured', label: 'Featured', type: 'checkbox' as const }] : []),
      ];
      mountForm(view.querySelector('#f')!, fields, state, () => {
        dirty = true;
      });
      view.querySelector('#f')!.addEventListener('submit', (e) => e.preventDefault());
      view.querySelector('#back')!.addEventListener('click', () => {
        if (dirty && !confirm('Discard unsaved changes?')) return;
        setDirtyGuard(null);
        list();
      });
      view
        .querySelectorAll<HTMLElement>('[data-act]')
        .forEach((b) => b.addEventListener('click', () => save(b.dataset.act!)));
      view.querySelector('#del')?.addEventListener('click', async () => {
        if (!confirmDelete(state.title)) return;
        try {
          await db.remove(name, state.id);
          await db.log('deleted', def.singular, state.title);
          items = items.filter((x) => x.id !== state.id);
          dirty = false;
          setDirtyGuard(null);
          toast('Deleted');
          list();
        } catch (e: any) {
          toast(e.message, true);
        }
      });
    };
    const save = async (act: string) => {
      if (!String(state.title || '').trim()) return toast('Please add a title.', true);
      const isNew = !state.id;
      const t = now();
      if (isNew) {
        state.id = uuid();
        state.created_at = t;
        state.sort_order = items.length;
      }
      state.slug = uniqueSlug(
        state.slug || state.title,
        items.filter((x) => x.id !== state.id).map((x) => x.slug),
      );
      const before = orig.status;
      if (act !== 'keep') state.status = act;
      if (state.status === 'published' && before !== 'published') state.published_at = t;
      state.updated_at = t;
      try {
        await db.upsert(name, state);
        await db.log(statusAction(isNew ? undefined : before, state.status), def.singular, state.title);
        items = items.some((x) => x.id === state.id)
          ? items.map((x) => (x.id === state.id ? structuredClone(state) : x))
          : [...items, structuredClone(state)];
        orig = structuredClone(state);
        dirty = false;
        toast(
          act === 'published'
            ? 'Published ✓'
            : act === 'archived'
              ? 'Archived'
              : act === 'draft' && before === 'published'
                ? 'Unpublished'
                : 'Saved ✓',
        );
        render();
      } catch (e: any) {
        if (isNew) delete state.id;
        toast(e.message, true);
      }
    };
    render();
  };
  list();
}
