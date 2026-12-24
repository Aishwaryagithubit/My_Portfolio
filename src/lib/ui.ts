import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource-variable/dm-sans';
import '@fontsource/caveat/600.css';
import '../styles/main.css';
import { I, platformIcon, categoryIcon } from './icons';
import { track } from './track';
import { youTubeId } from './video';
import type { Entry } from './types';

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector(sel) as T | null;
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  [...root.querySelectorAll(sel)] as T[];

/** Escape text before putting it into HTML. */
export const esc = (v: unknown) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
/** Only allow http(s), mailto and site-relative URLs in attributes. */
export const safeUrl = (u: unknown) => {
  const s = String(u ?? '').trim();
  return /^(https?:|mailto:|\/)/i.test(s) ? esc(s) : '';
};
export const paras = (t: string) =>
  String(t || '')
    .split(/\n\n+/)
    .filter(Boolean)
    .map((p) => `<p>${esc(p)}</p>`)
    .join('');
export const fmtDate = (
  d?: string | null,
  opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', opts) : '');
export const qs = (k: string) => new URLSearchParams(location.search).get(k);
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let io: IntersectionObserver | null = null;
/** Animate elements with .reveal as they scroll into view. */
export function reveal(root: ParentNode = document) {
  if (reduceMotion() || !('IntersectionObserver' in window)) {
    $$('.reveal', root).forEach((el) => el.classList.add('in'));
    return;
  }
  io ||= new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io!.unobserve(e.target);
        }
      }),
    { rootMargin: '0px 0px -60px 0px' },
  );
  $$('.reveal:not(.in)', root).forEach((el, i) => {
    (el as HTMLElement).style.transitionDelay ||= `${Math.min(i % 6, 5) * 60}ms`;
    io!.observe(el);
  });
}

