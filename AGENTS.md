# AGENTS.md

## Scope
Personal website for Aigerim Karimova (KBTU, Information Systems, year 3). 7 pages + 404.

## Hard constraints
- Plain HTML, CSS, vanilla JS only. No frameworks, no npm packages, no backend, no login, no analytics.
- Must run as static files in InfinityFree `/htdocs`.
- Third-party code allowed only: Google Fonts.

## Commands
None to build. Preview: `python3 -m http.server` in the project root.

## Conventions
- Semantic HTML (header, nav, main, footer). UTF-8.
- All visible text uses `data-i18n="key"`; keys exist in all of lang/en.js, ru.js, kz.js, es.js.
- English fallback text stays in the HTML.
- `<html lang>` updates on switch (Kazakh = `kk`).
- Comment non-obvious code. Respect `prefers-reduced-motion`.

## Content rules
- Use only facts given by the owner. Invent no achievements, projects, skill levels or years.
- Never publish phone, email, address, grades, student ID or photos.
- Contact = LinkedIn link only (rel="noopener noreferrer").

## Acceptance criteria
- 7 pages, 4 languages (EN, RU, KZ, ES) switchable on every page, staying on the same page.
- Responsive from 360px, no horizontal scroll, header on one row on desktop.
- Contrast at least 4.5:1 in dark and light themes; visible focus; skip link.
- No unused files or dependencies.
