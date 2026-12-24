import {
  boot,
  enhance,
  esc,
  safeUrl,
  socials,
  galleryCard,
  productCard,
  worldCard,
  applySiteSettings,
  $,
} from '../lib/ui';
import { getSettings, listPublished, getFeaturedMoments } from '../lib/data';
import { I, folder, wave, badge } from '../lib/icons';
import { loading, errorBox } from '../lib/blocks';
import { track } from '../lib/track';

async function main() {
  const app = $('#app')!;
  app.innerHTML = loading();
  boot();
  try {
    const [st, products, world, moments] = await Promise.all([
      getSettings(),
      listPublished('products'),
      listPublished('world_items'),
      getFeaturedMoments(6),
    ]);
    const { site, home } = st;
    applySiteSettings(site);
    const picks = products.filter((p) => p.featured);
    const work = (picks.length ? picks : products).slice(0, 3);
    const explore = [
      ['#my-world', 'My World', 'Social media', '/images/portrait-lily-2.webp', '#e3a9ac'],
      ['/products/', 'Products', 'Things I build', '/images/site-fashion-portfolio.webp', '#f0cdc8'],
      ['/services/', 'Services', 'How I can help', '/images/about-formal.webp', '#e3a9ac'],
      ['/workshops/', 'Workshops', 'Sessions I lead', '/images/at-the-mic.webp', '#f0cdc8'],
      ['/gallery/', 'Gallery', 'Events and moments', '/images/carequill-team.webp', '#e3a9ac'],
      ['/links/', 'Links', "Let's catch up", '/images/flags-1.webp', '#f0cdc8'],
    ];
    const marquee = String(home.marquee || '')
      .split(',')
      .map((s: string) => s.trim())
      .filter(Boolean)
      .map((t: string) => `<span>${esc(t)}${I.sparkle}</span>`)
      .join('');
    const surname = String(site.name).split(' ').slice(1).join(' ');

    app.innerHTML = `
<section class="hero">
  <div class="container hero-grid">
    <div class="hero-visual">
      <div class="hero-frame"><div class="hero-canvas" id="hero3d"></div></div>
      <div class="hero-person"><img class="sticker" src="${safeUrl(home.heroImage)}" alt="Portrait of ${esc(site.name)}" width="607" height="804" fetchpriority="high"></div>
      ${home.heroNote ? `<div class="hero-note">${esc(home.heroNote)}</div>` : ''}
      <div class="hero-badge">${badge()}</div>
      <span class="deco-star spin-slow" style="width:46px;left:8%;bottom:38%;color:#fff;z-index:5">${I.snowflake}</span>
      <span class="deco-star bob" style="width:30px;right:12%;top:2%;z-index:5">${I.sparkle}</span>
    </div>
    <div class="hero-copy">
      <span class="pill-label reveal">${esc(home.heroEyebrow)}</span>
      <h1 class="display hero-title reveal" style="margin-top:22px">${esc(home.heroTitle)}</h1>
      <div class="hero-sub reveal">${esc(surname)} · ${esc(home.heroSubtitle)}</div>
      ${String(home.heroIntro || '')
        .split(/\n\n+/)
        .map((t: string, i: number) => `<p class="lead reveal"${i ? ' style="margin-top:-12px"' : ''}>${esc(t)}</p>`)
        .join('')}
      <div class="hero-actions reveal">
        <a href="/products/" class="btn">See my work ${I.arrowRight}</a>
        <a href="/contact/?topic=Project%20demo" class="btn btn-ghost">Request a demo</a>
      </div>
      <div class="reveal" style="margin-top:26px">${socials(site)}</div>
    </div>
  </div>
</section>
<div class="marquee" aria-hidden="true"><div class="marquee-track">${marquee.repeat(4)}</div></div>

<section class="section">
  <div class="container">
    <div class="section-head" style="justify-content:center;text-align:center;flex-direction:column;align-items:center">
      <span class="eyebrow">${I.sparkle} Start here</span><h2 class="h2">${esc(home.exploreTitle)}</h2>
    </div>
    <div class="explore-grid">
      ${explore.map(([h, t, d, img, tint]) => `<a href="${h}" class="folder-card reveal">${folder(safeUrl(img), tint)}<h3>${t}</h3><p>${d}</p></a>`).join('')}
    </div>
  </div>
</section>

${
  (home.updates || []).length
    ? `
<section class="section-sm" style="padding-top:0">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow">${I.sparkle} Recent updates</span><h2 class="h2" style="margin-top:12px">${esc(home.updatesTitle)}</h2></div>
      <a href="${safeUrl(site.linkedin)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost" data-label="LinkedIn updates">Follow on LinkedIn ${I.arrowUpRight}</a>
    </div>
    <div class="three-col">${home.updates.map((u: any) => `<div class="highlight update reveal"><div class="when">${esc(u.period)}</div><div class="h3">${esc(u.title)}</div><div class="org">${esc(u.org)}</div>${u.detail ? `<p class="muted">${esc(u.detail)}</p>` : ''}</div>`).join('')}</div>
  </div>
</section>`
    : ''
}

<div style="color:var(--blush-200)">${wave()}</div>
<section class="band section" style="margin-top:-2px">
  <span class="deco-star spin-slow" style="width:60px;left:4%;top:40px;color:#fff">${I.snowflake}</span>
  <div class="container about-grid" style="align-items:center">
    <div class="reveal" style="position:relative;max-width:420px;margin:0 auto;width:100%">
      <div class="frame" style="aspect-ratio:4/5;position:relative;transform:rotate(-2deg)">
        <img src="${safeUrl(home.aboutImage)}" alt="${esc(site.name)}, seated portrait in a black suit" loading="lazy" style="width:100%;height:100%;object-fit:cover;object-position:center 30%">
      </div>
      <span class="deco-star bob" style="width:70px;right:-24px;top:-20px;color:var(--pink)">${I.flower}</span>
      <div class="hero-note" style="right:auto;left:-18px;top:auto;bottom:24px;transform:rotate(-5deg)">hi, it's me!</div>
    </div>
    <div>
      <span class="eyebrow reveal">${I.sparkle} About me</span>
      <h2 class="h2 reveal" style="margin-top:12px">${esc(home.aboutTitle)}</h2>
      <p class="lead reveal" style="color:var(--ink);margin-top:18px">${esc(home.aboutText)}</p>
      <div class="skills reveal" style="margin-top:20px" aria-label="Top technologies">${(home.topTech || []).map((t: string) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      <div class="highlights reveal" style="grid-template-columns:repeat(2,1fr);margin-top:26px">
        ${(home.highlights || []).map((h: any) => `<div class="highlight"><div class="v">${esc(h.value)}</div><div class="l">${esc(h.label)}</div></div>`).join('')}
      </div>
      <a href="/about/" class="btn reveal" style="margin-top:28px">More about me ${I.arrowRight}</a>
    </div>
  </div>
</section>
<div style="color:var(--blush-200)">${wave(true)}</div>

${
  work.length
    ? `
<section class="section">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow">${I.sparkle} Products</span><h2 class="h2" style="margin-top:12px">${esc(home.workTitle)}</h2><p class="lead" style="margin-top:10px">${esc(home.workIntro)}</p></div>
      <a href="/products/" class="btn btn-ghost">See all projects ${I.arrowRight}</a>
    </div>
    <div class="products-grid">${work.map((p) => `<div class="reveal">${productCard(p)}</div>`).join('')}</div>
  </div>
</section>`
    : ''
}

${
  (home.contentItems || []).length
    ? `
<section class="section band light scallop-top scallop-bottom" id="content">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow">${I.sparkle} Creator</span><h2 class="h2" style="margin-top:12px">${esc(home.contentTitle)}</h2><p class="lead" style="margin-top:10px">${esc(home.contentIntro)}</p></div>
      <a href="/contact/?topic=Collaboration" class="btn">Collaborate with me ${I.arrowRight}</a>
    </div>
    <div class="three-col">${home.contentItems.map((x: any) => `<div class="highlight update reveal"><div class="h3">${esc(x.title)}</div><p class="muted">${esc(x.detail)}</p></div>`).join('')}</div>
  </div>
</section>`
    : ''
}

${
  world.length
    ? `
<section class="section" id="my-world">
  <div class="container">
    <div class="section-head"><div><span class="eyebrow">${I.sparkle} Social media</span><h2 class="h2" style="margin-top:12px">${esc(home.worldTitle)}</h2><p class="lead" style="margin-top:10px">${esc(home.worldIntro)}</p></div></div>
    <div class="world-grid">${world.map((w) => `<div class="reveal">${worldCard(w)}</div>`).join('')}</div>
  </div>
</section>`
    : ''
}

${
  home.showMoments && moments.length
    ? `
<section class="section band light scallop-top scallop-bottom">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow">${I.sparkle} From the gallery</span><h2 class="h2" style="margin-top:12px">${esc(home.momentsTitle)}</h2><p class="lead" style="margin-top:10px">${esc(home.momentsIntro)}</p></div>
      <a href="/gallery/" class="btn btn-ghost">Open the gallery ${I.arrowRight}</a>
    </div>
    <div class="moments">${moments.map((m) => `<div class="moment reveal">${galleryCard(m, { featured: true })}</div>`).join('')}</div>
  </div>
</section>`
    : ''
}

<section class="section">
  <div class="container"><div class="cta reveal">
    <span class="deco-star bob" style="width:40px;left:8%;top:20%">${I.sparkle}</span>
    <span class="deco-star spin-slow" style="width:56px;right:7%;bottom:16%;color:#fff">${I.snowflake}</span>
    <h2 class="h2">${esc(home.ctaTitle)}</h2>
    <p class="lead" style="margin:16px auto 28px;color:var(--ink)">${esc(home.ctaText)}</p>
    <a href="/contact/" class="btn">Contact me ${I.arrowRight}</a>
  </div></div>
</section>`;
    enhance(app);
    $('.world-grid')?.addEventListener('click', (e) => {
      const v = (e.target as HTMLElement).closest('.video') as HTMLElement | null;
      if (!v || v.querySelector('iframe')) return;
      v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.vid}?autoplay=1&rel=0" title="${esc(v.dataset.title)}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      track('video_play', { title: v.dataset.title });
    });
    // Sections are added by script, so jump to /#my-world once they exist.
    if (location.hash === '#my-world') $('#my-world')?.scrollIntoView();
    const host = $('#hero3d');
    if (host) import('../lib/hero3d').then((m) => m.mountHero3D(host)).catch(() => {});
  } catch (e) {
    console.error(e);
    app.innerHTML = errorBox();
  }
}
main();
