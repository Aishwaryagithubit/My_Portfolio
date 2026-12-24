import { boot, enhance, esc, safeUrl, applySiteSettings, empty, fmtDate, $, $$ } from '../lib/ui';
import { getSettings, getWorkshops } from '../lib/data';
import { pageHero, loading, errorBox } from '../lib/blocks';
import { I } from '../lib/icons';
import type { Item } from '../lib/types';

const card = (
  w: Item,
  past: boolean,
) => `<article class="card card-pop reveal" style="overflow:hidden;border-radius:26px;max-width:920px">
  ${w.cover ? `<img src="${safeUrl(w.cover)}" alt="Photo from ${esc(w.title)}" loading="lazy" style="width:100%;max-height:420px;object-fit:cover;border-bottom:3px solid var(--wine)">` : ''}
  <div class="card-pad" style="display:grid;gap:10px">
    <div style="display:flex;gap:8px;flex-wrap:wrap">${w.mode ? `<span class="tag">${esc(w.mode)}</span>` : ''}${past ? '<span class="tag" style="background:#eee;color:#555">Past</span>' : ''}</div>
    <h3 class="h3" style="font-size:1.45rem">${esc(w.title)}</h3>
    <div class="meta-row" style="font-size:.92rem">
      ${w.date || !past ? `<span>${I.calendar}${w.date ? esc(fmtDate(w.date, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })) : 'Date to be announced'}${w.end_date && w.end_date !== w.date ? ` – ${esc(fmtDate(w.end_date))}` : ''}</span>` : ''}
      ${w.time ? `<span>${I.clock}${esc(w.time)}</span>` : ''}${w.location ? `<span>${I.pin}${esc(w.location)}</span>` : ''}${w.capacity ? `<span>${I.users}${esc(w.capacity)} seats</span>` : ''}
    </div>
    ${w.summary ? `<p style="margin:0">${esc(w.summary)}</p>` : ''}${w.description ? `<p class="muted" style="margin:0;white-space:pre-line">${esc(w.description)}</p>` : ''}
    ${!past && w.registration_url ? `<a href="${safeUrl(w.registration_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm" style="justify-self:start;margin-top:6px" data-label="Register: ${esc(w.title)}">Register ${I.arrowUpRight}</a>` : ''}
  </div></article>`;

async function main() {
  const app = $('#app')!;
  app.innerHTML = loading();
  boot();
  try {
    const [st, { upcoming, past }] = await Promise.all([getSettings(), getWorkshops()]);
    applySiteSettings(st.site);
    let tab: 'up' | 'past' = upcoming.length || !past.length ? 'up' : 'past';
    app.innerHTML =
      pageHero('Learn together', 'Workshops', '', 'Practical sessions on technology for students and communities.') +
      `<section class="section-sm" style="padding-top:0"><div class="container">
        <div class="tabs" role="tablist" aria-label="Workshops"><button role="tab" data-tab="up">Upcoming (${upcoming.length})</button><button role="tab" data-tab="past">Past (${past.length})</button></div>
        <div role="tabpanel" id="panel" style="display:grid;gap:22px;margin-top:28px"></div></div></section>`;
    const render = () => {
      $$('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
      const list = tab === 'up' ? upcoming : past;
      $('#panel')!.innerHTML = list.length
        ? list.map((w) => card(w, tab === 'past')).join('')
        : tab === 'up'
          ? empty(
              'New workshops are being planned',
              "Want me to run a session for your community, school or team? Get in touch and let's plan something together.",
              '<a href="/contact/" class="btn" style="margin-top:20px">Invite me</a>',
            )
          : empty('No past workshops listed yet', 'Past sessions will appear here.');
      enhance($('#panel')!);
    };
    $$('[data-tab]').forEach((b) =>
      b.addEventListener('click', () => {
        tab = b.dataset.tab as any;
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
