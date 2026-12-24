import { esc } from '../../lib/ui';
import { sb } from '../../lib/supabase';
import { db } from '../api';

export async function analyticsView(view: HTMLElement, days = 30) {
  const c = await sb();
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const ev: any[] = [];
  for (let from = 0; from < 100000; from += 1000) {
    const { data, error } = await c
      .from('analytics_events')
      .select('type,path,ref,sid,meta,at')
      .gte('at', since)
      .order('at')
      .range(from, from + 999);
    if (error) throw error;
    ev.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  const entries = await db.all('gallery_entries');
  const count = (arr: any[], key: (x: any) => string | undefined) => {
    const m = new Map<string, number>();
    arr.forEach((a) => {
      const k = key(a);
      if (k) m.set(k, (m.get(k) || 0) + 1);
    });
    return [...m].sort((a, b) => b[1] - a[1]);
  };
  const pv = ev.filter((e) => e.type === 'pageview');
  const of = (t: string) => ev.filter((e) => e.type === t);
  const daily = Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 864e5).toISOString().slice(0, 10);
    return [d, pv.filter((e) => e.at.startsWith(d)).length] as [string, number];
  });
  const max = Math.max(1, ...daily.map((d) => d[1]));
  const kv = (rows: [string, number][], emptyMsg = 'No data yet.') =>
    rows.length
      ? `<div class="kv">${rows.map(([k, v]) => `<div><span>${esc(k)}</span><b>${v}</b></div>`).join('')}</div>`
      : `<p class="muted">${emptyMsg}</p>`;
  const gpv = pv.filter((e) => e.path.startsWith('/gallery') && !e.path.includes('/entry')).length;
  view.innerHTML = `<div class="admin-top"><div><h1>Analytics</h1><p>Privacy-friendly, first-party tracking — no cookies, no third parties. Only real visits are counted.</p></div>
    <div class="seg">${[7, 30, 90].map((d) => `<button class="${d === days ? 'on' : ''}" data-d="${d}">${d} days</button>`).join('')}</div></div>
  <div class="stats">${[
    ['Page views', pv.length],
    ['Unique visitors', new Set(pv.map((e) => e.sid).filter(Boolean)).size],
    ['Gallery page views', gpv],
    ['Gallery entry views', of('gallery_entry_view').length],
    ['Image viewer openings', of('lightbox_open').length],
    ['Featured photo clicks', of('featured_click').length],
  ]
    .map(([k, n]) => `<div class="stat"><div class="n">${n}</div><div class="k">${k}</div></div>`)
    .join('')}</div>
  <div class="panel" style="margin-top:18px"><h2>Daily page views</h2><div class="bars">${daily.map(([d, v]) => `<div title="${d}: ${v} views" style="height:${(v / max) * 100}%"></div>`).join('')}</div>
    <div style="display:flex;justify-content:space-between;color:var(--muted);font-size:.8rem;margin-top:6px"><span>${daily[0][0]}</span><span>${daily[daily.length - 1][0]}</span></div></div>
  <div class="a-grid2" style="margin-top:18px">
    <div class="panel"><h2>Top pages</h2>${kv(count(pv, (e) => e.path).slice(0, 10))}</div>
    <div class="panel"><h2>Most viewed gallery entries</h2>${kv(count(of('gallery_entry_view'), (e) => entries.find((g) => g.slug === e.meta?.slug)?.title || e.meta?.slug).slice(0, 8))}</div>
    <div class="panel"><h2>Gallery engagement</h2>${kv([
      ['Category / year filter uses', of('gallery_filter').length],
      ['Gallery searches', of('gallery_search').length],
      ['Image viewer openings', of('lightbox_open').length],
      ['Photo navigation (next / previous)', of('lightbox_nav').length],
      ['Featured photo clicks', of('featured_click').length],
      ['External event link clicks', of('event_link').length],
    ])}</div>
    <div class="panel"><h2>Popular filters</h2>${kv(count(of('gallery_filter'), (e) => e.meta?.value).slice(0, 6))}</div>
    <div class="panel"><h2>Outbound link clicks</h2>${kv(count(of('external_link'), (e) => e.meta?.label || e.meta?.href).slice(0, 8))}</div>
    <div class="panel"><h2>Referrers</h2>${kv(
      count(pv, (e) => {
        try {
          return e.ref ? new URL(e.ref).hostname : undefined;
        } catch {
          return undefined;
        }
      }).slice(0, 8),
      'No referrer data yet.',
    )}
      <div class="kv" style="margin-top:10px"><div><span>Video plays</span><b>${of('video_play').length}</b></div><div><span>Contact form messages</span><b>${of('inquiry_submit').length}</b></div></div></div>
  </div>`;
  view
    .querySelectorAll<HTMLElement>('[data-d]')
    .forEach((b) => b.addEventListener('click', () => analyticsView(view, Number(b.dataset.d))));
}
