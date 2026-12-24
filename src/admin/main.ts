/** Private dashboard: Supabase sign-in, layout and hash-based routing. */
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource-variable/dm-sans';
import '../styles/main.css';
import '../styles/admin.css';
import { hasSupabase } from '../lib/config';
import { sb } from '../lib/supabase';
import { esc } from '../lib/ui';
import { I } from '../lib/icons';
import { overview } from './views/overview';
import { settingsView } from './views/settings';
import { collectionView } from './views/collections';
import { galleryList } from './views/gallery-list';
import { galleryEditor } from './views/gallery-editor';
import { inquiriesView } from './views/inquiries';
import { analyticsView } from './views/analytics';
import { setDirtyGuard, hasUnsavedChanges } from './guard';

const root = document.getElementById('admin')!;

const NAV: [string, string][] = [
  ['overview', 'Overview'],
  ['home', 'Home Page'],
  ['products', 'Products'],
  ['services', 'Services'],
  ['my-world', 'My World (social)'],
  ['workshops', 'Workshops'],
  ['gallery', 'Gallery'],
  ['links', 'Links'],
  ['about', 'About'],
  ['contact', 'Contact'],
  ['inquiries', 'Inquiries'],
  ['analytics', 'Analytics'],
  ['settings', 'Settings'],
];

function setupScreen() {
  root.innerHTML = `<div class="login-wrap"><div class="card card-pad card-pop" style="max-width:560px;border-radius:28px;padding:34px">
    <h1 class="h3" style="font-size:1.6rem">Connect Supabase to use the dashboard</h1>
    <p class="muted">The public website already works with its starter content. To log in, upload photos and edit content:</p>
    <ol style="line-height:1.8"><li>Create a Supabase project and run <code>supabase/schema.sql</code> in the SQL editor.</li>
    <li>Add yourself in <b>Authentication → Users</b> (email + password).</li>
    <li>Copy <code>.env.example</code> to <code>.env</code> and paste your project URL and anon key.</li>
    <li>Restart <code>npm run dev</code> (or redeploy).</li></ol>
    <p class="muted">Full steps are in <b>README.md</b>.</p><a href="/" class="btn btn-ghost btn-sm">← Back to website</a></div></div>`;
}

function loginScreen(msg = '') {
  root.innerHTML = `<div class="login-wrap"><form id="login" class="card card-pad card-pop" style="width:min(420px,100%);display:grid;gap:16px;border-radius:28px;padding:34px">
    <div style="text-align:center"><span class="brand" style="justify-content:center"><span class="mark">${I.sparkle}</span></span>
    <h1 class="h3" style="font-size:1.6rem;margin-top:14px">Private dashboard</h1><p class="muted" style="margin:6px 0 0;font-size:.95rem">Sign in to upload and manage your content.</p></div>
    <div class="field"><label for="em">Email</label><input id="em" type="email" class="input" required autocomplete="username"></div>
    <div class="field"><label for="pw">Password</label><input id="pw" type="password" class="input" required autocomplete="current-password"></div>
    <div id="lmsg">${msg ? `<div class="form-msg err" role="alert">${esc(msg)}</div>` : ''}</div>
    <button class="btn" style="justify-content:center">Sign in</button>
    <a href="/" class="muted" style="text-align:center;font-size:.9rem">← Back to website</a></form></div>`;
  const f = document.getElementById('login') as HTMLFormElement;
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = f.querySelector('button')!;
    btn.disabled = true;
    btn.textContent = 'Signing in…';
    const c = await sb();
    const { error } = await c.auth.signInWithPassword({
      email: (f.querySelector('#em') as HTMLInputElement).value.trim(),
      password: (f.querySelector('#pw') as HTMLInputElement).value,
    });
    if (error) {
      loginScreen(
        error.message === 'Invalid login credentials' ? 'That email or password is not right.' : error.message,
      );
      return;
    }
    start();
  });
}

function shell(newCount: number) {
  root.innerHTML = `<div class="admin">
    <div class="admin-mobile-top"><b>Dashboard</b><button class="a-btn icon" id="mt" aria-label="Menu">${I.menu}</button></div>
    <aside class="admin-side" id="side"><a href="#/overview" class="brand"><span class="mark">${I.sparkle}</span><span>Studio</span></a>
      <nav aria-label="Dashboard">${NAV.map(([k, l]) => `<a href="#/${k}" data-k="${k}">${l}${k === 'inquiries' && newCount ? ` <span class="badge new" style="margin-left:auto">${newCount}</span>` : ''}</a>`).join('')}</nav>
      <div class="side-foot"><a href="/" target="_blank" rel="noopener">↗ View website</a><button id="logout">⎋ Log out</button></div></aside>
    <main class="admin-main" id="view"></main></div>`;
  document
    .getElementById('mt')!
    .addEventListener('click', () => document.getElementById('side')!.classList.toggle('open'));
  document.getElementById('logout')!.addEventListener('click', async () => {
    await (await sb()).auth.signOut();
    loginScreen();
  });
}

async function route() {
  const view = document.getElementById('view');
  if (!view) return;
  const [k, id] = location.hash.replace(/^#\/?/, '').split('/');
  const key = k || 'overview';
  document
    .querySelectorAll('#side nav a')
    .forEach((a) => a.classList.toggle('on', (a as HTMLElement).dataset.k === key));
  document.getElementById('side')?.classList.remove('open');
  setDirtyGuard(null);
  view.innerHTML = '<div class="skeleton" style="height:240px"></div>';
  try {
    switch (key) {
      case 'overview':
        return await overview(view);
      case 'home':
        return await settingsView(view, 'home');
      case 'about':
        return await settingsView(view, 'about');
      case 'services':
        return await settingsView(view, 'services');
      case 'contact':
        return await settingsView(view, 'contact');
      case 'settings':
        return await settingsView(view, 'site');
      case 'my-world':
        return await collectionView(view, 'world_items');
      case 'products':
        return await collectionView(view, 'products');
      case 'workshops':
        return await collectionView(view, 'workshops');
      case 'links':
        return await collectionView(view, 'links');
      case 'gallery':
        return id ? await galleryEditor(view, id) : await galleryList(view);
      case 'inquiries':
        return await inquiriesView(view);
      case 'analytics':
        return await analyticsView(view);
      default:
        location.hash = '#/overview';
    }
  } catch (e: any) {
    view.innerHTML = `<div class="panel"><h2>Couldn't load this section</h2><p class="muted">${esc(e.message)}</p><p class="muted">If this is a fresh Supabase project, make sure you've run <code>supabase/schema.sql</code>.</p></div>`;
  }
}

async function start() {
  const c = await sb();
  const { data } = await c.auth.getSession();
  if (!data.session) return loginScreen();
  const { data: ok, error } = await c.rpc('is_admin');
  if (error || !ok) {
    await c.auth.signOut();
    return loginScreen(
      error ? `Setup issue: ${error.message}` : 'This account is not an admin. Add its email to the admin_users table.',
    );
  }
  const { count } = await c.from('inquiries').select('id', { count: 'exact', head: true }).eq('status', 'new');
  shell(count || 0);
  route();
}

window.addEventListener('hashchange', () => route());
window.addEventListener('beforeunload', (e) => {
  if (hasUnsavedChanges()) {
    e.preventDefault();
    e.returnValue = '';
  }
});
if (!hasSupabase) setupScreen();
else start().catch((e) => loginScreen(e.message));
