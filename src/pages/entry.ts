import {
  boot,
  enhance,
  esc,
  safeUrl,
  galleryCard,
  applySiteSettings,
  fmtDate,
  qs,
  openLightbox,
  $,
  $$,
} from '../lib/ui';
import { getSettings, getGalleryEntry } from '../lib/data';
import { loading, errorBox } from '../lib/blocks';
import { I } from '../lib/icons';
import { track } from '../lib/track';

async function main() {
  const app = $('#app')!;
  app.innerHTML = loading();
  boot();
  try {
    const slug = qs('slug') || '';
    const preview = qs('preview') === '1';
    const [st, r] = await Promise.all([getSettings(), getGalleryEntry(slug, preview)]);
    applySiteSettings(st.site);
    if (!r) {
      app.innerHTML = errorBox("This moment couldn't be found. It may have been moved or unpublished.");
      return;
    }
    const { entry: e, related, people } = r;
    document.title = `${e.title} · ${st.site.name}`;
    track('gallery_entry_view', { slug: e.slug });
    const items = e.media.map((m) => ({ src: m.media_url, alt: m.alt_text || e.title, caption: m.caption }));
    const c = e.media[0];
    app.innerHTML = `
${e.status !== 'published' ? `<div class="status-note">Preview — this entry is ${esc(e.status)} and not visible to visitors.</div>` : ''}
<section class="page-hero" style="padding-bottom:30px"><div class="container">
  <a href="/gallery/" class="chip" style="margin-bottom:22px">${I.arrowLeft.replace('<svg', '<svg width="16" height="16"')} Back to gallery</a>
  <span class="eyebrow reveal" style="display:flex">${I.sparkle} ${esc(e.category?.name || 'Gallery')}</span>
  <h1 class="h1 reveal" style="margin-top:12px;text-transform:none">${esc(e.title)}</h1>
  <div class="meta-row reveal" style="margin-top:18px">
    ${e.event_name ? `<span>${I.tag}${esc(e.event_name)}</span>` : ''}${e.event_date ? `<span>${I.calendar}${fmtDate(e.event_date)}</span>` : ''}${e.location ? `<span>${I.pin}${esc(e.location)}</span>` : ''}
  </div>
</div></section>
<section><div class="container reveal">
  <button class="entry-hero" data-open="0" style="display:block;width:100%;padding:0;cursor:zoom-in" aria-label="Open photo viewer">
    <img src="${safeUrl(c.media_url)}" alt="${esc(c.alt_text || e.title)}" width="${c.width}" height="${c.height}">
  </button>
</div></section>
<section class="section-sm"><div class="container entry-layout">
  <div class="story">
    ${e.description ? `<p class="lead reveal" style="color:var(--ink)">${esc(e.description)}</p>` : ''}
    ${e.memorable_moments ? `<div class="reveal"><h2 class="h3" style="margin:28px 0 10px">Memorable moments</h2><p>${esc(e.memorable_moments)}</p></div>` : ''}
    ${e.meaning ? `<div class="reveal"><h2 class="h3" style="margin:28px 0 10px">Why it mattered</h2><p>${esc(e.meaning)}</p></div>` : ''}
  </div>
  <aside class="card card-pad"><dl class="facts" style="margin:0">
    ${e.event_name ? `<div><dt>Event</dt><dd>${esc(e.event_name)}</dd></div>` : ''}
    ${e.event_role ? `<div><dt>My involvement</dt><dd>${esc(e.event_role)}</dd></div>` : ''}
    ${e.event_date ? `<div><dt>Date</dt><dd>${fmtDate(e.event_date)}</dd></div>` : ''}
    ${e.location ? `<div><dt>Location</dt><dd>${esc(e.location)}</dd></div>` : ''}
    <div><dt>Photos</dt><dd>${e.media.length}</dd></div>
    ${people.length ? `<div><dt>People</dt><dd><ul style="list-style:none;padding:0;margin:6px 0 0;display:grid;gap:8px">${people.map((p) => `<li><strong>${esc(p.person_name)}</strong>${p.professional_role || p.organization ? `<br><span class="muted" style="font-size:.9rem">${esc([p.professional_role, p.organization].filter(Boolean).join(', '))}</span>` : ''}${p.context ? `<br><span style="font-size:.9rem">${esc(p.context)}</span>` : ''}</li>`).join('')}</ul></dd></div>` : ''}
  </dl>
  ${e.external_url ? `<a href="${safeUrl(e.external_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm" data-track="event_link" data-label="${esc(e.title)}" style="margin-top:20px">Event page ${I.arrowUpRight}</a>` : ''}
  </aside>
</div></section>
${
  e.media.length > 1
    ? `<section class="section-sm"><div class="container">
  <div class="section-head"><h2 class="h2" style="font-size:2rem">The full collection</h2></div>
  <div class="photo-grid">${e.media.map((m, i) => `<figure style="margin:0" class="reveal"><button class="photo-btn" data-open="${i}" aria-label="View photo ${i + 1}${m.caption ? `: ${esc(m.caption)}` : ''}"><img class="fade" src="${safeUrl(m.media_url)}" alt="${esc(m.alt_text || e.title)}" width="${m.width}" height="${m.height}" loading="lazy"></button>${m.caption ? `<figcaption class="script" style="font-size:1.2rem;padding:6px 4px 0">${esc(m.caption)}</figcaption>` : ''}</figure>`).join('')}</div>
</div></section>`
    : ''
}
${
  related.length
    ? `<section class="section band light scallop-top"><div class="container">
  <div class="section-head"><div><span class="eyebrow">${I.sparkle} Keep exploring</span><h2 class="h2" style="margin-top:10px;font-size:2rem">Related moments</h2></div></div>
  <div class="three-col">${related.map((x) => `<div class="reveal">${galleryCard(x)}</div>`).join('')}</div>
</div></section>`
    : ''
}`;
    $$('[data-open]').forEach((b) =>
      b.addEventListener('click', () => openLightbox(items, Number(b.dataset.open), e.title)),
    );
    enhance(app);
  } catch (err) {
    console.error(err);
    app.innerHTML = errorBox();
  }
}
main();