/** 3D tilt + glare on [data-tilt] elements. */
export function tilt(root: ParentNode = document) {
  if (reduceMotion()) return;
  $$('[data-tilt]', root).forEach((el) => {
    if ((el as any)._tilt) return;
    (el as any)._tilt = true;
    el.classList.add('tilt');
    const glare = document.createElement('span');
    glare.className = 'glare';
    el.appendChild(glare);
    const max = Number(el.dataset.tilt) || 8;
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
      glare.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(255,255,255,.7), transparent 55%)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

function fadeImages(root: ParentNode = document) {
  $$<HTMLImageElement>('img.fade', root).forEach((img) => {
    if (img.complete && img.naturalWidth) img.classList.add('loaded');
    else img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
  });
}

export function enhance(root: ParentNode = document) {
  reveal(root);
  tilt(root);
  fadeImages(root);
}

export function socials(s: Record<string, string>, withEmail = true) {
  const items: [string, string, string][] = [
    ['linkedin', 'LinkedIn', I.linkedin],
    ['instagram', 'Instagram', I.instagram],
    ['youtube', 'YouTube', I.youtube],
    ['tiktok', 'TikTok', I.tiktok],
    ['portfolio', 'Academic portfolio', I.globe],
  ];
  return `<div class="socials">${items
    .filter(([k]) => s[k])
    .map(
      ([k, l, ic]) =>
        `<a class="social" href="${safeUrl(s[k])}" target="_blank" rel="noopener noreferrer" aria-label="${l}" data-label="${l}">${ic}</a>`,
    )
    .join(
      '',
    )}${withEmail && s.email ? `<a class="social" href="/contact/" aria-label="Email" data-label="Email">${I.mail}</a>` : ''}</div>`;
}

export function galleryCard(e: Entry, opts: { featured?: boolean; eager?: boolean } = {}) {
  const m = e.media[0];
  const meta = [e.category?.name, e.location, e.year].filter(Boolean).join(' · ');
  return `<a href="/gallery/entry/?slug=${encodeURIComponent(e.slug)}" class="g-card" ${opts.featured ? 'data-featured' : ''} data-slug="${esc(e.slug)}" aria-label="${esc(e.title)}${e.media.length > 1 ? `, ${e.media.length} photos` : ''}">
    <img class="fade" src="${safeUrl(m.media_url)}" alt="${esc(m.alt_text || e.title)}" width="${m.width}" height="${m.height}" loading="${opts.eager ? 'eager' : 'lazy'}" decoding="async">
    ${e.media.length > 1 ? `<span class="count-badge">${I.images}${e.media.length}</span>` : ''}
    <div class="overlay"><h3>${esc(e.title)}</h3><p>${esc(meta)}</p></div></a>`;
}

/** Cover image, or an icon and title when a project has no screenshot. */
export const productArt = (p: any, extra = '') =>
  p.cover
    ? `<img src="${safeUrl(p.cover)}" alt="${esc(p.title)} screenshot" ${extra} style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top">`
    : `<div class="placeholder-art icon-art"><i>${categoryIcon(p.category)}</i><b>${esc(p.title)}</b></div>`;

export const demoUrl = (title: string) =>
  `/contact/?topic=${encodeURIComponent('Project demo')}&project=${encodeURIComponent(title)}`;

export function productCard(p: any) {
  const link = `/products/item/?slug=${encodeURIComponent(p.slug)}`;
  return `<article class="card card-pop product-card" style="border-radius:26px">
    <a class="thumb" href="${link}" tabindex="-1" aria-hidden="true">${p.stage ? `<span class="tag stage" style="background:#fff;border:2px solid var(--wine)">${esc(p.stage)}</span>` : ''}${productArt(p, 'class="fade" loading="lazy"')}</a>
    <div class="body"><div>${p.category ? `<span class="tag">${esc(p.category)}</span>` : ''}</div>
      <h3 class="h3" style="font-size:1.4rem"><a href="${link}">${esc(p.title)}</a></h3><p class="muted" style="margin:0;flex:1">${esc(p.summary || p.tagline)}</p>
      <div class="card-actions"><a class="btn btn-sm" href="${link}" aria-label="View details: ${esc(p.title)}">View details</a><a class="btn btn-ghost btn-sm" href="${demoUrl(p.title)}" aria-label="Request a demo: ${esc(p.title)}">Request a demo</a></div></div></article>`;
}

/** Social / video card used in the home page "My World" section. */
export function worldCard(i: any) {
  const vid = youTubeId(i.video_url);
  return `<article class="card card-pop product-card" style="border-radius:26px">
    ${
      vid
        ? `<div style="padding:10px"><div class="video" data-vid="${vid}" data-title="${esc(i.title)}"><img src="https://i.ytimg.com/vi/${vid}/hqdefault.jpg" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;opacity:.9"><button class="play" aria-label="Play video: ${esc(i.title)}"><span>${I.play.replace('<svg', '<svg width="26" height="26"')}</span></button></div></div>`
        : `<div class="thumb">${i.cover ? `<img class="fade" src="${safeUrl(i.cover)}" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 30%">` : `<div class="placeholder-art icon-art"><i>${platformIcon(i.platform)}</i></div>`}</div>`
    }
    <div class="body"><div><span class="tag" style="display:inline-flex;gap:6px;align-items:center"><span style="width:14px;display:inline-flex">${platformIcon(i.platform)}</span>${esc(i.platform || i.type)}</span></div>
      <h3 class="h3">${esc(i.title)}</h3>${i.summary ? `<p class="muted" style="margin:0">${esc(i.summary)}</p>` : ''}
      ${i.url ? `<a href="${safeUrl(i.url)}" target="_blank" rel="noopener noreferrer" class="eyebrow" style="margin-top:auto;padding-top:8px" data-label="${esc(i.title)}">Follow along ${I.arrowUpRight}</a>` : ''}</div></article>`;
}

export const empty = (title: string, text: string, extra = '') =>
  `<div class="empty">${I.sparkle.replace('<svg', '<svg style="width:34px;color:var(--wine);margin:0 auto;display:block"')}<div class="h3">${esc(title)}</div><p>${esc(text)}</p>${extra}</div>`;
export const iconFor = platformIcon;

/** ---------- Lightbox ---------- */
type LbItem = { src: string; alt: string; caption?: string };
let lb: HTMLElement | null = null;
export function openLightbox(items: LbItem[], start: number, title = '') {
  lb?.remove();
  let i = start;
  let x0: number | null = null;
  const prev = document.activeElement as HTMLElement | null;
  lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', `${title} photos`);
  lb.innerHTML = `<div class="lb-top"><span style="font-weight:700">${esc(title)} <span class="lb-count" style="opacity:.6;font-weight:500"></span></span><button class="lb-btn lb-close" aria-label="Close viewer">${I.close}</button></div>
    <div class="lb-stage"><img alt="">${items.length > 1 ? `<button class="lb-btn lb-prev" aria-label="Previous photo">${I.left}</button><button class="lb-btn lb-next" aria-label="Next photo">${I.right}</button>` : ''}</div>
    <div class="lb-cap" aria-live="polite"></div>
    ${items.length > 1 ? `<div class="lb-thumbs">${items.map((it, n) => `<button data-n="${n}" aria-label="Show photo ${n + 1}"><img src="${safeUrl(it.src)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}`;
  document.body.appendChild(lb);
  document.body.style.overflow = 'hidden';
  const img = $<HTMLImageElement>('.lb-stage img', lb)!;
  const show = () => {
    const it = items[i];
    img.classList.remove('lb-anim');
    void img.offsetWidth;
    img.classList.add('lb-anim');
    img.src = it.src;
    img.alt = it.alt;
    $('.lb-cap', lb!)!.textContent = it.caption || it.alt;
    $('.lb-count', lb!)!.textContent = `· ${i + 1} / ${items.length}`;
    $$('.lb-thumbs button', lb!).forEach((b, n) => b.setAttribute('aria-current', String(n === i)));
  };
  const go = (d: number) => {
    i = (i + d + items.length) % items.length;
    show();
    track('lightbox_nav', { title });
  };
  const close = () => {
    lb?.remove();
    lb = null;
    document.body.style.overflow = '';
    removeEventListener('keydown', key);
    prev?.focus();
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };
  addEventListener('keydown', key);
  $('.lb-close', lb)!.addEventListener('click', close);
  $('.lb-prev', lb)?.addEventListener('click', () => go(-1));
  $('.lb-next', lb)?.addEventListener('click', () => go(1));
  $$('.lb-thumbs button', lb).forEach((b) =>
    b.addEventListener('click', () => {
      i = Number(b.dataset.n);
      show();
    }),
  );
  const stage = $('.lb-stage', lb)!;
  stage.addEventListener('click', (e) => {
    if (e.target === stage) close();
  });
  stage.addEventListener(
    'touchstart',
    (e) => {
      x0 = e.touches[0].clientX;
    },
    { passive: true },
  );
  stage.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
    x0 = null;
  });
  show();
  $<HTMLButtonElement>('.lb-close', lb)!.focus();
  track('lightbox_open', { title, index: start });
}

