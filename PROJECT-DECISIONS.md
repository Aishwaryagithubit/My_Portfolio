# Project decisions

You asked me to choose what is simplest to use and best for this project, and to write every decision down. This file records each choice and the reason for it.

## 1. Technology

| Decision   | Choice                                                                   | Why                                                                                                                                                                          |
| ---------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Languages  | **HTML, CSS, TypeScript** (compiled to JavaScript)                       | You asked for these. There's no React or Next.js, so the code stays readable and close to the web platform.                                                                  |
| Build tool | **Vite**                                                                 | It turns the TypeScript into plain JavaScript, optimises everything, and outputs a folder of static files (`dist/`). It's the simplest standard tool for this job.           |
| Styling    | **One hand-written CSS file** (`src/styles/main.css`) with CSS variables | It has no Tailwind or UI kit, so every colour and size is a variable you can change in one place.                                                                            |
| Database   | **Supabase** (Postgres)                                                  | You chose it. It also provides login (Auth) and photo storage (Storage), so one service covers everything the dashboard needs.                                               |
| Login      | **Supabase Auth**, email and password, only for the dashboard            | You said login should only be needed to upload. Visitors never log in.                                                                                                       |
| 3D         | **three.js** (one small hero scene)                                      | It adds real 3D floating glossy sparkles behind the portrait. It's loaded only on the home page, and only after the page appears.                                            |
| Animations | **CSS and a few lines of TypeScript**                                    | These cover scroll reveals, 3D tilt cards, the marquee, page fades, the lightbox and spinning stickers. All of it respects "reduce motion" accessibility settings.           |
| Fonts      | **Montserrat, DM Sans and Caveat**, bundled with the site                | They're bold editorial headings like the sample, plus a clean body font and a handwritten accent. Bundling means no Google Fonts requests, which is faster and more private. |

**Why not Next.js?** I started with Next.js because the spec asks for a database, admin and uploads. You then asked for a static HTML/CSS/JS/TypeScript site with Supabase. That works because Supabase does the server work (database, auth, storage and security rules), so the website itself can be static files. It's simpler to host and costs nothing on free plans.

## 2. Hosting

| Option     | Verdict                                                                                                                            |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Vercel** | **Recommended.** It's free, connects to GitHub, deploys on every push, adds your domain with HTTPS, and `vercel.json` is included. |
| **Render** | Works the same way. `render.yaml` is included.                                                                                     |
| **GitHub** | Holds the code. GitHub Pages isn't set up, to keep the project lean; Vercel and Render are simpler and both deploy from GitHub.    |

Because all content comes from Supabase, **editing in the dashboard never needs a redeploy**.

## 3. Design

- **Style:** I followed your sample video. It uses scrapbook and media-kit layouts, bold uppercase headlines with a sticker shadow, cut-out portrait stickers with white outlines, wavy and scalloped section edges, folder-icon cards, polaroids with tape, sparkle and snowflake stickers, pill buttons with offset shadows, and a rotated marquee ribbon.
- **Colours:** you asked for **dark red instead of blue**:
  - wine `#6e1423` for headlines and buttons
  - burgundy `#8a1c2f`
  - blush `#f0cdc8` and `#fbefe9` for section bands
  - cream `#fdf7f3` for the background
  - pink and gold for small accents

  To change them, edit the `:root` block at the top of `src/styles/main.css`.

- **Photos:** you said to use only photos in a **red or black outfit**, and to remove photos that don't match.
  - **Used:**
    - red-dress studio portrait (hero cut-out)
    - black suit portrait (About)
    - Carequill booth and group photo
    - speaking at the mic
    - two black polka-dot photos under the flags
    - three evening portraits in black with the lily
  - **Removed:**
    - the mustard-top temple photo, plus the blue-background version I made of it
    - the festive embroidered photos
    - the photo among the trees
  - All photos were converted to WebP and resized. The dark lily portraits were brightened slightly.
- **Little Wishbook:** your attached screenshot is the cover for its product page.

## 4. Content and accuracy

- **Sources:** the facts (education, roles, awards, skills, certifications) come from your academic portfolio at sahaishwarya.com.np. The Little Wishbook features come from little-wishbook.vercel.app. Social links come from your `links.txt`.
- **Nothing invented:**
  - Gallery dates and locations are blank. Add them in the dashboard.
  - Captions describe only what is visible in each photo.
  - No photo claims you were a speaker, organiser or host.
