/** Small UI feedback helpers for the dashboard. */
let timer: ReturnType<typeof setTimeout> | undefined;
export function toast(msg: string, err = false) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.className = `toast ${err ? 'err' : ''}`;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => {
    el!.hidden = true;
  }, 3600);
}
export const confirmDelete = (what: string) =>
  window.confirm(`Delete "${what}"? This permanently removes it and can't be undone.`);
export const badge = (s: string) => `<span class="badge ${s}">${s}</span>`;
