import { esc } from '../lib/ui';
import type { Field } from './content-config';
import { ACCEPT, uploadImage, validate } from './api';
import { toast } from './feedback';

/** Builds a form from field definitions and keeps `state` in sync. */
export function mountForm(
  root: HTMLElement,
  fields: Field[],
  state: Record<string, any>,
  onChange: () => void = () => {},
) {
  root.classList.add('a-form');
  root.innerHTML = fields
    .map(
      (f) => `<div data-f="${f.name}" class="${f.wide || ['objects', 'images'].includes(f.type) ? 'wide' : ''}"></div>`,
    )
    .join('');
  const render = (f: Field) => {
    const box = root.querySelector<HTMLElement>(`[data-f="${f.name}"]`)!;
    const v = state[f.name];
    const id = `f-${f.name}`;
    const help = f.help ? `<small>${esc(f.help)}</small>` : '';
    const label = `<label for="${id}">${esc(f.label)}${f.required ? ' *' : ''}</label>`;
    let html = '';
    switch (f.type) {
      case 'checkbox':
        html = `<label class="a-check"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}> ${esc(f.label)}</label>`;
        break;
      case 'textarea':
        html = `<div class="a-field">${label}<textarea id="${id}" class="a-input" placeholder="${esc(f.placeholder || '')}">${esc(v ?? '')}</textarea>${help}</div>`;
        break;
      case 'list':
        html = `<div class="a-field">${label}<textarea id="${id}" class="a-input">${esc((v || []).join('\n'))}</textarea>${help}</div>`;
        break;
      case 'select':
        html = `<div class="a-field">${label}<select id="${id}" class="a-input"><option value="">—</option>${f.options!.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${help}</div>`;
        break;
      case 'image':
        html = `<div class="a-field"><span class="lbl">${esc(f.label)}</span><div class="img-pick">${v ? `<img src="${esc(v)}" alt="">` : '<div style="width:110px;height:80px;border-radius:10px;background:var(--blush-100)"></div>'}
        <button type="button" class="a-btn" data-up>${v ? 'Replace' : 'Upload'}</button>${v ? '<button type="button" class="a-btn danger" data-clear>Remove</button>' : ''}<input type="file" accept="${ACCEPT.join(',')}" hidden></div><div data-prog></div>${help}</div>`;
        break;
      case 'images':
        html = `<div class="a-field"><span class="lbl">${esc(f.label)}</span><div style="display:flex;gap:10px;flex-wrap:wrap">${(v || []).map((u: string, i: number) => `<div><img src="${esc(u)}" alt="" style="width:110px;height:80px;object-fit:cover;border-radius:10px"><div style="display:flex;gap:2px;margin-top:4px"><button type="button" class="a-btn icon" data-mv="${i}:-1" ${i === 0 ? 'disabled' : ''}>←</button><button type="button" class="a-btn icon" data-mv="${i}:1" ${i === v.length - 1 ? 'disabled' : ''}>→</button><button type="button" class="a-btn icon danger" data-rm="${i}">✕</button></div></div>`).join('')}
        <button type="button" class="a-btn" data-up style="height:80px">+ Add images</button><input type="file" multiple accept="${ACCEPT.join(',')}" hidden></div><div data-prog></div>${help}</div>`;
        break;
      case 'objects':
        html = `<div class="a-field"><span class="lbl">${esc(f.label)}</span><div style="display:grid;gap:8px">${(v || []).map((o: any, i: number) => `<div class="obj-item">${f.sub!.map((s) => `<div class="a-field"><small>${esc(s.label)}</small><input class="a-input" data-o="${i}" data-k="${s.name}" value="${esc(o[s.name] ?? '')}"></div>`).join('')}<div style="display:flex;gap:4px"><button type="button" class="a-btn icon" data-up-row="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button type="button" class="a-btn icon danger" data-rm="${i}" aria-label="Remove">✕</button></div></div>`).join('')}
        <button type="button" class="a-btn" data-add style="justify-self:start">+ Add</button></div></div>`;
        break;
      default:
        html = `<div class="a-field">${label}<input id="${id}" class="a-input" type="${f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'email' ? 'email' : 'text'}" value="${esc(v ?? '')}" placeholder="${esc(f.placeholder || '')}">${help}</div>`;
    }
    box.innerHTML = html;
    const input = box.querySelector<HTMLInputElement>(`#${id}`);
    const set = (val: any) => {
      state[f.name] = val;
      onChange();
    };
    if (f.type === 'checkbox') input!.addEventListener('change', () => set(input!.checked));
    else if (f.type === 'list')
      input!.addEventListener('input', () =>
        set(
          input!.value
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      );
    else if (f.type === 'number')
      input!.addEventListener('input', () => set(input!.value === '' ? 0 : Number(input!.value)));
    else if (input) input.addEventListener(f.type === 'select' ? 'change' : 'input', () => set(input.value));
    if (f.type === 'image' || f.type === 'images') {
      const file = box.querySelector<HTMLInputElement>('input[type=file]')!;
      const prog = box.querySelector<HTMLElement>('[data-prog]')!;
      box.querySelector('[data-up]')!.addEventListener('click', () => file.click());
      box.querySelector('[data-clear]')?.addEventListener('click', () => {
        set('');
        render(f);
      });
      box.querySelectorAll<HTMLElement>('[data-rm]').forEach((b) =>
        b.addEventListener('click', () => {
          set((state[f.name] || []).filter((_: any, i: number) => i !== Number(b.dataset.rm)));
          render(f);
        }),
      );
      box.querySelectorAll<HTMLElement>('[data-mv]').forEach((b) =>
        b.addEventListener('click', () => {
          const [i, d] = b.dataset.mv!.split(':').map(Number);
          const a = [...state[f.name]];
          [a[i], a[i + d]] = [a[i + d], a[i]];
          set(a);
          render(f);
        }),
      );
      file.addEventListener('change', async () => {
        const { ok, errors } = validate([...(file.files || [])]);
        if (errors.length) toast(errors[0], true);
        for (const fl of f.type === 'image' ? ok.slice(0, 1) : ok) {
          prog.innerHTML = `<div class="upl"><span>Uploading ${esc(fl.name)}…</span><span class="bar"><i style="width:10%"></i></span></div>`;
          try {
            const r = await uploadImage(fl, (p) => {
              const i = prog.querySelector<HTMLElement>('.bar i');
              if (i) i.style.width = `${p * 100}%`;
            });
            set(f.type === 'image' ? r.url : [...(state[f.name] || []), r.url]);
          } catch (e: any) {
            toast(e.message, true);
          }
        }
        render(f);
      });
    }
    if (f.type === 'objects') {
      box.querySelectorAll<HTMLInputElement>('[data-o]').forEach((inp) =>
        inp.addEventListener('input', () => {
          const a = [...(state[f.name] || [])];
          a[Number(inp.dataset.o)] = { ...a[Number(inp.dataset.o)], [inp.dataset.k!]: inp.value };
          set(a);
        }),
      );
      box.querySelector('[data-add]')!.addEventListener('click', () => {
        set([...(state[f.name] || []), Object.fromEntries(f.sub!.map((s) => [s.name, '']))]);
        render(f);
      });
      box.querySelectorAll<HTMLElement>('[data-rm]').forEach((b) =>
        b.addEventListener('click', () => {
          set(state[f.name].filter((_: any, i: number) => i !== Number(b.dataset.rm)));
          render(f);
        }),
      );
      box.querySelectorAll<HTMLElement>('[data-up-row]').forEach((b) =>
        b.addEventListener('click', () => {
          const i = Number(b.dataset.upRow);
          const a = [...state[f.name]];
          [a[i - 1], a[i]] = [a[i], a[i - 1]];
          set(a);
          render(f);
        }),
      );
    }
  };
  fields.forEach(render);
}
