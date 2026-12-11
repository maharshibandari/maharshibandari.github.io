# Srimaharshi Bandari - portfolio site

A static site. No framework, no build dependencies, no runtime API calls, no keys in the browser.
Everything ships as plain HTML, one CSS file, one JS file and local fonts, so it works on GitHub
Pages exactly as it works from a folder on disk.

---

## 1. Run it locally

```bash
cd site
node build.js          # regenerates index.html, work/*, recruiter/, 404.html, sitemap.xml
python3 -m http.server 8000
# open http://localhost:8000
```

`node build.js` is the only build step. It reads `content/*.json` and writes the HTML.
There is nothing to install.

## 2. Deploy to GitHub Pages

The site is already built, so a plain upload works. Do not touch the existing `maharshibandari`
profile repo or any existing repo settings.

1. Create a new **public** repo, for example `portfolio`.
2. Upload the *contents* of this folder (not the folder itself) to the repo root:
   `index.html`, `404.html`, `recruiter/`, `work/`, `assets/`, `content/`, `build.js`,
   `README.md`, `robots.txt`, `sitemap.xml`, `.nojekyll`.
   `.nojekyll` matters: without it GitHub runs Jekyll and can drop folders that start with `_`.
3. Settings -> Pages -> Source: *Deploy from a branch* -> branch `main`, folder `/ (root)`.
4. The site appears at `https://maharshibandari.github.io/portfolio/`.

**Important if you use a project URL.** Every internal link is root-relative (`/work/...`,
`/assets/...`), which is correct for a user site (`maharshibandari.github.io`) and for a custom
domain, but breaks under `/portfolio/`. Pick one:

- **Custom domain** (recommended): add a file named `CNAME` containing the domain, then point a
  DNS `CNAME` record at `maharshibandari.github.io`. Root-relative links then work as-is.
- **No domain, project repo**: set `meta.basePath` to `"/portfolio"` in `content/core.json` and
  rerun `node build.js`. That prefixes every link and asset path. Leave it as `""` for a user site
  or custom domain.

Tell me which one you want and I will flip it.

## 3. Editing content

All copy lives in two files. No HTML editing needed.

| File | Holds |
| --- | --- |
| `content/core.json` | name, headline, hero, summary/story, journey timeline, expertise levels, education, certifications, opportunities, highlights, contact links, portrait slots |
| `content/work.json` | projects (with per-project case-study content), ideas, mindset, philosophy, interests, infrastructure, AI Lab |

After any edit: `node build.js`, then commit the regenerated HTML.

### Rules the content follows

- **Every number traces to a repository README or a run artifact.** The three completed projects
  carry measured metrics; nothing else does.
- **Status labels are literal.** `Completed` / `Working Prototype` / `In Development` /
  `Concept` / `Research`. A concept is never shown as shipped. Projects without measurements say
  "No measurements yet" instead of borrowing numbers.
- **Claims are yours to confirm.** Anything you have not personally verified should be deleted
  from `content/*.json`, not softened.

### Adding a project

Add an object to `projects` in `content/work.json`. Required: `slug`, `title`, `status`,
`initiative`, `summary`, `problem`, `solution`, `approach`, `challenges`, `learned`, `stack`.
Optional: `metrics` (array of `{value, label, note}`), `repo`, `demo`, `arch` (array of
`{label, text}`), `next`. Rerun the build and its page, card, sitemap entry and search entry are
generated for you.

### Portrait slots

Two independent slots, both swappable:

- `profile.portrait` - hero image, currently the supplied photo, background masked out so it sits
  on the dark theme. File: `assets/portrait.png`.
- `profile.portraitAbout` - the About section image, currently a labelled placeholder.

To swap either: drop the new file in `assets/`, then set the slot's `src` and `state`
(`ready` or `placeholder`) in `content/core.json`.

## 4. Design system

- Fonts: Space Grotesk (display), Inter (body), JetBrains Mono (labels, numbers). All local
  `woff2` in `assets/fonts/` - no Google Fonts request, no layout shift, works offline.
- Colour: one dark theme (default) and one light theme, both defined as CSS variables at the top
  of `assets/styles.css`. Theme choice persists in `localStorage`; `?theme=light` forces it.
- Layout: 1440 max content width, breakpoints at 1100 / 820 / 560 px.
- Motion: reveal-on-scroll and counters are disabled under `prefers-reduced-motion`.
- Print: `/recruiter/` is styled to print as a clean two-page resume (Print -> Save as PDF).

## 5. What is deliberately deferred

| Item | Why | What it needs |
| --- | --- | --- |
| AI Lab interactive demos | Real demos mean either a hosted inference endpoint or a browser-side model. A hosted endpoint means a key, and a key in browser code is public. | A small server or a static model file (~40-80 MB) plus a decision on hosting cost. |
| Model-backed assistant | Same constraint as above. The command palette currently does local search over the site's own content, which is honest and free. | An API endpoint you are willing to pay for, plus a documented model version on the page. |
| Content management | A CMS adds a service dependency to a site that currently has none. Editing JSON plus one build command covers the real need at this size. | A decision: stay on JSON, or move to a Git-based editor later. |
| Resume PDF | Needs a final file you approve. `/recruiter/` prints to PDF in the meantime. | The PDF, or approval of the printed version. |
| Analytics | Adds a third-party script and a cookie question. | A decision on whether you want it at all. |

## 6. Accessibility and performance notes

- Semantic landmarks, skip link, visible focus rings, `aria-` state on the menu, palette and tabs.
- Contrast checked in both themes; body text is not below 4.5:1.
- No render-blocking third-party requests. Total payload is about 2.1 MB, most of it the portrait.
- `sitemap.xml` and `robots.txt` are generated from the content files.

## 7. Files

```
build.js                 generator (only build step)
content/core.json        profile, hero, story, journey, expertise, education, contact
content/work.json        projects, ideas, mindset, philosophy, interests, infrastructure, lab
assets/styles.css        the whole design system
assets/app.js            theme, nav, reveal, counters, tabs, filters, palette, canvas
assets/fonts/*.woff2     local fonts
assets/portrait.png      hero portrait, background masked
assets/search-index.json generated search data for the command palette
index.html               home (generated)
work/<slug>/index.html   7 project pages (generated)
recruiter/index.html     printable one-page recruiter view (generated)
404.html                 not-found page (generated)
```
