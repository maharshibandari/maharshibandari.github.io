// Static site generator: no dependencies, plain Node.
// Usage: node build.js   -> writes the site to the repo root (GitHub Pages serves it directly).

const fs = require('fs');
const path = require('path');

const core = JSON.parse(fs.readFileSync(path.join(__dirname, 'content/core.json'), 'utf8'));
const work = JSON.parse(fs.readFileSync(path.join(__dirname, 'content/work.json'), 'utf8'));
const BASE = core.meta.baseUrl;
const P = (core.meta.basePath || '').replace(/\/$/, ''); // set meta.basePath to '/repo' for a GitHub project page

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const nav = [
  ['#home', 'Home'],
  ['#about', 'About'],
  ['#journey', 'Journey'],
  ['#expertise', 'Expertise'],
  ['#projects', 'Projects'],
  ['#products', 'Products'],
  ['#mindset', 'Mindset'],
  ['#lab', 'AI Lab'],
  ['#contact', 'Contact']
];

// ---------------------------------------------------------------- layout

function head({ title, description, canonical, extraCss = '', bodyClass = '' }) {
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(core.profile.name)}">
<meta name="theme-color" content="#05060a">
<meta name="site-base" content="${P}">
<link rel="canonical" href="${BASE}${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(core.profile.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${BASE}${canonical}">
<meta property="og:image" content="${BASE}/assets/og.svg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${BASE}/assets/og.svg">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%2305060a'/%3E%3Cpath d='M9 22V10h4.2l3.1 6.2 3.1-6.2H24v12h-3.4v-6.6L17.5 22h-1.6l-3.1-6.6V22z' fill='%2335e6ff'/%3E%3C/svg%3E">
<link rel="preload" href="${P}/assets/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${P}/assets/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${P}/assets/styles.css">
${extraCss}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"><span id="progressBar"></span></div>`;
}

function header(current = '') {
  const links = nav.map(([href, label]) =>
    `<a href="${P}/${href}" class="nav-link" data-nav="${href.replace('#', '')}">${label}</a>`).join('');
  return `
<header class="site-header" id="siteHeader">
  <div class="shell header-inner">
    <a class="brand" href="${P}/" aria-label="${esc(core.profile.name)} home">
      <span class="brand-mark" aria-hidden="true">${esc(core.profile.initials)}</span>
      <span class="brand-text">${esc(core.profile.name)}</span>
    </a>
    <nav class="nav" aria-label="Primary">${links}</nav>
    <div class="header-actions">
      <button class="icon-btn" id="themeToggle" type="button" aria-label="Switch to light theme" aria-pressed="false">
        <svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>
        <svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/></svg>
      </button>
      <button class="icon-btn cmd-btn" id="cmdOpen" type="button" aria-label="Open command palette">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
        <kbd>⌘K</kbd>
      </button>
      <a class="btn btn-ghost header-resume" href="${P}/recruiter/">Resume</a>
      <button class="icon-btn menu-btn" id="menuBtn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
    </div>
  </div>
  <div class="mobile-menu" id="mobileMenu" hidden>
    <nav aria-label="Mobile">
      ${nav.map(([href, label]) => `<a href="${P}/${href}">${label}</a>`).join('')}
      <a href="${P}/recruiter/">Recruiter view</a>
    </nav>
  </div>
</header>`;
}

