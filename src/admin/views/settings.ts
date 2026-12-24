import { seed } from '../../lib/seed';
import { SETTINGS } from '../content-config';
import { db } from '../api';
import { mountForm } from '../fields';
import { toast } from '../feedback';
import { setDirtyGuard } from '../guard';

export async function settingsView(view: HTMLElement, key: string) {
  const def = SETTINGS[key];
  const rows = await db.settings();
  const state: Record<string, any> = {
    ...(seed.settings[key] || {}),
    ...(rows.find((r) => r.key === key)?.value || {}),
  };
  let dirty = false;
  setDirtyGuard(() => dirty);
  view.innerHTML = `<div class="admin-top"><div><h1>${def.label}</h1><p>Changes go live as soon as you save.</p></div></div>
    <div class="panel"><form id="f"></form></div>
    <div class="actions-bar"><div class="grp"><button class="a-btn primary" id="save">Save changes</button></div><a class="a-btn" href="${def.preview}" target="_blank" rel="noopener">View page ↗</a></div>`;
  mountForm(view.querySelector('#f')!, def.fields, state, () => {
    dirty = true;
  });
  view.querySelector('#f')!.addEventListener('submit', (e) => e.preventDefault());
  view.querySelector('#save')!.addEventListener('click', async () => {
    try {
      await db.saveSetting(key, state);
      await db.log('updated', 'page', def.label);
      dirty = false;
      toast('Saved — live on the website ✓');
    } catch (e: any) {
      toast(e.message, true);
    }
  });
}