- **Carequill is a draft.** It appears in your photos at a booth, but I couldn't confirm your role, so it's saved as a draft product for you to review before publishing.
- **People:** they're only shown publicly when "permission confirmed" is ticked.
- **Workshops:** none are published yet. The page shows an "Invite me" empty state, and the dashboard has an example draft you can edit.
- **Analytics:** it starts at zero and counts only real visits. There's no fake data.

## 5. Security

- **Who can do what:** Row Level Security is on for every table.
  - Visitors can only read published content, send contact messages and record anonymous visit events.
  - Only emails listed in the `admin_users` table can create, edit, delete or upload.
- **What I tested:** I ran these rules on a real Postgres database, acting as a visitor, a signed-in non-admin and the admin. Visitors and non-admins were blocked from editing, deleting and reading messages.
- **The public key:** the anon key in the website is public by design. The `service_role` key is never used.
- **Untrusted text:** all text from the database is escaped before display, and links are limited to `http(s)`, `mailto` and site paths.
- **Contact form:** it has a hidden spam trap, and the database enforces size limits.
- **Privacy:** analytics uses no cookies and no third parties. Each visitor gets an anonymous random ID stored in their browser.

## 6. Spec items and how they're covered

| Spec                                                                                                                                    | Where                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Public pages plus a separate admin                                                                                                      | `index.html` … `contact/`, with the dashboard at `admin/`                            |
| Gallery: masonry, category filters, search, year filter, featured, click-to-expand, mobile                                              | `src/pages/gallery.ts`, `entry.ts`, and the lightbox in `ui.ts` (keyboard and swipe) |
| Entry page: cover, title, date and location, story, full collection, captions, related, role, people                                    | `src/pages/entry.ts`                                                                 |
| Home "Moments Worth Remembering" updates automatically from featured entries                                                            | `src/pages/home.ts`                                                                  |
| Admin: multi-upload, reorder, captions and alt text, categories, drafts, preview, publish, unpublish, archive, delete with confirmation | `src/admin/views/gallery-editor.ts`, `gallery-list.ts`                               |
| Dashboard overview with real counts                                                                                                     | `src/admin/views/overview.ts`                                                        |
| Gallery analytics (page and entry views, filters, lightbox, featured clicks, event links)                                               | `src/lib/track.ts` and `src/admin/views/analytics.ts`                                |
| Database entities (Gallery Entries, Media, Categories, People)                                                                          | `supabase/schema.sql`                                                                |
| No redeploy for content changes                                                                                                         | Content is read live from Supabase                                                   |

## 7. Known limits and next steps

- **Page addresses:** product and gallery entry pages use `?slug=` addresses, for example `/gallery/entry/?slug=…`, so they work on every static host without server rules.
- **Search previews:** pages are filled in by JavaScript. Google indexes them fine, but social-media link previews show the page's general title and image rather than each entry's own.
- **Contact emails:** the contact form sends messages to your inbox through Web3Forms, a free third-party service, so visitors' messages pass through it. It needs an access key (see the README). When Supabase is connected, messages are also saved in the dashboard.

## 8. Code quality

- **Strict TypeScript:** strict mode is on, along with checks that reject unused variables, unused parameters and switch fall-through.
- **Consistent formatting:** Prettier formats every file. Run `npm run format` after editing.
- **One job per file:** each public page has its own script, and each dashboard section has its own file in `src/admin/views/`.
- **No dead code:** unused exports, unused CSS and the GitHub Pages workflow were removed.
- **Settings in one place:** the content types and their fields live in `src/admin/content-config.ts`, and the colours live in the `:root` block of `main.css`.

## 9. December 2026 content update

- **Navigation:** Home, Products, Services, Links, Gallery, About, Contact. My World is now a social media section on the home page. Workshops is linked from the home page folders and the footer.
- **Products:** filtered by type, with a demo request button that fills in the contact form. HearMe and Promptly were removed. Project facts come from the live sites and the GitHub READMEs. Team projects and prototypes are labelled.
- **Recent updates:** taken from the LinkedIn profile PDF of December 2026. They do not update by themselves; edit `home.updates` in `src/lib/seed.ts`, or use the dashboard.
- **GPA:** removed everywhere.
- **Workshop photo:** other attendees' faces and names are blurred because the site is public. The exact session date is unknown, so the internship period is shown.
