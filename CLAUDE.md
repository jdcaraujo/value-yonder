@AGENTS.md

# Value Yonder

Daniel's personal site: essays, thoughts, photo galleries and a reading log. Live at https://valueyonder.com.

- **Stack:** Next.js 16 (App Router, TypeScript, static export) + Tailwind CSS v4 + Framer Motion
- **Hosting:** GitHub Pages with the custom domain valueyonder.com. Every push to `main` deploys
  (`.github/workflows/pages.yml`, served from the domain root, no base path). DNS is at Namecheap: apex
  `A`/`AAAA` records to GitHub's Pages IPs, `www` CNAME to `jdcaraujo.github.io`. The custom domain is
  set in the repo's Pages settings (no `CNAME` file needed with Actions builds). The repo
  (`jdcaraujo/value-yonder`) is public for this.
- **NAS deploy (fallback):** static files on the Synology NAS (`/Solar6TB/ValueYonder`), uploaded by
  `deploy_next.py`. Only useful if DNS points back at the home network. Canonical URLs and structured
  data always point at valueyonder.com.
- **Content lives in this repo:** markdown with Hugo-style TOML frontmatter in `content/`
  (`essays/<section>/`, `thoughts/`, `seeing/`), plus `data/books.json`, `data/projects/`, `data/thinking.json`.
  The old Hugo site is retired; its full history is a git bundle in `~/Backups/2026-10-reorg/value-yonder-repos/`.
- Five old Hugo essays that were never carried over live in the Obsidian vault under
  `Value Yonder/Drafts/` (two were never published). Ask Daniel before moving any into `content/`.

## Commands

```bash
npm run dev                                   # dev server
npm run build                                 # static export to out/
.venv/bin/python deploy_next.py               # build + upload to the NAS
.venv/bin/python deploy_next.py --no-build    # upload the existing out/
```

**Reading log** (`data/books.json`): StoryGraph has no API and every list needs a login, so it is synced from
its CSV export (StoryGraph → Manage Account → Export StoryGraph Library):

```bash
node scripts/import-storygraph.mjs <export.csv> [--dry-run]   # merge read books (keeps covers/reviews)
node scripts/fill-covers.mjs [--dry-run]                      # covers: Open Library, Goodreads, Google Books
```

`deploy_next.py` reads `NAS_HOST`, `NAS_PORT`, `NAS_USER`, `NAS_PASS`, `NAS_DEST` from `.env.local`
(gitignored, never commit it). It clears the destination folder and re-uploads `out/` through the Synology
FileStation API. If `.venv` is missing: `python3 -m venv .venv && .venv/bin/pip install requests python-dotenv`.

## Routes

| Route | Page |
|-------|------|
| `/` | Homepage (hero + recent essays) |
| `/thinking` | Thinking as a magazine: latest essay as the cover, then one spread per section, with section filters (`/essays`, `/essays/[section]`, `/thoughts` render the same index) |
| `/essays` | Essays (On Learning, On Progress, On Prosperity) |
| `/essays/[section]` | One section |
| `/essays/[section]/[slug]` | Essay |
| `/thoughts`, `/thoughts/[slug]` | Thoughts |
| `/seeing`, `/seeing/[gallery]` | Photo galleries |
| `/reading` | Chosen books as large covers + searchable list of every book (`data/books.json`) |
| `/lab` | AI experiments (list in `lib/site.ts` `LAB`), with Ask my essays and Drum Coach usable in their tiles |
| `/about` | About + career timeline |

The build also writes redirect stubs for legacy essay URLs.

## Key files

