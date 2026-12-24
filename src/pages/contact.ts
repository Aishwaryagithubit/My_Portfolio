import { boot, enhance, esc, applySiteSettings, socials, qs, $ } from '../lib/ui';
import { getSettings, sendInquiry } from '../lib/data';
import { loading, errorBox } from '../lib/blocks';
import { I } from '../lib/icons';
import { track } from '../lib/track';

async function main() {
  const app = $('#app')!;
  app.innerHTML = loading();
  boot();
  try {
    const { contact, site } = await getSettings();
    applySiteSettings(site);
    app.innerHTML = `<section class="page-hero">
  <span class="deco-star spin-slow" style="width:56px;right:5%;top:40px;color:var(--blush-400)">${I.snowflake}</span>
  <div class="container about-grid" style="grid-template-columns:.9fr 1.1fr">
    <div>
      <span class="eyebrow reveal">${I.sparkle} Let's talk</span>
      <h1 class="h1 reveal" style="margin-top:14px">${esc(contact.headline)}</h1>
      <p class="lead reveal" style="margin-top:18px">${esc(contact.intro)}</p>
      <div class="reveal" style="display:grid;gap:14px;margin-top:26px">
        <a href="#cf" id="write" class="link-item"><span class="ic">${I.mail}</span><span><span class="t">Email</span><br><span class="d">${esc(contact.email)}</span></span></a>
        ${contact.location ? `<div class="link-item"><span class="ic">${I.pin}</span><span><span class="t">Based in</span><br><span class="d">${esc(contact.location)}</span></span></div>` : ''}
        ${contact.availability ? `<div class="link-item"><span class="ic">${I.sparkles}</span><span><span class="t">Availability</span><br><span class="d">${esc(contact.availability)}</span></span></div>` : ''}
      </div>
      <div class="reveal" style="margin-top:22px">${socials(site, false)}</div>
    </div>
    <form id="cf" class="card card-pad card-pop reveal" style="display:grid;gap:16px;border-radius:28px">
      <div class="two-col" style="gap:16px">
        <div class="field"><label for="c-name">Your name</label><input id="c-name" name="name" class="input" required maxlength="120" autocomplete="name"></div>
        <div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" class="input" required autocomplete="email"></div>
      </div>
      <div class="two-col" style="gap:16px">
        <div class="field"><label for="c-type">Topic</label><select id="c-type" name="type">${(contact.inquiryTypes || ['General']).map((t: string) => `<option>${esc(t)}</option>`).join('')}</select></div>
        <div class="field"><label for="c-subject">Subject</label><input id="c-subject" name="subject" class="input" maxlength="200"></div>
      </div>
      <div class="field"><label for="c-msg">Message</label><textarea id="c-msg" name="message" class="textarea" required minlength="5" maxlength="5000"></textarea></div>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div id="cf-msg" role="status"></div>
      <button class="btn" style="justify-self:start">Send message ${I.send}</button>
    </form>
  </div></section>`;
    enhance(app);
    const form = $<HTMLFormElement>('#cf')!;
    const msg = $('#cf-msg')!;
    // Links such as /contact/?topic=Project%20demo&project=Name fill in the form.
    const topic = qs('topic'),
      project = qs('project');
    const select = $<HTMLSelectElement>('#c-type')!;
    if (topic && [...select.options].some((o) => o.value === topic)) select.value = topic;
    if (project) $<HTMLInputElement>('#c-subject')!.value = `Demo request: ${project}`.slice(0, 200);
    $('#write')!.addEventListener('click', (e) => {
      e.preventDefault();
      form.scrollIntoView({ block: 'center' });
      $<HTMLInputElement>('#c-name')!.focus({ preventScroll: true });
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
      if (d.website) return;
      const btn = form.querySelector('button')!;
      btn.disabled = true;
      msg.innerHTML = '<div class="form-msg ok">Sending…</div>';
      try {
        await sendInquiry({
          name: d.name.trim(),
          email: d.email.trim(),
          subject: d.subject.trim(),
          type: d.type || '',
          message: d.message.trim(),
        });
        msg.innerHTML = `<div class="form-msg ok">Thank you! Your message has been sent — I'll reply soon.</div>`;
        form.reset();
        track('inquiry_submit');
      } catch {
        msg.innerHTML = `<div class="form-msg err">Sorry, your message wasn't sent. Please try again, or write to ${esc(contact.email)}.</div>`;
      }
      btn.disabled = false;
    });
  } catch (e) {
    console.error(e);
    app.innerHTML = errorBox();
  }
}
main();
