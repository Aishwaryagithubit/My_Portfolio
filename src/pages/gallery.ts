import { boot, enhance, esc, safeUrl, galleryCard, applySiteSettings, empty, $, $$ } from '../lib/ui';
import { getSettings, getGallery } from '../lib/data';
import { pageHero, loading, errorBox } from '../lib/blocks';
import { I } from '../lib/icons';
import { track } from '../lib/track';
import type { Entry } from '../lib/types';

async function main() {
  const app = $('#app')!;
  app.innerHTML = loading();
  boot();
  try {
    const [st, { entries, categories }] = await Promise.all([getSettings(), getGallery()]);
    applySiteSettings(st.site);
    const featured = entries.filter((e) => e.featured).slice(0, 3);
    const years = [...new Set(entries.map((e) => e.year).filter(Boolean))].sort().reverse() as string[];
    app.innerHTML =
      pageHero(
        'Events and moments',
        'Gallery',
        'moments worth keeping',
        'Photos from events, competitions and everyday life.',
      ) +
      (featured.length
        ? `<section style="padding-bottom:40px"><div class="container" style="display:flex;gap:clamp(16px,3vw,34px);justify-content:center;flex-wrap:wrap">
        ${featured
          .map(
            (
              e,
              i,
            ) => `<a href="/gallery/entry/?slug=${encodeURIComponent(e.slug)}" data-featured data-slug="${esc(e.slug)}" class="polaroid lift reveal" style="display:block;width:min(280px,80vw);transform:rotate(${[-4, 2, -1.5][i]}deg)">
          <span class="tape ${i === 1 ? 'blue' : ''}"></span>
          <img src="${safeUrl(e.media[0].media_url)}" alt="${esc(e.media[0].alt_text || e.title)}" loading="lazy" style="width:100%;aspect-ratio:7/8;object-fit:cover;border-radius:3px">
          <figcaption>${esc(e.title)}</figcaption></a>`,
          )
          .join('')}</div></section>`
        : '') +
      `<section class="section-sm"><div class="container">
        <div class="section-head"><div><span class="eyebrow">${I.sparkle} Browse everything</span></div></div>
        ${
          entries.length
            ? `<div class="toolbar">
          <div class="filters" role="group" aria-label="Filter by category">
            <button class="chip" data-cat="all" aria-pressed="true">All <span class="count">${entries.length}</span></button>
            ${categories.map((c) => `<button class="chip" data-cat="${esc(c.slug)}" aria-pressed="false">${esc(c.name)} <span class="count">${c.count}</span></button>`).join('')}
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;flex:1 1 300px;justify-content:flex-end">
            ${years.length ? `<select class="select" id="year" aria-label="Filter by year"><option value="all">All years</option>${years.map((y) => `<option>${y}</option>`).join('')}</select>` : ''}
            <label class="search">${I.search}<span class="sr-only">Search the gallery</span><input type="search" id="q" placeholder="Search moments…"></label>
          </div>
        </div>
        <div class="masonry" id="grid" aria-live="polite"></div>`
            : empty('The gallery is being curated', 'New photographs are on their way.')
        }
      </div></section>`;
    enhance(app);
    if (!entries.length) return;

    let cat = 'all',
      year = 'all',
      q = '';
    const grid = $('#grid')!;
    const render = () => {
      const s = q.trim().toLowerCase();
      const list = entries.filter(
        (e: Entry) =>
          (cat === 'all' || e.category?.slug === cat) &&
          (year === 'all' || e.year === year) &&
          (!s ||
            [e.title, e.description, e.event_name, e.location, e.category?.name, ...e.media.map((m) => m.caption)]
              .join(' ')
              .toLowerCase()
              .includes(s)),
      );
      grid.innerHTML = list.length
        ? list
            .map(
              (e, i) =>
                `<div class="masonry-item" style="animation-delay:${Math.min(i, 8) * 40}ms">${galleryCard(e, { eager: i < 3 })}</div>`,
            )
            .join('')
        : empty('Nothing here yet', 'Try another category or search word.');
      enhance(grid);
    };
    render();
    $$('[data-cat]').forEach((b) =>
      b.addEventListener('click', () => {
        cat = b.dataset.cat!;
        $$('[data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
        track('gallery_filter', { kind: 'category', value: cat });
      }),
    );
    $<HTMLSelectElement>('#year')?.addEventListener('change', (e) => {
      year = (e.target as HTMLSelectElement).value;
      render();
      track('gallery_filter', { kind: 'year', value: year });
    });
    let t: any;
    $<HTMLInputElement>('#q')!.addEventListener('input', (e) => {
      q = (e.target as HTMLInputElement).value;
      render();
      clearTimeout(t);
      t = setTimeout(() => q && track('gallery_search', { q: q.slice(0, 40) }), 900);
    });
  } catch (e) {
    console.error(e);
    app.innerHTML = errorBox();
  }
}
main();