function footer() {
  return `
<footer class="site-footer">
  <div class="shell footer-inner">
    <div class="footer-brand">
      <span class="brand-mark" aria-hidden="true">${esc(core.profile.initials)}</span>
      <div>
        <p class="footer-name">${esc(core.profile.name)}</p>
        <p class="footer-brandline">${esc(core.profile.brand)}. ${esc(core.profile.tagline)}</p>
      </div>
    </div>
    <nav class="footer-nav" aria-label="Footer">
      ${nav.map(([href, label]) => `<a href="${P}/${href}">${label}</a>`).join('')}
      <a href="${P}/recruiter/">Recruiter view</a>
    </nav>
    <div class="footer-links">
      <a href="${core.meta.links.github}" target="_blank" rel="noopener">GitHub</a>
      <a href="${core.meta.links.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
      <a href="${core.meta.links.wellfound}" target="_blank" rel="noopener">Wellfound</a>
      <a href="mailto:${core.meta.email}">Email</a>
    </div>
  </div>
  <div class="shell footer-bottom">
    <p>Always learning. Always exploring. Always building.</p>
    <p class="mono">© <span id="year">2026</span> ${esc(core.profile.name)}</p>
  </div>
</footer>
<div class="palette" id="palette" hidden>
  <div class="palette-panel" role="dialog" aria-modal="true" aria-label="Command palette">
    <input id="paletteInput" type="text" placeholder="Jump to a section, open a project, switch theme…" autocomplete="off" spellcheck="false">
    <ul id="paletteList" class="palette-list" role="listbox" aria-label="Results"></ul>
    <p class="palette-hint mono">↑ ↓ to move · ↵ to open · esc to close</p>
  </div>
</div>
<script src="/assets/app.js" defer></script>`;
}

function close() {
  return `</body>
</html>`;
}

// ---------------------------------------------------------------- pieces

function statusPill(status) {
  const key = status.toLowerCase().replace(/\s+/g, '-');
  return `<span class="status status-${key}"><i aria-hidden="true"></i>${esc(status)}</span>`;
}

function sectionHead({ eyebrow, title, lead }) {
  return `<div class="section-head">
    <p class="eyebrow"><span class="dot" aria-hidden="true"></span>${esc(eyebrow)}</p>
    <h2 class="section-title">${title}</h2>
    ${lead ? `<p class="section-lead">${lead}</p>` : ''}
  </div>`;
}

function highlights() {
  const items = core.highlights.slice();
  return `<section class="band highlights" aria-label="Highlights">
    <div class="shell">
      <ul class="stat-grid">
        ${items.map((h) => `<li class="stat reveal">
          <p class="stat-value" data-count="${esc(h.value)}">${esc(h.value)}</p>
          <p class="stat-label">${esc(h.label)}</p>
          ${h.detail ? `<p class="stat-detail">${esc(h.detail)}</p>` : ''}
        </li>`).join('')}
      </ul>
    </div>
  </section>`;
}

function hero() {
  const portrait = core.profile.portrait;
  const hasPhoto = portrait.status !== 'placeholder' && portrait.src;
  return `<section class="hero" id="home">
    <canvas class="hero-canvas" id="constellation" aria-hidden="true"></canvas>
    <div class="shell hero-inner">
      <div class="hero-copy">
        <p class="eyebrow reveal"><span class="dot" aria-hidden="true"></span>${esc(core.profile.brand)} · ${esc(core.profile.location)}</p>
        <h1 class="hero-name reveal">${esc(core.profile.name)}</h1>
        <p class="hero-ident reveal"><span id="rotator" class="rotator" aria-live="off">${esc(core.hero.identities[0])}</span></p>
        <p class="hero-headline reveal">${core.hero.lines.map((l) => `<span>${esc(l)}</span>`).join('')}</p>
        <p class="hero-support reveal">${esc(core.profile.identityLine)}</p>
        <div class="hero-actions reveal">
          ${core.hero.primary.map((b, i) => `<a class="btn ${i === 0 ? 'btn-primary' : 'btn-ghost'}" href="${P}/${b.href}">${esc(b.label)}</a>`).join('')}
          <a class="btn btn-quiet" href="${P}/recruiter/">Resume view</a>
        </div>
        <p class="availability reveal">
          <span class="avail-dot" aria-hidden="true"></span>
          <span><strong>${esc(core.profile.availability.label)}</strong> · ${esc(core.profile.availability.detail)}</span>
        </p>
      </div>
      <div class="hero-portrait reveal">
        <div class="portrait-frame${hasPhoto ? ' has-photo' : ''}">
          ${hasPhoto
            ? `<div class="portrait-glow" aria-hidden="true"></div><img src="${esc(portrait.src)}" alt="${esc(portrait.alt)}" width="1087" height="1429" loading="eager" fetchpriority="high">`
            : `<div class="portrait-placeholder">
                 <span class="monogram" aria-hidden="true">${esc(core.profile.initials)}</span>
                 <p class="mono">${esc(portrait.note)}</p>
                 <p class="portrait-hint">A portrait belongs here. It is deliberately empty rather than filled with something that is not me.</p>
               </div>`}
          <span class="portrait-corner tl" aria-hidden="true"></span>
          <span class="portrait-corner tr" aria-hidden="true"></span>
          <span class="portrait-corner bl" aria-hidden="true"></span>
          <span class="portrait-corner br" aria-hidden="true"></span>
        </div>
        <div class="portrait-meta mono"><span>${esc(core.profile.location)}</span><span>${esc(core.profile.brand)}</span></div>
      </div>
    </div>
    <a class="scroll-cue" href="#about" aria-label="Scroll to my story"><span></span></a>
  </section>`;
}

