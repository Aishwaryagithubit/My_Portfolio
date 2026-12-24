import { boot, enhance, esc, applySiteSettings, $ } from '../lib/ui';
import { getSettings, listPublished } from '../lib/data';
import { pageHero, loading, errorBox } from '../lib/blocks';
import { I, categoryIcon } from '../lib/icons';

/** Services whose examples are not products. */
const EXAMPLES: Record<string, string> = {
  'Content creation': '/#my-world',
  Collaboration: '/gallery/',
  'Workshop or speaking': '/workshops/',
};

const STEPS = [
  ['Talk', 'You tell me the problem, the people it affects and what a good result looks like.'],
  ['Plan', 'We agree the pages or features, the timeline and what you need to provide.'],
  ['Build', 'I share progress as I go, so you can give feedback early.'],
  ['Launch', 'We test it together, then I put it online and show you how to use it.'],
];

async function main() {
  const app = $('#app')!;
  app.innerHTML = loading();
  boot();
  try {
    const [{ services, site }, products] = await Promise.all([getSettings(), listPublished('products')]);
    applySiteSettings(site);
    const card = (x: any) => {
      const examples =
        EXAMPLES[x.category] ||
        (products.some((p) => p.category === x.category) ? `/products/?type=${encodeURIComponent(x.category)}` : '');
      const includes = String(x.includes || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      return `<article class="card card-pad card-pop service reveal">
        <span class="service-icon">${categoryIcon(x.category || x.title)}</span>
        <h2 class="h3">${esc(x.title)}</h2><p style="margin:0">${esc(x.detail)}</p>
        <ul class="checklist">${includes.map((t) => `<li>${I.check}${esc(t)}</li>`).join('')}</ul>
        <div class="card-actions"><a class="btn btn-sm" href="/contact/?topic=${encodeURIComponent(x.category || x.title)}" aria-label="Get started: ${esc(x.title)}">Get started</a>${examples ? `<a class="btn btn-ghost btn-sm" href="${examples}" aria-label="See examples: ${esc(x.title)}">See examples</a>` : ''}</div>
      </article>`;
    };
    app.innerHTML = `${pageHero('How I can help', services.headline, '', services.intro)}
<section class="section-sm" style="padding-top:0"><div class="container"><div class="three-col">${(services.items || []).map(card).join('')}</div></div></section>
<section class="section band light scallop-top scallop-bottom"><div class="container">
  <div class="section-head"><div><span class="eyebrow">${I.sparkle} How it works</span><h2 class="h2" style="margin-top:12px">From first chat to launch</h2></div></div>
  <ol class="steps">${STEPS.map(([t, d], i) => `<li class="highlight update reveal"><div class="when">Step ${i + 1}</div><div class="h3">${t}</div><p class="muted">${d}</p></li>`).join('')}</ol>
</div></section>
<section class="section"><div class="container"><div class="cta reveal"><h2 class="h2">Not sure which one you need?</h2>
  <p class="lead" style="margin:16px auto 28px;color:var(--ink)">Describe the problem and I will suggest a simple way to start.</p>
  <a href="/contact/" class="btn">Contact me ${I.arrowRight}</a></div></div></section>`;
    enhance(app);
  } catch (e) {
    console.error(e);
    app.innerHTML = errorBox();
  }
}
main();
