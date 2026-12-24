# Aishwarya Sah — Portfolio

A static, animated portfolio website written in **HTML, CSS and TypeScript**, using **Supabase** for the database, logins and photo storage.

- **Public site:** Home · Products · Services · Links · Gallery · About · Contact, plus Workshops (linked from Home and the footer)
- **Private dashboard:** `/admin/`. Sign-in is needed only to upload and manage content.

Why things are built this way is explained in [PROJECT-DECISIONS.md](PROJECT-DECISIONS.md).

---

## 1. Run it on your computer

You need **Node.js 20 or newer** (https://nodejs.org).

```bash
npm install
npm run dev
```

Open http://localhost:5173.

Without Supabase connected, the public site shows the built-in starter content from `src/lib/seed.ts`. That lets you preview everything right away. The dashboard needs Supabase (step 2).

Other commands:

| Command           | What it does                                              |
| ----------------- | --------------------------------------------------------- |
| `npm run dev`     | Local development server with live reload                 |
| `npm run build`   | Type-checks and builds the final static site into `dist/` |
| `npm run preview` | Serves the built `dist/` folder locally to check it       |

---

## 2. Connect Supabase (about 10 minutes, one time)

1. **Create a project** at https://supabase.com. The free plan is enough.
2. **Create the tables.** Open **SQL Editor → New query**, paste all of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**. This creates:
   - every table
   - the security rules
   - the public `media` photo bucket
   - the admin list, which already contains `sahaishwarya07@gmail.com`

   It's safe to run again.

3. **Create your login.** Go to **Authentication → Users → Add user → Create new user**. Use `sahaishwarya07@gmail.com` and a strong password, and tick "Auto confirm user".
   - To use a different email, run `insert into admin_users (email) values ('you@example.com');`.
4. **Turn off public sign-ups.** Go to **Authentication → Sign In / Providers** and switch off **Allow new users to sign up**. Only your account should exist.
5. **Connect the site.** Go to **Project Settings → API** and copy the **Project URL** and the **anon public** key. Then:
   ```bash
   cp .env.example .env
   ```
   Paste both values into `.env`:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
   The anon key is designed to be public. The security rules in `schema.sql` decide what it can do. **Never** put the `service_role` key in this project.
6. **Restart** `npm run dev`, open http://localhost:5173/admin/ and sign in.
7. On the Overview page, click **Import starter content**. Everything on the site then becomes editable from the dashboard.

---

## 3. Put it online with your own domain

The site builds to plain static files in `dist/`, so any static host works. Keep the code on GitHub and deploy with one of these.

### Vercel (recommended)

1. Push this folder to a GitHub repository.
2. On https://vercel.com, choose **Add New → Project** and import the repo. Vercel detects Vite from `vercel.json`.
3. Under **Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then click **Deploy**.
4. Under **Settings → Domains**, add your domain and follow the DNS instructions Vercel shows.

### Render

1. Push to GitHub. On https://render.com, choose **New → Blueprint** and pick the repo. It reads `render.yaml`.
2. Add the two environment variables, then deploy.
3. Under **Settings → Custom Domains**, add your domain.

**After going live,** go to Supabase → **Authentication → URL Configuration** and set **Site URL** to your domain, for example `https://yourdomain.com`.

> Content changes made in the dashboard appear immediately. You **do not** need to redeploy, because pages read from Supabase in the browser. Redeploy only when you change code or design.

---

## 4. Turn on contact form emails (one time)

The contact form emails you through [Web3Forms](https://web3forms.com) (free plan: 250 messages a month).

1. On https://web3forms.com, click **Create your Form**, enter the email address that should receive messages, and verify it.
2. Copy the access key.
3. Paste it between the quotes of `WEB3FORMS_KEY` in `src/lib/config.ts` and save.
4. Send yourself a test message from the Contact page.

The key is public by design: it can only send messages to your inbox. Messages go to the address the key was created with, not the one in the Contact settings.

---

## 5. Using the dashboard

Go to `https://yourdomain.com/admin/`. The address isn't linked anywhere on the public site.

| Section                                               | What you can do                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Overview**                                          | Live counts of products, content, gallery entries, upcoming workshops and new messages; recent changes; visits in the last 30 days                                                                                                                                                                                                                         |
| **Home Page / Services / About / Contact / Settings** | Edit the text, highlights, photos, timeline, skills, contact details and social links                                                                                                                                                                                                                                                                      |
| **My World / Products / Workshops / Links**           | Create, edit and reorder items, mark them featured, save drafts, publish, unpublish, archive, delete and preview                                                                                                                                                                                                                                           |
| **Gallery**                                           | Create entries and upload many photos at once (drag and drop). Drag to reorder, star a photo to make it the cover, and add captions and alt text. Add event, role, date, location and people (only shown with permission confirmed). Feature an entry, preview, publish, archive or delete. You can also manage categories (add, rename, reorder, delete). |
| **Inquiries**                                         | Read contact-form messages, reply by email, archive or delete                                                                                                                                                                                                                                                                                              |
| **Analytics**                                         | Page views, unique visitors, gallery views, entry views, filter use, image-viewer opens, featured clicks, outbound and event link clicks, and referrers                                                                                                                                                                                                    |

Notes:

- **Moments Worth Remembering:** on the home page, this section shows gallery entries you mark **Featured**. It updates as soon as you save.
- **Photo uploads:** photos are resized in your browser (longest side at most 2400 px) and converted to WebP before uploading, so pages stay fast.
- **Alt text:** every photo needs alt text before an entry can be published. Alt text describes the photo for people using screen readers.

---

## 6. Project structure

```
index.html, 404.html, about/, contact/, gallery/, gallery/entry/,
links/, products/, products/item/, services/, workshops/   ← one HTML file per public page
admin/index.html                     ← private dashboard

src/
  partials/header.html, footer.html  ← shared header and footer, injected at build time
  styles/main.css                    ← design system (colours, type, components, motion)
  styles/admin.css                   ← dashboard styles
  pages/*.ts                         ← one script per public page
  lib/
    config.ts, supabase.ts           ← Supabase connection
    data.ts                          ← reads content (Supabase, or the starter content)
    seed.ts                          ← starter content and facts
    types.ts                         ← shared data types
    ui.ts, blocks.ts, icons.ts       ← shared helpers, page sections, icons, lightbox
    hero3d.ts                        ← 3D sparkles in the home hero (three.js)
    track.ts, video.ts               ← anonymous analytics, YouTube helpers
  admin/
    main.ts                          ← sign-in, layout and routing
    content-config.ts                ← fields for each editable content type
    api.ts                           ← database and image-upload helpers
    fields.ts                        ← form builder used by the editors
    feedback.ts, guard.ts            ← toasts and confirmations; unsaved-changes warning
    views/                           ← one file per dashboard section
public/images/                       ← your photos (optimised WebP)
supabase/schema.sql                  ← tables, security rules, storage bucket
vercel.json, render.yaml             ← hosting configuration
```

### Page addresses

| Page                      | URL                                         |
| ------------------------- | ------------------------------------------- |
| Home                      | `/`                                         |
| My World (social section) | `/#my-world`                                |
| Services                  | `/services/`                                |
| Products                  | `/products/`                                |
| Product details           | `/products/item/?slug=little-wishbook`      |
| Workshops                 | `/workshops/`                               |
| Gallery                   | `/gallery/`                                 |
| Gallery entry             | `/gallery/entry/?slug=showcasing-carequill` |
| Links                     | `/links/`                                   |
| About                     | `/about/`                                   |
| Contact                   | `/contact/`                                 |
| Admin (login + dashboard) | `/admin/`                                   |