| File | Purpose |
|------|---------|
| `lib/content.ts` | All content reading (essays, thoughts, galleries, books) — extend it rather than duplicating logic |
| `app/layout.tsx` | Root layout: nav, footer (live clock), theme pre-paint script |
| `lib/contact.ts` | Contact email (`EMAIL`, `MAILTO`): home, About, essay ends and footer use it |
| `components/photo.tsx` | Gallery photos at phone/grid sizes. After adding photos run `node scripts/make-photo-sizes.mjs` (makes `small/` and `mini/` from `thumb/`) |
| `lib/site.ts` | Beliefs, reading stats, Lab list, teaser/heading helpers for the bento pages |
| `components/t.tsx` | `<T en pt/>` UI copy; renders English only (the site is all English). `pt` is optional and unused |
| `components/thinking-grid.tsx` | `/thinking` layout: cover, then per section a feature, stories with excerpts, pull quotes and a contents list. Each section has its own arrangement |
| `data/thinking-spreads.json` | Picks each section's feature essay and pull quotes (quotes must be in `data/quotes.json`, verbatim). New essays appear on their own: the newest is the cover. After changing a feature run `node scripts/save-covers.mjs` for its book cover |
| `components/ask-essays.tsx` | Ask my essays: search in the visitor's browser, no AI service. `lib/ask-search.ts` ranks passages, `lib/ask-index.ts` indexes all essays and thoughts at build time (`/lab/essays.json`), word vectors in `public/ask/` come from `scripts/make-ask-model.mjs`. Shows only verbatim text; keep questions out of analytics (`ph-no-capture`) |
| `components/analytics.tsx`, `lib/track.ts` | PostHog (org and project "Value Yonder", 345567), cookieless: no cookies or storage. Custom event `essays asked` (`results`, `found`, `example`); never send what a visitor typed |
| `components/drum-pads.tsx` | Drum Coach tile: a small cut of the `drum-coach` repo's rudiments and sounds (`lib/drum.ts`) |
| `components/space-background.tsx` | Canvas starfield + shooting stars, behind every page in dark mode (`site-stars.tsx`) |
| `components/lens-caption.tsx` | Smoked-glass photo captions (Home, Seeing). Chromium bends the photo at the edges with an SVG filter; Safari/Firefox get a plain blur. Use it for any text over a photo |
| `components/gallery-viewer.tsx` | Gallery layout and the full-screen viewer: swipe (touch), arrows and keys slide between photos; pinch zooms, and one finger then pans |
| `components/nav.tsx` | Glass pill nav (desktop), glass bottom bar (phone; no Home, the logo goes there), theme toggle |
| `components/page-fade.tsx` | Fades each new page in after a link click (in the root layout; off under reduced motion) |
| `components/theme-toggle.tsx` | Light/dark mode, follows the system by default |
| `components/library.tsx` | `/reading`: chosen covers, searchable list, book panel |
| `data/featured-books.json` | The chosen books, in order (exact `books.json` titles). After editing run `node scripts/save-covers.mjs`, then look at the new files in `public/covers/` (replace a bad cover by hand; existing files are kept) |
| `data/essay-books.json` | Essay slug → source book title (must match `books.json` exactly, or the build fails). Drives the "Source" tile on essays, and the essay links on /reading. Only add books an essay names as its source |
| `app/og/[section]/[file]/route.tsx` | Per-essay/thought share image (`/og/<section>/<slug>.png`); fonts in `assets/fonts/` |
| `app/not-found.tsx` | 404 page (exported as `404.html`) |
| `deploy_next.py` | Deploy to the NAS |

## Design

- **Bento Lab** (2026 redesign): pages are grids of tiles (`.bento`, `.tile`, `.span-2/.span-3/.tall-2/.span-all` in `app/globals.css`, inside `@layer components` so Tailwind utilities win). Don't name a class like a Tailwind utility (`row-2` clashed)
- Light `#ecebe6` / dark `#0f0f10` backgrounds, white/near-black cards, cyan only on primary actions; Bricolage Grotesque titles, Inter body
- Glass on the nav, photo captions and toggles; quiet CSS motion (stagger rise, Ken Burns, crossfade, live dot), all off under `prefers-reduced-motion`
- The site is all English: no language switcher, and new UI copy needs no PT version (overrides the global EN + PT rule); location copy says only "Portugal"

## Conventions

- Read a feature's key file before touching it
- Link hrefs have no basePath prefix (`/essays`) — Next adds it. Anything else pointing into `public/`
  (img src, icons, gallery images) must use `withBase()` from `lib/base-path.ts`, or it breaks under a sub-path build
  (`NEXT_PUBLIC_BASE_PATH`, e.g. to serve from `jdcaraujo.github.io/value-yonder/` again)
