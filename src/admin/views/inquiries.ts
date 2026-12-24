import { esc } from '../../lib/ui';
import { sb } from '../../lib/supabase';
import { db } from '../api';
import { toast, badge } from '../feedback';

export async function inquiriesView(view: HTMLElement) {
  let items = await db.all('inquiries');
  items.reverse();
  let f = 'new';
  let open = '';
  const render = () => {
    const shown = items.filter((x) => f === 'all' || x.status === f);
    view.innerHTML = `<div class="admin-top"><div><h1>Inquiries</h1><p>Messages sent through the contact form.</p></div></div>
      <div class="seg" style="margin-bottom:14px">${['new', 'read', 'archived', 'all'].map((s) => `<button class="${f === s ? 'on' : ''}" data-f="${s}" style="text-transform:capitalize">${s} (${s === 'all' ? items.length : items.filter((x) => x.status === s).length})</button>`).join('')}</div>
      <div class="a-list">${
        shown
          .map(
            (
              it,
            ) => `<div class="panel" style="padding:16px"><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
        <button data-open="${it.id}" style="flex:1;min-width:200px;text-align:left;background:none;border:0;padding:0"><b>${esc(it.name)}</b> <span class="muted">· ${esc(it.type)}${it.subject ? ` · ${esc(it.subject)}` : ''}</span><br><small class="muted">${esc(it.email)} · ${new Date(it.created_at).toLocaleString('en-GB')}</small></button>
        ${badge(it.status)}<a class="a-btn" href="mailto:${esc(it.email)}?subject=${encodeURIComponent('Re: ' + (it.subject || it.type || 'your message'))}">Reply</a>
        <button class="a-btn" data-st="${it.id}:${it.status === 'archived' ? 'read' : 'archived'}">${it.status === 'archived' ? 'Restore' : 'Archive'}</button>
        <button class="a-btn danger" data-del="${it.id}">Delete</button></div>
        ${open === it.id ? `<p style="white-space:pre-wrap;margin:14px 0 0;padding:14px;background:#fff6f4;border-radius:12px">${esc(it.message)}</p>` : ''}</div>`,
          )
          .join('') || '<div class="panel muted">No messages here.</div>'
      }</div>`;
    view.querySelectorAll<HTMLElement>('[data-f]').forEach((b) =>
      b.addEventListener('click', () => {
        f = b.dataset.f!;
        render();
      }),
    );
    view.querySelectorAll<HTMLElement>('[data-open]').forEach((b) =>
      b.addEventListener('click', async () => {
        const it = items.find((x) => x.id === b.dataset.open)!;
        open = open === it.id ? '' : it.id;
        if (it.status === 'new') {
          it.status = 'read';
          (await sb())
            .from('inquiries')
            .update({ status: 'read' })
            .eq('id', it.id)
            .then(() => {});
        }
        render();
      }),
    );
    view.querySelectorAll<HTMLElement>('[data-st]').forEach((b) =>
      b.addEventListener('click', async () => {
        const [id, st] = b.dataset.st!.split(':');
        const { error } = await (await sb()).from('inquiries').update({ status: st }).eq('id', id);
        if (error) return toast(error.message, true);
        items.find((x) => x.id === id)!.status = st;
        render();
      }),
    );
    view.querySelectorAll<HTMLElement>('[data-del]').forEach((b) =>
      b.addEventListener('click', async () => {
        const it = items.find((x) => x.id === b.dataset.del)!;
        if (!confirm(`Delete the message from ${it.name}? This can't be undone.`)) return;
        try {
          await db.remove('inquiries', it.id);
          items = items.filter((x) => x.id !== it.id);
          render();
          toast('Deleted');
        } catch (e: any) {
          toast(e.message, true);
        }
      }),
    );
  };
  render();
}
