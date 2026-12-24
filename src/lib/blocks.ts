import { I } from './icons';
import { esc } from './ui';
export const pageHero = (eyebrow: string, title: string, script = '', lead = '', extra = '') => `
<section class="page-hero">
  <span class="deco-star spin-slow" style="width:54px;right:8%;top:30px;color:var(--blush-400)">${I.snowflake}</span>
  <span class="deco-star bob" style="width:26px;right:20%;top:110px">${I.sparkle}</span>
  <span class="deco-star bob" style="width:16px;left:46%;top:24px;color:var(--rose-500)">${I.sparkle}</span>
  <div class="container">
    <span class="eyebrow reveal">${I.sparkle} ${esc(eyebrow)}</span>
    <h1 class="h1 reveal" style="margin-top:14px">${esc(title)}</h1>
    ${script ? `<div class="script reveal" style="font-size:1.8rem;margin-top:6px">${esc(script)}</div>` : ''}
    ${lead ? `<p class="lead reveal">${esc(lead)}</p>` : ''}
    ${extra}
  </div>
</section>`;
export const loading = () =>
  `<div class="container" style="padding:40px 0 80px"><div class="skeleton" style="height:56px;width:40%;margin-bottom:20px"></div><div class="skeleton" style="height:320px"></div></div>`;
export const errorBox = (msg = 'Something went wrong loading this page. Please refresh.') =>
  `<div class="container" style="padding:60px 0"><div class="empty"><div class="h3">Hmm…</div><p>${esc(msg)}</p></div></div>`;