/** ---------- Page boot: nav, menu, tracking ---------- */
export function boot() {
  const btn = $('#menu-btn'),
    panel = $('#mobile-nav');
  const setOpen = (o: boolean) => {
    if (!panel) return;
    panel.hidden = !o;
    btn?.setAttribute('aria-expanded', String(o));
    document.body.style.overflow = o ? 'hidden' : '';
  };
  btn?.addEventListener('click', () => setOpen(true));
  $('#menu-close')?.addEventListener('click', () => setOpen(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
  $('#year') && ($('#year')!.textContent = String(new Date().getFullYear()));
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as HTMLElement).closest('a') as HTMLAnchorElement | null;
      if (!a) return;
      if (a.hasAttribute('data-featured')) track('featured_click', { slug: a.dataset.slug });
      try {
        const u = new URL(a.href);
        if (u.origin !== location.origin)
          track(a.dataset.track || 'external_link', {
            href: a.href,
            label: a.dataset.label || a.textContent?.trim().slice(0, 60),
          });
      } catch {}
    },
    { capture: true },
  );
  track('pageview');
  enhance();
  document.querySelector('main')?.classList.add('page-enter');
}

/** Fill footer/header bits that come from settings. */
export function applySiteSettings(site: Record<string, any>) {
  $$('[data-site="name"]').forEach((el) => (el.textContent = site.name));
  $$('[data-site="tagline"]').forEach((el) => (el.textContent = site.tagline));
  $$('[data-site="location"]').forEach((el) => (el.textContent = site.location));
  $$<HTMLAnchorElement>('[data-site="email"]').forEach((el) => {
    el.textContent = site.email;
    el.href = '/contact/';
  });
  const fs = $('#footer-socials');
  if (fs) fs.innerHTML = socials(site);
}
