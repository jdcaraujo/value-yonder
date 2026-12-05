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

`deploy_next.py` reads `NAS_HOST`, `NAS_PORT`, `NAS_USER`, `NAS_PASS`, `NAS_DEST` from `.env.local`
(gitignored, never commit it). It clears the destination folder and re-uploads `out/` through the Synology
FileStation API. If `.venv` is missing: `python3 -m venv .venv && .venv/bin/pip install requests python-dotenv`.

## Routes

| Route | Page |
|-------|------|
| `/` | Homepage (hero + recent essays) |
| `/essays` | Essays index (On Learning, On Progress, On Prosperity) |
| `/essays/[section]` | One section |
| `/essays/[section]/[slug]` | Essay |
| `/thoughts`, `/thoughts/[slug]` | Thoughts |
| `/seeing`, `/seeing/[gallery]` | Photo galleries |
| `/reading` | Reading log with a 3D bookshelf (`data/books.json`) |
| `/about` | About + career timeline |

The build also writes redirect stubs for legacy essay URLs.

## Key files

| File | Purpose |
|------|---------|
| `lib/content.ts` | All content reading (essays, thoughts, galleries, books) — extend it rather than duplicating logic |
| `app/layout.tsx` | Root layout: space background, nav, footer, theme |
| `components/space-background.tsx` | Canvas starfield + shooting stars |
| `components/nav.tsx` | Transparent → frosted glass on scroll |
| `components/theme-toggle.tsx` | Light/dark mode, follows the system by default |
| `components/bookshelf.tsx` | 3D bookshelf on `/reading` |
| `deploy_next.py` | Deploy to the NAS |

## Design

- Dark: background `#08090f` (deep space), accent `#06b6d4` (cyan-500); a light mode also exists
- Cards: `rounded-3xl`, border reveals on hover; font Inter; scroll fade-ins with Framer Motion `whileInView`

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
