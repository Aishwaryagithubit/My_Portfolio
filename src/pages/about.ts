import { boot, enhance, esc, safeUrl, applySiteSettings, socials, $ } from '../lib/ui';
import { getSettings } from '../lib/data';
import { loading, errorBox } from '../lib/blocks';
import { I, wave } from '../lib/icons';

/** Hidden for now. Change to true to show the "Top tech / Tools I build with" section again. */
const SHOW_TOP_TECH: boolean = false;

const chips = (t: string) =>
  String(t || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => `<span class="chip">${esc(x)}</span>`)
    .join('');

const timeline = (items: any[] = []) =>
  `<ul class="timeline">${items.map((x) => `<li class="reveal"><span class="dot"></span><div>${x.period ? `<div class="p">${esc(x.period)}</div>` : ''}<div class="t">${esc(x.title)}</div>${x.org ? `<div class="o">${esc(x.org)}</div>` : ''}${x.detail ? `<div style="font-size:.92rem;margin-top:2px">${esc(x.detail)}</div>` : ''}</div></li>`).join('')}</ul>`;

async function main() {
  const app = $('#app')!;
  app.innerHTML = loading();
  boot();
  try {
    const { about, site, home } = await getSettings();
    applySiteSettings(site);
    app.innerHTML = `
<section class="page-hero">
  <span class="deco-star spin-slow" style="width:56px;right:6%;top:40px;color:var(--blush-400)">${I.snowflake}</span>
  <div class="container about-grid">
    <div class="reveal" style="position:relative;max-width:440px;margin:0 auto;width:100%">
      <div class="frame" style="aspect-ratio:4/5;position:relative;transform:rotate(-2deg)"><img src="${safeUrl(about.image)}" alt="${esc(site.name)}, seated portrait in a black suit" style="width:100%;height:100%;object-fit:cover;object-position:center 30%"></div>
      <span class="deco-star bob" style="width:76px;left:-26px;bottom:40px;color:var(--pink)">${I.flower}</span>
      <span class="deco-star" style="width:34px;right:-14px;top:26px">${I.sparkle}</span>
    </div>
    <div>
      <span class="eyebrow reveal">${I.sparkle} ${esc(about.kicker)}</span>
      <h1 class="h1 reveal" style="margin-top:14px">${esc(about.headline)}</h1>
      ${String(about.bio || '')
        .split(/\n\n+/)
        .map(
          (p: string, i: number) =>
            `<p class="reveal" style="font-size:1.08rem;margin-top:${i ? 14 : 22}px">${esc(p)}</p>`,
        )
        .join('')}
      <div class="reveal" style="margin-top:24px;display:flex;gap:16px;flex-wrap:wrap;align-items:center"><a href="/contact/" class="btn">Work with me ${I.arrowRight}</a>${socials(site)}</div>
    </div>
  </div>
</section>
<section class="section-sm"><div class="container">
  <div class="section-head"><div><span class="eyebrow">${I.sparkle} What sets me apart</span><h2 class="h2" style="margin-top:10px">How I work</h2></div></div>
  <div class="three-col">${(about.strengths || []).map((x: any) => `<div class="highlight update reveal"><div class="h3">${esc(x.title)}</div><p class="muted">${esc(x.detail)}</p></div>`).join('')}</div>
  <div class="cta creator reveal"><span class="eyebrow">${I.sparkle} Content creator</span><h2 class="h2" style="margin-top:10px">${esc(home.contentTitle)}</h2>
    <p class="lead" style="margin:14px auto 0;color:var(--ink)">${esc(home.contentIntro)}</p>
    <div class="skills" style="justify-content:center;margin:22px 0">${(home.contentItems || []).map((x: any) => `<span class="chip">${esc(x.title)}</span>`).join('')}</div>
    <div class="card-actions" style="justify-content:center"><a href="/#my-world" class="btn">See my content ${I.arrowRight}</a><a href="/contact/?topic=Collaboration" class="btn btn-ghost">Collaborate</a></div></div>
  ${
    SHOW_TOP_TECH
      ? `<div class="section-head" style="margin-top:64px"><div><span class="eyebrow">${I.sparkle} Top tech</span><h2 class="h2" style="margin-top:10px">Tools I build with</h2></div></div>
  <div class="three-col">${(about.stack || []).map((x: any) => `<div class="card card-pad card-pop reveal"><h3 class="h3" style="margin-bottom:14px">${esc(x.title)}</h3><div class="skills">${chips(x.detail)}</div></div>`).join('')}</div>`
      : ''
  }
</div></section>
<div style="color:var(--blush-200)">${wave()}</div>
<section class="band section" style="margin-top:-2px"><div class="container two-col">
  <div class="card card-pad card-pop"><h2 class="h3" style="margin-bottom:18px;font-size:1.5rem">Experience & roles</h2>${timeline(about.experience)}</div>
  <div style="display:grid;gap:24px;align-content:start">
    <div class="card card-pad card-pop"><h2 class="h3" style="margin-bottom:18px;font-size:1.5rem">Education</h2>${timeline(about.education)}</div>
    <div class="card card-pad card-pop"><h2 class="h3" style="margin-bottom:14px;font-size:1.5rem">Certifications</h2><ul class="checklist" style="margin-top:0">${(about.certifications || []).map((c: string) => `<li>${I.award}${esc(c)}</li>`).join('')}</ul></div>
  </div>
</div></section>
<div style="color:var(--blush-200)">${wave(true)}</div>
<section class="section"><div class="container">
  <div class="section-head"><div><span class="eyebrow">${I.sparkle} Results</span><h2 class="h2" style="margin-top:10px">Awards & recognition</h2></div></div>
  <div class="three-col">${(about.achievements || []).map((a: any) => `<div class="highlight reveal" style="text-align:left;height:100%"><div style="font-size:.75rem;font-weight:800;letter-spacing:.12em;color:var(--rose-500)">${esc(a.period)}</div><div class="h3" style="margin-top:6px">${esc(a.title)}</div>${a.org ? `<div class="muted" style="margin-top:6px;font-size:.95rem">${esc(a.org)}</div>` : ''}</div>`).join('')}</div>
</div></section>`;
    enhance(app);
  } catch (e) {
    console.error(e);
    app.innerHTML = errorBox();
  }
}
main();