- Run `npm run dev` and check the change before deploying
- Frontmatter format:

  ```toml
  +++
  title = "Essay Title"
  date = '2024-01-01T00:00:00Z'
  draft = false
  description = "Optional description"
  +++
  ```

## UI kit (`public/kit/`)

Daniel's personal UI kit for small projects and artifacts: [Basecoat](https://basecoat.dev) components
(the shadcn/ui look in plain HTML) themed with the Value Yonder palette. Served at
https://valueyonder.com/kit/ (demo page with every component, light/dark).

| File | What |
|------|------|
| `basecoat.css` | Vendored Basecoat 1.1.0 CSS (claude.ai artifacts can only load stylesheets from Google Fonts) |
| `tokens.css` | The design tokens (shadcn/ui variable names), light + dark, plus base element styles. Source of truth |
| `theme.js` | Keeps Basecoat's `.dark` class in sync with `<html data-theme>` / the system (also when a host changes it later); `vyTheme.set("light"\|"dark"\|"system")` |
| `tailwind.css` | `@theme inline` mapping for Tailwind v4 / shadcn/ui projects |
| `index.html` | Demo page; update it when tokens or patterns change |

How to use it:
- **claude.ai artifacts:** publish `basecoat.css`, `tokens.css` and `theme.js` as supporting files under `kit/`
  (the Artifact tool's `files`) and reference them relatively; artifacts block other hosts' stylesheets.
  Fonts from Google Fonts: `family=Cal+Sans&family=Inter:wght@400;500;600`. Example: Daniel's task list artifact.
- **Orca chat visuals:** link Basecoat from jsdelivr (allowed there) and inline `tokens.css` + `theme.js`.
- **Other static HTML:** link Basecoat, then `https://valueyonder.com/kit/tokens.css` and `/kit/theme.js`.
- **Next.js / React:** shadcn/ui components; copy `tokens.css` + `tailwind.css` into the project and import
  them after `tailwindcss` in `globals.css`.
- Components use Basecoat's markup (`class="btn"`, `data-variant="outline"`, `class="card"` with
  `header/section/footer`, `class="input"`, `class="badge"`...). Keep page CSS to layout; colours always
  come from tokens. Titles (h1-h3) are Cal Sans (one weight; don't set font-weight on them), everything else Inter.
- Basecoat is pinned to 1.1.0 (vendored here; jsdelivr links use the same version). Bump deliberately and
  check the demo page.
- In claude.ai artifacts the host forces `[hidden]` to `display:none !important`, so never use the `hidden`
  attribute for anything a media query must show again (e.g. mobile tabs); toggle a class instead.
- The main site (`app/globals.css`) still has its own tokens; it isn't on the kit yet.

### Design rules (follow on every kit page)

1. **Hierarchy:** one headline and one primary (filled) button per view; everything else outline, ghost or plain.
2. **Whitespace:** space is part of the design. Generous gaps between sections (`--kit-space-3`/`-4`+); never
   push cards edge to edge.
3. **8-point grid:** every margin, padding and gap is a `--kit-space-*` token (8, 16, 24, 32, 48, 64; 4 only
   for tight inner gaps). No 6, 10, 13, 14px.
4. **Type scale:** only the five `--kit-text-*` sizes (12.8 / 16 / 20 / 25 / 31.25px, ratio 1.25). The kit
   already puts buttons, inputs and badges on it.
5. **One accent colour:** neutrals everywhere; cyan (`--primary`) only on actions (primary buttons, links,
   focus). Counts, tags, selected filters and status tints stay neutral.
6. **Contrast:** text passes WCAG AA (4.5:1). The tokens do; don't fade text with opacity or lighter greys.
7. **Optical alignment:** align by eye (icons, play triangles, numbers in pills), not just by box maths.
8. **Empty states:** say what goes here plus one action to start; it's the real welcome screen.
9. **Loading:** skeletons shaped like the real content (`.skeleton`), never a spinner or bare "Loading…".
10. **Motion:** one micro-interaction (the kit's 150ms button press); nothing bounces, slides or fades for show.
    Always off under `prefers-reduced-motion`.
11. **Affordance:** anything clickable looks clickable (Basecoat buttons: filled/outlined, rounded, pressed state).
12. **Restraint:** no gradients, glows or big shadows; when in doubt remove one effect per component.
