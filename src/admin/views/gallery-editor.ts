import { esc } from '../../lib/ui';
import { sb } from '../../lib/supabase';
import { db, now, uuid, uniqueSlug, slugify, validate, uploadImage, deleteImages, statusAction, ACCEPT } from '../api';
import { toast, confirmDelete, badge } from '../feedback';
import { setDirtyGuard } from '../guard';

type Media = {
  id: string;
  media_url: string;
  storage_key: string;
  alt_text: string;
  caption: string;
  width: number;
  height: number;
  created_at?: string;
};

export async function galleryEditor(view: HTMLElement, id: string) {
  const c = await sb();
  if (id === 'new') {
    const [cats, all] = await Promise.all([db.all('gallery_categories', 'display_order'), db.all('gallery_entries')]);
    const t = now();
    const title = 'Untitled moment';
    const row = {
      id: uuid(),
      title,
      slug: uniqueSlug(
        title,
        all.map((e) => e.slug),
      ),
      description: '',
      category_id: cats[0]?.id || null,
      event_name: '',
      event_role: '',
      location: '',
      event_date: null,
      external_url: '',
      memorable_moments: '',
      meaning: '',
      featured: false,
      status: 'draft',
      published_at: null,
      created_at: t,
      updated_at: t,
    };
    await db.upsert('gallery_entries', row);
    await db.log('created', 'gallery entry', title);
    location.replace(`#/gallery/${row.id}`);
    return;
  }
  const [{ data: entry, error }, mediaR, peopleR, cats, all] = await Promise.all([
    c.from('gallery_entries').select('*').eq('id', id).maybeSingle(),
    c.from('gallery_media').select('*').eq('gallery_entry_id', id).order('display_order'),
    c.from('gallery_people').select('*').eq('gallery_entry_id', id),
    db.all('gallery_categories', 'display_order'),
    c
      .from('gallery_entries')
      .select('id,slug')
      .then((r) => r.data || []),
  ]);
  if (error || !entry) {
    view.innerHTML = '<div class="panel">This entry was not found. <a href="#/gallery">Back to gallery</a></div>';
    return;
  }
  const e: any = entry;
  let media: Media[] = (mediaR.data || []) as Media[];
  let people: any[] = peopleR.data || [];
  const savedKeys = new Set(media.map((m) => m.storage_key));
  let dirty = false;
  setDirtyGuard(() => dirty);
  let slugTouched = !String(e.slug).startsWith('untitled-moment');
  const mark = () => {
    dirty = true;
    const d = view.querySelector('#dirty');
    if (d) d.textContent = '• unsaved changes';
  };
  let dragFrom: number | null = null;

  view.innerHTML = `<div class="admin-top"><div><a href="#/gallery" class="a-btn">← Gallery</a><h1 style="margin-top:12px" id="ttl">${esc(e.title)}</h1><p><span id="st">${badge(e.status)}</span> <span class="muted" id="dirty"></span></p></div></div>
  <div class="a-grid2" style="grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)">
    <div style="display:grid;gap:18px;align-content:start">
      <div class="panel"><h2>Photos <small class="muted" style="font-weight:600">— the first photo is the cover</small></h2>
        <div class="dropzone" id="dz" role="button" tabindex="0"><div style="font-size:2rem">⇪</div><div><b>Drop photos here</b> or click to choose — you can select many at once</div><small>JPG, PNG, WebP, AVIF or GIF · up to 15 MB each · resized & optimised automatically</small></div>
        <input type="file" id="files" multiple accept="${ACCEPT.join(',')}" hidden>
        <div id="pending" style="display:grid;gap:8px;margin-top:12px"></div><div class="media-list" id="media"></div></div>
      <div class="panel"><h2>People featured <small class="muted" style="font-weight:600">(optional)</small></h2>
        <p class="muted" style="margin-top:-6px;font-size:.88rem">Only people with confirmed permission are shown publicly. Don't imply an endorsement or ongoing relationship without their agreement.</p>
        <div id="people" style="display:grid;gap:10px"></div></div>
    </div>
    <div class="panel" style="align-self:start"><h2>Details</h2><div class="a-form" style="grid-template-columns:1fr">
      ${inp('title', 'Title or caption *')}${inp('slug', 'URL slug', '', 'Used in the page address.')}
      <div class="a-field"><label for="g-category_id">Category</label><select id="g-category_id" class="a-input" data-k="category_id"><option value="">Uncategorised</option>${cats.map((x) => `<option value="${x.id}" ${x.id === e.category_id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      ${inp('event_name', 'Event or occasion')}${inp('event_role', 'My involvement / role', '', 'Be accurate — e.g. "Attended as a delegate". Don\'t say speaker or organiser unless you were.')}
      <div class="a-form" style="gap:12px">${inp('event_date', 'Date', 'date')}${inp('location', 'Location')}</div>
      ${area('description', 'Short story or reflection')}${area('memorable_moments', 'Memorable moments')}${area('meaning', 'What made it meaningful')}
      ${inp('external_url', 'Related link (optional)')}
      <label class="a-check"><input type="checkbox" id="g-featured" ${e.featured ? 'checked' : ''}> Featured — show in “Moments Worth Remembering” on the homepage</label>
    </div></div>
  </div>
  <div class="actions-bar"><div class="grp" id="acts"></div><button class="a-btn danger" id="del">Delete</button></div>`;

  function inp(k: string, label: string, type = 'text', help = '') {
    return `<div class="a-field"><label for="g-${k}">${label}</label><input id="g-${k}" data-k="${k}" class="a-input" type="${type}" value="${esc(e[k] ?? '')}">${help ? `<small>${esc(help)}</small>` : ''}</div>`;
  }
  function area(k: string, label: string) {
    return `<div class="a-field"><label for="g-${k}">${label}</label><textarea id="g-${k}" data-k="${k}" class="a-input">${esc(e[k] ?? '')}</textarea></div>`;
  }
  view.querySelectorAll<HTMLInputElement>('[data-k]').forEach((el) =>
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
      if (el.dataset.k === 'slug') slugTouched = true;
      e[el.dataset.k!] = el.value || (el.dataset.k === 'category_id' || el.dataset.k === 'event_date' ? null : '');
      mark();
    }),
  );
  view.querySelector<HTMLInputElement>('#g-featured')!.addEventListener('change', (ev) => {
    e.featured = (ev.target as HTMLInputElement).checked;
    mark();
  });

  const renderMedia = () => {
    const box = view.querySelector('#media')!;
    box.innerHTML =
      media
        .map(
          (m, i) => `<div class="media-item" draggable="true" data-i="${i}">
      <span class="handle" title="Drag to reorder">⋮⋮</span><img src="${esc(m.media_url)}" alt="">
      <div class="fields">${i === 0 ? '<span class="cover-flag">COVER</span>' : ''}
        <input class="a-input" data-alt="${i}" placeholder="Alt text — describe the photo (required to publish)" value="${esc(m.alt_text)}" aria-label="Alt text for photo ${i + 1}">
        <input class="a-input" data-cap="${i}" placeholder="Caption (optional)" value="${esc(m.caption)}" aria-label="Caption for photo ${i + 1}"></div>
      <div class="ctl"><button class="a-btn icon" data-cover="${i}" ${i === 0 ? 'disabled' : ''} title="Make cover" aria-label="Make cover">★</button>
        <button class="a-btn icon" data-mv="${i}:-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
        <button class="a-btn icon" data-mv="${i}:1" ${i === media.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
        <button class="a-btn icon danger" data-rm="${i}" aria-label="Remove photo">✕</button></div></div>`,
        )
        .join('') ||
      '<p class="muted" style="margin:8px 0 0">No photos yet. An entry can hold a single photo or a whole collection.</p>';
    const move = (from: number, to: number) => {
      if (to < 0 || to >= media.length || from === to) return;
      const [x] = media.splice(from, 1);
      media.splice(to, 0, x);
      mark();
      renderMedia();
    };
    box.querySelectorAll<HTMLInputElement>('[data-alt]').forEach((el) =>
      el.addEventListener('input', () => {
        media[Number(el.dataset.alt)].alt_text = el.value;
        mark();
      }),
    );
    box.querySelectorAll<HTMLInputElement>('[data-cap]').forEach((el) =>
      el.addEventListener('input', () => {
        media[Number(el.dataset.cap)].caption = el.value;
        mark();
      }),
    );
    box
      .querySelectorAll<HTMLElement>('[data-cover]')
      .forEach((b) => b.addEventListener('click', () => move(Number(b.dataset.cover), 0)));
    box.querySelectorAll<HTMLElement>('[data-mv]').forEach((b) =>
      b.addEventListener('click', () => {
        const [i, d] = b.dataset.mv!.split(':').map(Number);
        move(i, i + d);
      }),
    );
    box.querySelectorAll<HTMLElement>('[data-rm]').forEach((b) =>
      b.addEventListener('click', () => {
        media.splice(Number(b.dataset.rm), 1);
        mark();
        renderMedia();
      }),
    );
    box.querySelectorAll<HTMLElement>('.media-item').forEach((it) => {
      it.addEventListener('dragstart', () => {
        dragFrom = Number(it.dataset.i);
        it.classList.add('dragging');
      });
      it.addEventListener('dragend', () => {
        it.classList.remove('dragging');
        dragFrom = null;
      });
      it.addEventListener('dragover', (ev) => {
        if (dragFrom !== null) {
          ev.preventDefault();
          it.classList.add('over');
        }
      });
      it.addEventListener('dragleave', () => it.classList.remove('over'));
      it.addEventListener('drop', (ev) => {
        ev.preventDefault();
        it.classList.remove('over');
        if (dragFrom !== null) move(dragFrom, Number(it.dataset.i));
      });
    });
  };
  const renderPeople = () => {
    const box = view.querySelector('#people')!;
    box.innerHTML =
      people
        .map(
          (p, i) => `<div class="obj-item" style="grid-template-columns:1fr 1fr">
      ${[
        ['person_name', 'Name'],
        ['professional_role', 'Role'],
        ['organization', 'Organisation'],
        ['context', 'Context / reflection'],
      ]
        .map(
          ([k, l]) =>
            `<div class="a-field"><small>${l}</small><input class="a-input" data-p="${i}" data-pk="${k}" value="${esc(p[k] || '')}"></div>`,
        )
        .join('')}
      <label class="a-check"><input type="checkbox" data-perm="${i}" ${p.permission_confirmed ? 'checked' : ''}> Permission confirmed</label>
      <button class="a-btn danger" data-prm="${i}" style="justify-self:end">Remove</button></div>`,
        )
        .join('') + '<button class="a-btn" id="addp" style="justify-self:start">+ Add person</button>';
    box.querySelectorAll<HTMLInputElement>('[data-p]').forEach((el) =>
      el.addEventListener('input', () => {
        people[Number(el.dataset.p)][el.dataset.pk!] = el.value;
        mark();
      }),
    );
    box.querySelectorAll<HTMLInputElement>('[data-perm]').forEach((el) =>
      el.addEventListener('change', () => {
        people[Number(el.dataset.perm)].permission_confirmed = el.checked;
        mark();
      }),
    );
    box.querySelectorAll<HTMLElement>('[data-prm]').forEach((b) =>
      b.addEventListener('click', () => {
        people.splice(Number(b.dataset.prm), 1);
        mark();
        renderPeople();
      }),
    );
    box.querySelector('#addp')!.addEventListener('click', () => {
      people.push({
        id: uuid(),
        gallery_entry_id: id,
        person_name: '',
        professional_role: '',
        organization: '',
        context: '',
        permission_confirmed: false,
      });
      renderPeople();
    });
  };
  const renderActs = () => {
    view.querySelector('#st')!.innerHTML = badge(e.status);
    view.querySelector('#acts')!.innerHTML =
      `<button class="a-btn" data-act="${e.status === 'published' ? 'keep' : 'draft'}">${e.status === 'published' ? 'Save changes' : 'Save draft'}</button>
      ${e.status !== 'published' ? '<button class="a-btn ok" data-act="published">Publish</button>' : '<button class="a-btn" data-act="draft">Unpublish</button>'}
      ${e.status !== 'archived' ? '<button class="a-btn" data-act="archived">Archive</button>' : ''}
      <a class="a-btn" id="prev" href="/gallery/entry/?slug=${encodeURIComponent(e.slug)}&preview=1" target="_blank" rel="noopener">Preview ↗</a>`;
    view
      .querySelectorAll<HTMLElement>('[data-act]')
      .forEach((b) => b.addEventListener('click', () => save(b.dataset.act!)));
    view.querySelector('#prev')!.addEventListener('click', (ev) => {
      if (dirty) {
        ev.preventDefault();
        toast('Save first, then preview.', true);
      }
    });
  };

  // Uploads
  const files = view.querySelector<HTMLInputElement>('#files')!,
    dz = view.querySelector<HTMLElement>('#dz')!,
    pend = view.querySelector<HTMLElement>('#pending')!;
  const addFiles = async (list: File[]) => {
    const { ok, errors } = validate(list);
    if (errors.length) toast(errors[0] + (errors.length > 1 ? ` (+${errors.length - 1} more)` : ''), true);
    await Promise.all(
      ok.map(async (f) => {
        const row = document.createElement('div');
        row.className = 'upl';
        row.innerHTML = `<img src="${URL.createObjectURL(f)}" alt="" style="width:36px;height:36px;object-fit:cover;border-radius:6px"><span style="width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.name)}</span><span class="bar"><i style="width:5%"></i></span>`;
        pend.appendChild(row);
        try {
          const r = await uploadImage(f, (p) => {
            (row.querySelector('.bar i') as HTMLElement).style.width = `${p * 100}%`;
          });
          media.push({
            id: uuid(),
            media_url: r.url,
            storage_key: r.key,
            width: r.width,
            height: r.height,
            alt_text: '',
            caption: '',
          });
          mark();
          renderMedia();
          setTimeout(() => row.remove(), 800);
        } catch (err: any) {
          row.innerHTML = `<span style="color:var(--danger)">${esc(err.message)}</span>`;
        }
      }),
    );
  };
  dz.addEventListener('click', () => files.click());
  dz.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') files.click();
  });
  dz.addEventListener('dragover', (ev) => {
    if (ev.dataTransfer?.types.includes('Files')) {
      ev.preventDefault();
      dz.classList.add('over');
    }
  });
  dz.addEventListener('dragleave', () => dz.classList.remove('over'));
  dz.addEventListener('drop', (ev) => {
    ev.preventDefault();
    dz.classList.remove('over');
    addFiles([...(ev.dataTransfer?.files || [])]);
  });
  files.addEventListener('change', () => {
    addFiles([...(files.files || [])]);
    files.value = '';
  });

  // Save: entry + ordered media + people
  const save = async (act: string) => {
    if (!String(e.title || '').trim()) return toast('Please add a title.', true);
    const next = act === 'keep' ? e.status : act;
    if (next === 'published' && !media.length) return toast('Add at least one photo before publishing.', true);
    const missing = media.filter((m) => !m.alt_text.trim()).length;
    if (next === 'published' && missing)
      return toast(
        `Add alt text to ${missing} photo${missing > 1 ? 's' : ''} before publishing — it describes the image for screen readers.`,
        true,
      );
    const before = e.status;
    const t = now();
    e.slug = uniqueSlug(
      slugTouched && e.slug ? e.slug : slugify(e.title),
      all.filter((x: any) => x.id !== id).map((x: any) => x.slug),
    );
    e.status = next;
    if (next === 'published' && before !== 'published') e.published_at = t;
    e.updated_at = t;
    try {
      await db.upsert('gallery_entries', e);
      await db.removeWhere('gallery_media', 'gallery_entry_id', id);
      if (media.length)
        await db.upsert(
          'gallery_media',
          media.map((m, i) => ({ ...m, gallery_entry_id: id, display_order: i, created_at: m.created_at || t })),
        );
      await db.removeWhere('gallery_people', 'gallery_entry_id', id);
      const ppl = people.filter((p) => String(p.person_name || '').trim());
      if (ppl.length)
        await db.upsert(
          'gallery_people',
          ppl.map((p) => ({ ...p, gallery_entry_id: id, created_at: p.created_at || t })),
        );
      const removed = [...savedKeys].filter((k) => !media.some((m) => m.storage_key === k));
      await deleteImages(removed);
      removed.forEach((k) => savedKeys.delete(k));
      media.forEach((m) => savedKeys.add(m.storage_key));
      await db.log(statusAction(before, e.status), 'gallery entry', e.title);
      dirty = false;
      view.querySelector('#dirty')!.textContent = '';
      view.querySelector('#ttl')!.textContent = e.title;
      (view.querySelector('#g-slug') as HTMLInputElement).value = e.slug;
      slugTouched = true;
      toast(
        act === 'published'
          ? 'Published — live in the gallery ✓'
          : act === 'archived'
            ? 'Archived'
            : act === 'draft' && before === 'published'
              ? 'Unpublished'
              : 'Saved ✓',
      );
      renderActs();
    } catch (err: any) {
      e.status = before;
      toast(err.message, true);
    }
  };
  view.querySelector('#del')!.addEventListener('click', async () => {
    if (!confirmDelete(e.title)) return;
    try {
      await db.remove('gallery_entries', id);
      await deleteImages([...savedKeys]);
      await db.log('deleted', 'gallery entry', e.title);
      dirty = false;
      setDirtyGuard(null);
      toast('Deleted');
      location.hash = '#/gallery';
    } catch (err: any) {
      toast(err.message, true);
    }
  });
  renderMedia();
  renderPeople();
  renderActs();
}