function story() {
  return `<section class="band" id="about">
    <div class="shell">
      ${sectionHead({ eyebrow: '01 / About', title: 'A builder first, and a student of the reason why', lead: 'The short version: I take things apart, work out why they hold together, and then build something that uses the answer.' })}
      <div class="story-grid">
        <div class="story-copy reveal">
          ${core.story.map((p, i) => `<p class="${i === 0 ? 'lead-p' : ''}">${esc(p)}</p>`).join('')}
        </div>
        <aside class="story-side reveal">
          ${core.profile.portraitAbout && core.profile.portraitAbout.src ? `<figure class="about-photo"><img src="${esc(core.profile.portraitAbout.src)}" alt="${esc(core.profile.portraitAbout.alt)}" loading="lazy"></figure>` : ''}
          <div class="side-card">
            <p class="side-label mono">Currently</p>
            <p>Independent, building applied AI systems and publishing the numbers with them.</p>
          </div>
          <div class="side-card">
            <p class="side-label mono">Looking for</p>
            <p>${esc(core.opportunities.areas.slice(0, 4).join(', '))}, and teams where ownership is expected.</p>
          </div>
          <div class="side-card">
            <p class="side-label mono">Based in</p>
            <p>${esc(core.profile.location)}. Open to remote and to relocation for the right team.</p>
          </div>
        </aside>
      </div>
      ${credentials()}
    </div>
  </section>`;
}

function credentials() {
  return `<div class="cred-row reveal" id="credentials">
        <p class="side-label mono">Education &amp; credentials</p>
        <ul class="cred-list">
          ${core.education.map((e) => `<li><span class="cred-title">${esc(e.title)}</span><span class="cred-org mono">${esc(e.org)} · ${esc(e.period)}</span></li>`).join('')}
          ${core.certifications.map((c) => `<li><span class="cred-title">${esc(c.title)}</span><span class="cred-org mono">${esc(c.detail)}</span></li>`).join('')}
        </ul>
      </div>`;
}

