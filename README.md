# Aigerim Karimova — personal website

Static multi-page personal website of a 3rd-year Information Systems student at KBTU.
Plain HTML, CSS and vanilla JavaScript. No framework, no npm packages, no backend, no login.

Version 1 was generated with Bolt (Dec 02, 2026). Version 2 (visual upgrade, cleanup, docs) was produced with Claude. See the AI evidence file for prompts.

## Pages
index, education, portfolio, interests, activities, plans, contact, plus 404.html.

## Structure
```
*.html            pages (English text kept in HTML as fallback)
css/styles.css    all styles, dark/light theme tokens
js/theme.js       theme (loaded in <head>, saved in localStorage "theme")
js/i18n.js        language loading and switching
js/nav.js         mobile menu
js/fx.js          network-graph hero, typing line, reveal, filter, tilt, back-to-top
lang/*.js         translations: en, ru, kz, es (plain scripts, work from file:// too)
assets/favicon.svg
```

## Run locally
Use any static server, e.g. `python3 -m http.server` in this folder, then open http://localhost:8000.
(Opening index.html directly also works; translations are plain scripts, not fetched.)

## Deploy (InfinityFree)
Upload everything in this folder into `/htdocs` via File Manager or FTP. Use the HTTPS URL of the free subdomain.

## Language system
Every translatable element has `data-i18n="key"`. `i18n.js` loads `lang/<code>.js` and fills text, page title, meta description and `<html lang>` (Kazakh = `kk`).
Priority: `?lang=` URL parameter, then localStorage `lang`, then browser language, then English.

## Fonts, icons, licenses
- Playfair Display and Inter via Google Fonts (loaded without blocking rendering) — SIL Open Font License 1.1.
- Monospace text uses the visitor's system monospace font (no download).
- Icons are hand-written inline SVG paths (no icon library).
- No third-party images or scripts.

## Privacy
Contains only details the owner chose to publish. No phone, address, email, grades or photos. No cookies or analytics; localStorage keeps only the language and theme choice.
