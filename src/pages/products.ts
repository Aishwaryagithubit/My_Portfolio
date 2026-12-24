import { boot, enhance, esc, applySiteSettings, productCard, empty, qs, $, $$ } from '../lib/ui';
import { getSettings, listPublished } from '../lib/data';
import { pageHero, loading, errorBox } from '../lib/blocks';
import { I } from '../lib/icons';

async function main() {
  const app = $('#app')!;
  app.innerHTML = loading();
  boot();
  try {
    const [st, products] = await Promise.all([getSettings(), listPublished('products')]);
    applySiteSettings(st.site);
    const count = (c: string) => products.filter((p) => p.category === c).length;
    const cats = [...new Set(products.map((p) => p.category).filter(Boolean))] as string[];
    let cat = cats.includes(qs('type') || '') ? qs('type')! : 'all';
    app.innerHTML =
      pageHero(
        'Things I build',
        'Products',
        '',
        'Websites, web apps, AI tools and machine learning projects. Choose a type to see examples.',
      ) +
      `<section class="section-sm" style="padding-top:0"><div class="container">${
        products.length
          ? `<div class="filters wrap" role="group" aria-label="Filter projects by type"><button class="chip" data-c="all">All <span class="count">${products.length}</span></button>${cats.map((c) => `<button class="chip" data-c="${esc(c)}">${esc(c)} <span class="count">${count(c)}</span></button>`).join('')}</div>
        <div class="products-grid" id="grid" aria-live="polite"></div>`
          : empty('Products coming soon', 'Something new is being built.')
      }
        <div class="cta reveal" style="margin-top:64px"><h2 class="h2">Want to see one in action?</h2>
          <p class="lead" style="margin:16px auto 28px;color:var(--ink)">Ask for a demo and I will walk you through how it works.</p>
          <a href="/contact/?topic=Project%20demo" class="btn">Request a project demo ${I.arrowRight}</a></div>
      </div></section>`;
    const render = () => {
      const grid = $('#grid');
      if (!grid) return;
      $$('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === cat)));
      grid.innerHTML = products
        .filter((p) => cat === 'all' || p.category === cat)
        .map((p) => `<div class="reveal">${productCard(p)}</div>`)
        .join('');
      enhance(grid);
    };
    $$('[data-c]').forEach((b) =>
      b.addEventListener('click', () => {
        cat = b.dataset.c!;
        history.replaceState(null, '', cat === 'all' ? location.pathname : `?type=${encodeURIComponent(cat)}`);
        render();
      }),
    );
    render();
    enhance(app);
  } catch (e) {
    console.error(e);
    app.innerHTML = errorBox();
  }
}
main();
