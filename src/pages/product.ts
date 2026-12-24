import {
  boot,
  enhance,
  esc,
  safeUrl,
  paras,
  applySiteSettings,
  productCard,
  productArt,
  demoUrl,
  qs,
  $,
} from '../lib/ui';
import { getSettings, getBySlug, listPublished } from '../lib/data';
import { loading, errorBox } from '../lib/blocks';
import { I } from '../lib/icons';

async function main() {
  const app = $('#app')!;
  app.innerHTML = loading();
  boot();
  try {
    const [st, p, all] = await Promise.all([
      getSettings(),
      getBySlug('products', qs('slug') || '', qs('preview') === '1'),
      listPublished('products'),
    ]);
    applySiteSettings(st.site);
    if (!p) {
      app.innerHTML = errorBox("This product couldn't be found.");
      return;
    }
    document.title = `${p.title} · ${st.site.name}`;
    const others = all.filter((x) => x.id !== p.id).slice(0, 3);
    app.innerHTML = `
${p.status !== 'published' ? `<div class="status-note">Preview — this product is ${esc(p.status)}.</div>` : ''}
<section class="page-hero"><div class="container feature">
  <div>
    <a href="/products/" class="chip" style="margin-bottom:22px">${I.arrowLeft.replace('<svg', '<svg width="16" height="16"')} All products</a>
    <span class="eyebrow reveal" style="display:flex">${I.sparkle} ${esc([p.category, p.stage].filter(Boolean).join(' · '))}</span>
    <h1 class="h1 reveal" style="margin-top:12px">${esc(p.title)}</h1>
    ${p.tagline ? `<p class="script reveal" style="font-size:1.8rem;margin:10px 0 0">${esc(p.tagline)}</p>` : ''}
    <div class="hero-actions reveal" style="margin-top:26px">
      ${p.url ? `<a href="${safeUrl(p.url)}" target="_blank" rel="noopener noreferrer" class="btn" data-label="${esc(p.title)}">${/github\.com/.test(p.url) ? 'View the code' : 'Open live project'} ${I.arrowUpRight}</a>` : ''}
      <a href="${demoUrl(p.title)}" class="btn btn-ghost">Request a demo</a>
    </div>
  </div>
  <div class="reveal"><div data-tilt="7"><div class="device"><div class="dots"><i></i><i></i><i></i></div><div class="screen">
    ${productArt(p)}
  </div></div></div></div>
</div></section>
<section class="section-sm"><div class="container entry-layout">
  <div class="story reveal" style="font-size:1.08rem">${paras(p.description)}
    ${(p.features || []).length ? `<h2 class="h3" style="margin:30px 0 6px">Highlights</h2><ul class="checklist">${p.features.map((f: string) => `<li>${I.check}${esc(f)}</li>`).join('')}</ul>` : ''}
    ${(p.images || []).length ? `<div class="photo-grid" style="margin-top:30px">${p.images.map((src: string) => `<div class="frame" style="margin-bottom:16px"><img src="${safeUrl(src)}" alt="${esc(p.title)} screenshot" loading="lazy" style="width:100%"></div>`).join('')}</div>` : ''}
  </div>
  <aside class="card card-pad"><dl class="facts" style="margin:0">
    ${p.stage ? `<div><dt>Status</dt><dd>${esc(p.stage)}</dd></div>` : ''}${p.role ? `<div><dt>My role</dt><dd>${esc(p.role)}</dd></div>` : ''}${p.year ? `<div><dt>Year</dt><dd>${esc(p.year)}</dd></div>` : ''}
    ${(p.tags || []).length ? `<div><dt>Tags</dt><dd style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${p.tags.map((t: string) => `<span class="tag">${esc(t)}</span>`).join('')}</dd></div>` : ''}
  </dl></aside>
</div></section>
${others.length ? `<section class="section band light scallop-top"><div class="container"><div class="section-head"><h2 class="h2" style="font-size:2rem">More projects</h2></div><div class="products-grid">${others.map(productCard).join('')}</div></div></section>` : ''}`;
    enhance(app);
  } catch (e) {
    console.error(e);
    app.innerHTML = errorBox();
  }
}
main();
