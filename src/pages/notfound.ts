import { boot, $ } from '../lib/ui';
boot();
$('#app')!.innerHTML =
  `<section style="min-height:70vh;display:grid;place-items:center;text-align:center;padding:24px"><div>
  <div class="display" style="font-size:clamp(5rem,18vw,11rem)">404</div>
  <p class="script" style="font-size:2rem">this wish got lost somewhere</p>
  <a href="/" class="btn" style="margin-top:20px">Back home</a></div></section>`;