function journey() {
  return `<section class="band band-alt" id="journey">
    <div class="shell">
      ${sectionHead({ eyebrow: '02 / Journey', title: 'From circuits to systems', lead: 'Electrical engineering, then computer science, then two startups, then my own work. Each step explains the next one.' })}
      <ol class="timeline">
        ${core.journey.map((j, i) => `<li class="tl-item reveal" data-kind="${esc(j.kind)}">
          <div class="tl-marker" aria-hidden="true"><span>${String(i + 1).padStart(2, '0')}</span></div>
          <div class="tl-body">
            <div class="tl-top">
              <p class="tl-period mono">${esc(j.period)}</p>
              <span class="tl-kind">${esc(j.kind)}</span>
            </div>
            <h3 class="tl-title">${esc(j.title)}</h3>
            <p class="tl-org">${esc(j.org)}</p>
            <p class="tl-summary">${esc(j.summary)}</p>
            ${j.bullets && j.bullets.length ? `<details class="tl-more">
              <summary>What it involved</summary>
              <ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
            </details>` : ''}
            <ul class="tags">${(j.tags || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            ${j.href ? `<a class="link-arrow" href="${esc(j.href)}">Read the case study <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>` : ''}
          </div>
        </li>`).join('')}
      </ol>
    </div>
  </section>`;
}

// ---------------------------------------------------------------- expertise

function expertise() {
  const cats = core.expertise.categories;
  return `<section class="band" id="expertise">
    <div class="shell">
      ${sectionHead({ eyebrow: '03 / Expertise', title: 'A connected map, not a list of logos', lead: esc(core.expertise.note) })}
      <div class="expertise-grid">
        <div class="expertise-map reveal" role="tablist" aria-label="Skill categories">
          ${cats.map((c, i) => `<button class="node${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" aria-controls="panel-${i}" data-cat="${i}" type="button">
            <span class="node-ring" aria-hidden="true"></span>
            <span class="node-name">${esc(c.name)}</span>
            <span class="node-count mono">${c.items.length}</span>
          </button>`).join('')}
        </div>
        <div class="expertise-panels">
          ${cats.map((c, i) => `<div class="expertise-panel${i === 0 ? ' is-active' : ''}" id="panel-${i}" role="tabpanel">
            <h3>${esc(c.name)}</h3>
            <ul class="skill-list">
              ${c.items.map((s) => `<li class="skill level-${esc(s.level)}">
                <span class="skill-name">${esc(s.name)}</span>
                <span class="skill-level mono">${esc(s.level)}</span>
              </li>`).join('')}
            </ul>
          </div>`).join('')}
        </div>
      </div>
      <ul class="legend mono">
        <li><i class="lg level-hands-on"></i>hands-on: shipped with it</li>
        <li><i class="lg level-working"></i>working: built with it</li>
        <li><i class="lg level-exploring"></i>exploring: learning now</li>
      </ul>
    </div>
  </section>`;
}

// ---------------------------------------------------------------- projects

function projectCard(p) {
  return `<article class="project-card reveal" data-status="${esc(p.status)}" data-search="${esc((p.title + ' ' + p.tagline + ' ' + p.stack.join(' ') + ' ' + p.summary).toLowerCase())}">
    <div class="pc-top">
      <span class="pc-number mono">${esc(p.number)}</span>
      ${statusPill(p.status)}
    </div>
    <h3 class="pc-title"><a href="${P}/work/${esc(p.slug)}/">${esc(p.title)}</a></h3>
    <p class="pc-tagline">${esc(p.tagline)}</p>
    ${p.metrics && p.metrics.length ? `<ul class="pc-metrics">${p.metrics.map((m) => `<li><span class="pc-metric-value mono">${esc(m.value)}</span><span class="pc-metric-label">${esc(m.label)}</span></li>`).join('')}</ul>` : `<p class="pc-nostats">No measurements yet. This one is ${esc(p.status.toLowerCase())}.</p>`}
    <ul class="pc-stack">${p.stack.slice(0, 4).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
    <a class="link-arrow" href="${P}/work/${esc(p.slug)}/">Open case study <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>
  </article>`;
}

function projects() {
  const statuses = ['All', ...Array.from(new Set(work.projects.map((p) => p.status)))];
  return `<section class="band" id="projects">
    <div class="shell">
      ${sectionHead({ eyebrow: '04 / Engineering intelligence', title: 'From ideas to systems', lead: 'Seven initiatives. Three have working code and published measurements; the other four are at concept or research stage and are labelled as such.' })}
      <div class="project-controls">
        <div class="filter-chips" role="group" aria-label="Filter by status">
          ${statuses.map((s, i) => `<button class="chip${i === 0 ? ' is-active' : ''}" type="button" data-filter="${esc(s)}">${esc(s)}</button>`).join('')}
        </div>
        <label class="project-search">
          <span class="visually-hidden">Search projects</span>
          <input id="projectSearch" type="search" placeholder="Search projects…" autocomplete="off">
        </label>
      </div>
      <div class="project-grid" id="projectGrid">
        ${work.projects.map(projectCard).join('')}
      </div>
      <p class="empty-state" id="projectEmpty" hidden>Nothing matches that. <button type="button" id="projectReset" class="link-btn">Clear filters</button></p>
    </div>
  </section>`;
}

// ---------------------------------------------------------------- ideas

function ideas() {
  return `<section class="band band-alt" id="products">
    <div class="shell">
      ${sectionHead({ eyebrow: '05 / Products', title: 'Ideas worth building', lead: 'Six product concepts. Each one is a written concept, not a released application, and each is labelled that way.' })}
      <div class="idea-grid">
        ${work.ideas.map((d, i) => `<article class="idea-card reveal">
          <div class="idea-head"><span class="mono idea-index">${String(i + 1).padStart(2, '0')}</span><span class="concept-tag mono">Concept</span></div>
          <h3>${esc(d.name)}</h3>
          <p class="idea-line">${esc(d.line)}</p>
          <p class="idea-problem"><span class="mono">Problem</span> ${esc(d.problem)}</p>
          <p class="idea-concept">${esc(d.concept)}</p>
          <ul class="tags">${d.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
          <p class="idea-note mono">${esc(d.note)}</p>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

// ---------------------------------------------------------------- mindset

function mindset() {
  const flow = ['Curiosity', 'Exploration', 'Learning', 'Experimentation', 'Execution', 'Feedback', 'Improvement'];
  return `<section class="band" id="mindset">
    <div class="shell">
      ${sectionHead({ eyebrow: '06 / Mindset', title: 'Beyond the resume: how I think', lead: 'Ten things I actually operate on, in roughly the order they show up.' })}
      <div class="mind-flow reveal" aria-hidden="true">
        ${flow.map((f, i) => `<span class="flow-step"><i></i>${esc(f)}</span>${i < flow.length - 1 ? '<span class="flow-arrow"></span>' : ''}`).join('')}
      </div>
      <ul class="mind-grid">
        ${work.mindset.map((m, i) => `<li class="mind-card reveal">
          <span class="mono mind-index">${String(i + 1).padStart(2, '0')}</span>
          <h3>${esc(m.title)}</h3>
          <p>${esc(m.body)}</p>
        </li>`).join('')}
      </ul>
    </div>
  </section>`;
}

function philosophy() {
  return `<section class="band band-dark manifesto" id="philosophy">
    <div class="shell">
      <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Engineering philosophy</p>
      <ol class="manifesto-list">
        ${work.philosophy.map((p, i) => `<li class="reveal"><span class="mono">${String(i + 1).padStart(2, '0')}</span><p>${esc(p)}</p></li>`).join('')}
      </ol>
      <p class="manifesto-close">Think. Experiment. Build. Improve.</p>
    </div>
  </section>`;
}

function infra() {
  const inf = work.infra;
  return `<section class="band" id="infrastructure">
    <div class="shell">
      ${sectionHead({ eyebrow: '07 / Infrastructure', title: esc(inf.title), lead: esc(inf.summary) })}
      <div class="infra-diagram reveal">
        ${inf.layers.map((l, i) => `<div class="infra-layer" style="--i:${i}">
          <p class="mono">${esc(l.name)}</p>
          <p>${esc(l.detail)}</p>
        </div>`).join('')}
      </div>
      <p class="infra-note mono">${esc(inf.note)} · Status: ${esc(inf.status)}</p>
    </div>
  </section>`;
}

function lab() {
  return `<section class="band band-alt" id="lab">
    <div class="shell">
      ${sectionHead({ eyebrow: '08 / AI Lab', title: 'Explore how I build', lead: 'Interactive demonstrations are in development. Nothing here pretends to be finished: each item carries its real status.' })}
      <ul class="lab-list">
        ${work.lab.map((l) => `<li class="lab-item reveal">
          <div><h3>${esc(l.name)}</h3><p>${esc(l.detail)}</p></div>
          ${statusPill(l.status)}
        </li>`).join('')}
      </ul>
      <p class="lab-note">The first demonstration ships next: an LLM evaluation demo that runs real metric code in the browser on sample data, labelled as an interactive simulation rather than a model call.</p>
    </div>
  </section>`;
}

function interests() {
  return `<section class="band" id="interests">
    <div class="shell">
      ${sectionHead({ eyebrow: '09 / Beyond work', title: 'Curiosity has no boundaries', lead: 'The things I read about when nobody has asked me to.' })}
      <ul class="interest-grid">
        ${work.interests.map((x) => `<li class="interest-card reveal"><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p></li>`).join('')}
      </ul>
    </div>
  </section>`;
}

function contact() {
  const o = core.opportunities;
  return `<section class="band band-dark" id="contact">
    <div class="shell">
      <div class="contact-grid">
        <div class="contact-copy">
          <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Contact</p>
          <h2 class="contact-title">Let's build something worth measuring.</h2>
          <p class="contact-lead">${esc(o.intro)}</p>
          <ul class="opp-list">${o.areas.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
          <div class="contact-links">
            <a class="btn btn-primary" href="mailto:${core.meta.email}">Email me</a>
            <a class="btn btn-ghost" href="${core.meta.links.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
            <a class="btn btn-ghost" href="${core.meta.links.wellfound}" target="_blank" rel="noopener">Wellfound</a>
            <button class="btn btn-quiet" type="button" id="copyEmail" data-email="${core.meta.email}">Copy email</button>
          </div>
          <p class="contact-email mono"><a href="mailto:${core.meta.email}">${core.meta.email}</a></p>
        </div>
        <form class="contact-form" id="contactForm" novalidate>
          <div class="field"><label for="cf-name">Name</label><input id="cf-name" name="name" type="text" required autocomplete="name"></div>
          <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" required autocomplete="email"></div>
          <div class="field"><label for="cf-subject">Subject</label><input id="cf-subject" name="subject" type="text" required></div>
          <div class="field"><label for="cf-message">Message</label><textarea id="cf-message" name="message" rows="4" required></textarea></div>
          <button class="btn btn-primary form-submit" type="submit">Send message</button>
          <p class="form-note" id="formNote" role="status">This page is static, so the form opens your email client with the message ready to send. No message data is stored or sent anywhere by this site.</p>
        </form>
      </div>
    </div>
  </section>`;
}

// ---------------------------------------------------------------- pages

function searchIndex() {
  const items = [];
  nav.forEach(([href, label]) => items.push({ title: label, group: 'Section', href: P + '/' + href }));
  items.push({ title: 'Recruiter view', group: 'Page', href: P + '/recruiter/' });
  work.projects.forEach((p) => items.push({ title: p.title, group: 'Project', href: P + '/work/' + p.slug + '/' }));
  work.ideas.forEach((i) => items.push({ title: i.name, group: 'Product concept', href: P + '/#products' }));
  return items;
}

function indexPage() {
  const title = `${core.profile.name} · ${core.profile.brand}`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Person',
    name: core.profile.name, alternateName: core.profile.shortName,
    jobTitle: 'AI Engineer', email: 'mailto:' + core.meta.email,
    url: BASE + '/', address: { '@type': 'PostalAddress', addressLocality: 'Hyderabad', addressRegion: 'Telangana', addressCountry: 'IN' },
    sameAs: [core.meta.links.github, core.meta.links.linkedin, core.meta.links.wellfound],
    knowsAbout: ['Artificial intelligence', 'Retrieval-augmented generation', 'LLM evaluation', 'Python', 'FastAPI', 'Machine learning']
  };
  return head({ title, description: core.meta.description, canonical: '/', extraCss: `<script type="application/ld+json">${JSON.stringify(ld)}</script>` }) + header() + `
<main id="main">
${hero()}
${highlights()}
${story()}
${journey()}
${expertise()}
${projects()}
${ideas()}
${mindset()}
${philosophy()}
${infra()}
${lab()}
${interests()}
${contact()}
</main>` + footer() + close();
}

function block(title, body) {
  if (!body || (Array.isArray(body) && !body.length)) return '';
  const inner = Array.isArray(body) ? `<ul>${body.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : `<p>${esc(body)}</p>`;
  return `<section class="cs-block"><h2>${esc(title)}</h2>${inner}</section>`;
}

function projectPage(p, prev, next) {
  const title = `${p.title} · ${core.profile.shortName}`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title,
    description: p.summary, url: `${BASE}/work/${p.slug}/`,
    creator: { '@type': 'Person', name: core.profile.name }, codeRepository: p.repo || undefined
  };
  return head({ title, description: p.summary, canonical: `/work/${p.slug}/`, extraCss: `<script type="application/ld+json">${JSON.stringify(ld)}</script>` }) + header() + `
<main id="main" class="cs">
  <div class="shell">
    <a class="back" href="${P}/#projects"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4"/></svg>All projects</a>
    <header class="cs-head">
      <p class="eyebrow"><span class="dot" aria-hidden="true"></span>Initiative ${esc(p.number)}</p>
      <div class="cs-title-row">
        <h1>${esc(p.title)}</h1>
        ${statusPill(p.status)}
      </div>
      <p class="cs-tagline">${esc(p.tagline)}</p>
      <p class="status-note">${esc(p.statusNote)}</p>
      ${p.metrics && p.metrics.length ? `<ul class="cs-metrics">${p.metrics.map((m) => `<li><span class="mono">${esc(m.value)}</span><p>${esc(m.label)}</p><small>${esc(m.note || '')}</small></li>`).join('')}</ul>` : ''}
      <div class="cs-actions">
        ${p.repo ? `<a class="btn btn-primary" href="${esc(p.repo)}" target="_blank" rel="noopener">Repository</a>` : ''}
        ${p.demo ? `<a class="btn btn-ghost" href="${esc(p.demo)}" target="_blank" rel="noopener">Live demo</a>` : ''}
      </div>
    </header>
    <div class="cs-body">
      ${block('Problem', p.problem)}
      ${block('Solution', p.solution)}
      <section class="cs-block"><h2>Architecture</h2><ol class="arch-list">${p.architecture.map((a) => `<li><span class="mono">${esc(a.step)}</span><p>${esc(a.detail)}</p></li>`).join('')}</ol></section>
      <section class="cs-block"><h2>Technology</h2><ul class="tags large">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></section>
      ${block('Engineering approach', p.approach)}
      ${block('Technical challenges', p.challenges)}
      ${block('What I learned', p.learnings)}
      ${block('Where it applies', p.applications)}
      ${block('Future improvements', p.future)}
    </div>
    <nav class="cs-nav">
      ${prev ? `<a href="${P}/work/${prev.slug}/"><span class="mono">Previous</span>${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="next" href="${P}/work/${next.slug}/"><span class="mono">Next</span>${esc(next.title)}</a>` : '<span></span>'}
    </nav>
  </div>
</main>` + footer() + close();
}

function recruiterPage() {
  const real = work.projects.filter((p) => p.status === 'Completed');
  const title = `Recruiter view · ${core.profile.name}`;
  return head({ title, description: 'One-page professional summary for recruiters and hiring managers: background, skills, projects with measurements, education and contact.', canonical: '/recruiter/', bodyClass: 'recruiter' }) + header() + `
<main id="main" class="recruiter-main">
  <div class="shell">
    <header class="r-head">
      <h1>${esc(core.profile.name)}</h1>
      <p class="r-role">AI Engineer · Forward Deployed Engineering · Former Startup CTO</p>
      <p class="r-meta mono">${esc(core.profile.location)} · <a href="mailto:${core.meta.email}">${core.meta.email}</a> · <a href="${core.meta.links.github}">GitHub</a> · <a href="${core.meta.links.linkedin}">LinkedIn</a></p>
      <button class="btn btn-ghost r-print" type="button" onclick="window.print()">Print or save as PDF</button>
    </header>
    <section class="r-block"><h2>Summary</h2><p>${esc(core.story[0])} ${esc(core.story[4])}</p></section>
    <section class="r-block"><h2>Experience</h2><ul class="r-list">${core.journey.filter((j) => j.kind !== 'Education').map((j) => `<li><p class="r-when mono">${esc(j.period)}</p><div><p class="r-what"><strong>${esc(j.title)}</strong>, ${esc(j.org)}</p><p>${esc(j.summary)}</p></div></li>`).join('')}</ul></section>
    <section class="r-block"><h2>Selected work, with numbers</h2><ul class="r-list">${real.map((p) => `<li><p class="r-when mono">${esc(p.number)}</p><div><p class="r-what"><strong>${esc(p.title)}</strong></p><p>${esc(p.tagline)} ${p.metrics.map((m) => `${m.value} ${m.label}`).join(' · ')}.</p><p class="mono r-link"><a href="${esc(p.repo)}">${esc(p.repo.replace('https://github.com/', 'github.com/'))}</a></p></div></li>`).join('')}</ul></section>
    <section class="r-block"><h2>Core skills</h2><p>${core.expertise.categories.map((c) => `${c.name}: ${c.items.filter((i) => i.level !== 'exploring').map((i) => i.name).join(', ')}`).join('. ')}.</p></section>
    <section class="r-block"><h2>Education</h2><ul class="r-list">${core.education.map((e) => `<li><p class="r-when mono">${esc(e.period)}</p><div><p class="r-what"><strong>${esc(e.title)}</strong></p><p>${esc(e.org)}</p></div></li>`).join('')}</ul></section>
    <section class="r-block"><h2>Credentials</h2><ul class="r-list">${core.certifications.map((c) => `<li><p class="r-when mono">${esc(c.detail)}</p><div><p class="r-what"><strong>${esc(c.title)}</strong></p></div></li>`).join('')}</ul></section>
    <section class="r-block"><h2>Open to</h2><p>${esc(core.opportunities.areas.join(', '))}.</p></section>
    <p class="r-foot mono">Last updated <span id="year">2026</span> · Full portfolio at ${esc(BASE.replace('https://', ''))}</p>
  </div>
</main>` + footer() + close();
}

function notFound() {
  return head({ title: 'Page not found · ' + core.profile.name, description: 'That page does not exist.', canonical: '/404.html' }) + header() + `
<main id="main" class="notfound"><div class="shell"><p class="mono">404</p><h1>That page is not here.</h1><p>It may have moved. The work is all on the home page.</p><a class="btn btn-primary" href="${P}/">Back to the portfolio</a></div></main>` + footer() + close();
}

// ---------------------------------------------------------------- write

function write(rel, contents) {
  const full = path.join(__dirname, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, contents);
  console.log('  ' + rel + '  ' + (contents.length / 1024).toFixed(1) + ' KB');
}

console.log('Building');
write('index.html', indexPage());

work.projects.forEach((p, i) => {
  write(`work/${p.slug}/index.html`, projectPage(p, work.projects[i - 1], work.projects[i + 1]));
});
write('recruiter/index.html', recruiterPage());
write('404.html', notFound());

const urls = ['/', '/recruiter/', ...work.projects.map((p) => `/work/${p.slug}/`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${BASE}${u}</loc></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
write('assets/search-index.json', JSON.stringify(searchIndex()));
console.log('Done.');
