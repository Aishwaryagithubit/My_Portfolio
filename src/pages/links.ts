import { boot, enhance, esc, safeUrl, applySiteSettings, iconFor, empty, $, $$ } from '../lib/ui';
import { getSettings, listPublished } from '../lib/data';
import { loading, errorBox } from '../lib/blocks';
import { I } from '../lib/icons';

async function main() {
  const app = $('#app')!;
  app.innerHTML = loading();
  boot();
  try {
    const [st, links] = await Promise.all([getSettings(), listPublished('links')]);
    const { site, home } = st;
    applySiteSettings(site);
    const cats = [...new Set(links.map((l) => l.category).filter(Boolean))];
    app.innerHTML = `<section class="page-hero">
      <span class="deco-star spin-slow" style="width:54px;left:10%;top:60px;color:var(--blush-400)">${I.snowflake}</span>
      <span class="deco-star bob" style="width:26px;right:14%;top:120px">${I.sparkle}</span>
      <div class="container-narrow" style="max-width:640px">
        <div class="reveal" style="text-align:center">
          <div style="width:132px;height:132px;margin:0 auto;border-radius:50%;border:3px solid var(--wine);background:var(--wine);overflow:hidden;box-shadow:var(--shadow-pop)"><img src="${safeUrl(home.heroImage)}" alt="${esc(site.name)}" style="width:100%;height:100%;object-fit:cover;object-position:top"></div>
          <h1 class="h1" style="margin-top:18px;font-size:clamp(2.2rem,6vw,3.4rem)">${esc(site.name)}</h1>
          <p class="script" style="font-size:1.6rem;margin:4px 0 26px">let's catch up</p>
        </div>
        <div class="reveal">
          <label class="search" style="max-width:100%;display:block">${I.search}<span class="sr-only">Search links</span><input type="search" id="q" placeholder="Search links…"></label>
          <div class="filters" role="group" aria-label="Filter links" style="margin:16px 0 22px;justify-content:center"><button class="chip" data-c="all" aria-pressed="true">All</button>${cats.map((c) => `<button class="chip" data-c="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}</div>
          <div class="link-list" id="list"></div>
        </div>
      </div></section>`;
    let c = 'all',
      q = '';
    const render = () => {
      const s = q.trim().toLowerCase();
      const list = links.filter(
        (l) =>
          (c === 'all' || l.category === c) &&
          (!s || `${l.title} ${l.description} ${l.platform}`.toLowerCase().includes(s)),
      );
      $('#list')!.innerHTML = list.length
        ? list
            .map(
              (l) =>
                `<a href="${safeUrl(l.url)}" class="link-item" ${/^(mailto:|\/)/.test(l.url) ? '' : 'target="_blank" rel="noopener noreferrer"'} data-label="${esc(l.title)}"><span class="ic">${iconFor(l.platform)}</span><span><span class="t">${esc(l.title)}</span><br><span class="d">${esc(l.description)}</span></span><span class="arrow" style="width:22px">${I.arrowUpRight}</span></a>`,
            )
            .join('')
        : empty('No matches', 'No links match that search.');
    };
    render();
    $$('[data-c]').forEach((b) =>
      b.addEventListener('click', () => {
        c = b.dataset.c!;
        $$('[data-c]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
      }),
    );
    $<HTMLInputElement>('#q')!.addEventListener('input', (e) => {
      q = (e.target as HTMLInputElement).value;
      render();
    });
    enhance(app);
  } catch (e) {
    console.error(e);
    app.innerHTML = errorBox();
  }
}
main();
