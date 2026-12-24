const s = (
  body: string,
  vb = '0 0 24 24',
  extra = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"',
) => `<svg viewBox="${vb}" ${extra} aria-hidden="true">${body}</svg>`;
export const I = {
  sparkle: s(
    '<path d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0Z"/>',
    '0 0 24 24',
    'fill="currentColor"',
  ),
  snowflake: s(
    [0, 60, 120]
      .map((r) => `<g transform="rotate(${r} 32 32)"><path d="M32 4v56"/><path d="M24 10l8 8 8-8M24 54l8-8 8 8"/></g>`)
      .join(''),
    '0 0 64 64',
    'fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"',
  ),
  flower: `<svg viewBox="0 0 64 64" aria-hidden="true">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="32" cy="16" rx="11" ry="15" fill="currentColor" transform="rotate(${r} 32 32)"/>`).join('')}<circle cx="32" cy="32" r="9" fill="#f8e3a3" stroke="#6e1423" stroke-width="3"/></svg>`,
  arrowRight: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  arrowUpRight: s('<path d="M7 17 17 7M8 7h9v9"/>'),
  arrowLeft: s('<path d="M19 12H5M11 18l-6-6 6-6"/>'),
  check: s('<path d="m5 12 5 5 9-10"/>'),
  search: s('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  close: s('<path d="M18 6 6 18M6 6l12 12"/>'),
  menu: s('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  left: s('<path d="m15 18-6-6 6-6"/>'),
  right: s('<path d="m9 18 6-6-6-6"/>'),
  images: s('<rect x="7" y="3" width="14" height="14" rx="3"/><path d="M3 7v11a3 3 0 0 0 3 3h11"/>'),
  calendar: s('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
  pin: s('<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>'),
  tag: s('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),
  user: s('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  users: s(
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.2 2.2 3.8 5"/>',
  ),
  play: s('<path d="M8 5v14l11-7z"/>', '0 0 24 24', 'fill="currentColor"'),
  send: s('<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'),
  award: s('<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>'),
  mail: s('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'),
  globe: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'),
  instagram: s(
    '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  ),
  youtube: s('<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>'),
  linkedin: s(
    '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V21h-4z"/>',
    '0 0 24 24',
    'fill="currentColor"',
  ),
  tiktok: s(
    '<path d="M16.6 3c.4 2.2 1.8 3.7 4 4v3.2c-1.5 0-2.9-.4-4-1.2v6.3c0 3.4-2.6 5.7-5.8 5.7A5.7 5.7 0 0 1 5 15.3c0-3.4 2.9-6 6.4-5.6v3.3c-1.4-.4-3 .6-3 2.3 0 1.4 1.1 2.5 2.5 2.5s2.5-1 2.5-2.6V3z"/>',
    '0 0 24 24',
    'fill="currentColor"',
  ),
  code: s('<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>'),
  bot: s('<rect x="4" y="8" width="16" height="11" rx="4"/><path d="M12 8V4M9 13v1M15 13v1M2 13v2M22 13v2"/>'),
  flow: s(
    '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><path d="M10 6.500h5a2.500 2.500 0 0 1 2.500 2.500v5"/>',
  ),
  chart: s('<path d="M4 4v16h16"/><path d="m8 14 3-4 3 2 5-6"/>'),
  layout: s('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M9 9v11"/>'),
  sparkles: s(
    '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  ),
};
export function platformIcon(p?: string) {
  const k = (p || '').toLowerCase();
  if (k.includes('insta')) return I.instagram;
  if (k.includes('you')) return I.youtube;
  if (k.includes('linked')) return I.linkedin;
  if (k.includes('tik')) return I.tiktok;
  if (k.includes('mail')) return I.mail;
  if (k.includes('git')) return I.code;
  return I.globe;
}
/** Icon for a product or service category. */
export function categoryIcon(c?: string) {
  const k = (c || '').toLowerCase();
  if (k.includes('content')) return I.play;
  if (k.includes('collab')) return I.users;
  if (k.includes('workshop')) return I.calendar;
  if (k.includes('automation')) return I.flow;
  if (k.includes('agent') || k.includes('chatbot')) return I.bot;
  if (k.includes('machine')) return I.chart;
  if (k.includes('full-stack')) return I.code;
  if (k.includes('portfolio')) return I.user;
  return I.layout;
}
export const wave = (flip = false) =>
  `<svg class="wave" viewBox="0 0 1440 46" preserveAspectRatio="none" style="${flip ? 'transform:scaleY(-1)' : ''}" aria-hidden="true"><path fill="currentColor" d="M0 24c80 0 80-20 160-20s80 20 160 20 80-20 160-20 80 20 160 20 80-20 160-20 80 20 160 20 80-20 160-20 80 20 160 20 80-20 160-20v42H0z"/></svg>`;
export const badge = (text = 'aishwarya ✦ portfolio ✦ ') =>
  `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="bc" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1 -88 0"/></defs><circle cx="60" cy="60" r="58" fill="#fff" stroke="#6e1423" stroke-width="3"/><g class="spin-slow" style="transform-origin:60px 60px"><text fill="#6e1423" style="font-family:Montserrat;font-weight:800;font-size:12.5px;text-transform:uppercase"><textPath href="#bc" textLength="274">${text}</textPath></text></g><path transform="translate(44 44) scale(1.33)" fill="#6e1423" d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0Z"/></svg>`;
export const folder = (img: string, tint: string) => `<div class="folder">
  <svg viewBox="0 0 200 160" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M10 28a14 14 0 0 1 14-14h50l14 16h88a14 14 0 0 1 14 14v96a14 14 0 0 1-14 14H24a14 14 0 0 1-14-14z" fill="${tint}" stroke="#6e1423" stroke-width="4"/></svg>
  <div class="paper"><img src="${img}" alt="" loading="lazy"></div>
  <svg viewBox="0 0 200 160" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M8 66a12 12 0 0 1 12-12h160a12 12 0 0 1 12 12l-8 76a14 14 0 0 1-14 12H28a14 14 0 0 1-14-12z" fill="#f0cdc8" stroke="#6e1423" stroke-width="4"/><path d="M40 120h40" stroke="#6e1423" stroke-width="4" stroke-linecap="round"/></svg>
</div>`;
