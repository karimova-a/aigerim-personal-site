# Design documentation

## Sitemap
```
Home (index.html)
├── Education      (education.html)   timeline: Gymnasium 62 -> KBTU
├── Portfolio      (portfolio.html)   8 subjects (filter) + Projects
├── Interests      (interests.html)
├── Activities     (activities.html)  tennis + achievements
├── Future plans   (plans.html)
├── Contact        (contact.html)     LinkedIn + privacy note
└── 404.html                          shown for missing pages (.htaccess)
```
Every page shares the header (logo, menu, EN | RU | KZ | ES, theme toggle) and footer.

## Sequence diagram: language switching
```mermaid
sequenceDiagram
    actor V as Visitor
    participant P as Page (HTML)
    participant I as i18n.js
    participant S as localStorage
    participant L as lang/xx.js
    V->>P: Opens portfolio.html
    P->>I: init()
    I->>S: read "lang"
    S-->>I: null
    I->>L: inject script en.js
    L-->>I: window.I18N.en
    I->>P: fill data-i18n text, title, html lang
    V->>P: Clicks KZ
    P->>I: setLanguage("kz")
    I->>S: save "lang" = kz
    I->>L: inject script kz.js
    L-->>I: window.I18N.kz
    I->>P: update text on the same page
```

## Component diagram
```mermaid
classDiagram
    class Page {
        +title
        +lang
    }
    class Navigation {
        +toggleMenu()
        +highlightCurrent()
    }
    class LanguageSwitcher {
        +setLanguage(code)
        +getLanguage() string
    }
    class I18nService {
        +load(code)
        +apply()
        -fallback = "en"
    }
    class LangFile {
        +code
        +strings
    }
    class Theme {
        +toggle()
    }
    class Effects {
        +networkHero()
        +typingLine()
        +portfolioFilter()
        +revealOnScroll()
    }
    class Storage {
        +get(key)
        +set(key, value)
    }
    Page --> Navigation
    Page --> LanguageSwitcher
    Page --> Theme
    Page --> Effects
    LanguageSwitcher --> I18nService
    I18nService --> LangFile : loads script
    I18nService --> Storage : saves lang
    Theme --> Storage : saves theme
```

## Design decisions and trade-offs
| ID | Decision | Alternative | Trade-off |
|---|---|---|---|
| DD-01 | Plain HTML/CSS/JS, multi-page | React/Vite single-page app | No build step or dependencies, simple hosting, per-page titles. Some repeated header/footer markup. |
| DD-02 | Translations as `lang/*.js` scripts (first design: JSON + fetch) | JSON via `fetch()`, or one HTML copy per language | Works from `file://` and on the host. Text depends on JS; English fallback stays in the HTML. Changed after testing showed `fetch()` of local JSON is blocked by browsers. |
| DD-03 | `?lang=` parameter + localStorage | Cookies only | Shareable language links, no cookies. Slightly more code. |
| DD-04 | Projects placed on the Portfolio page | Separate Projects page | Keeps the menu on one row in all four languages. Longer Portfolio page. |
| DD-05 | Non-blocking fonts, below-the-fold-only reveal animations | Blocking font CSS, all content animated | Lighthouse mobile Performance 58 -> 95. Brief fallback font before webfonts load. |

## Reused components and licenses
- Playfair Display, Inter (Google Fonts): SIL Open Font License 1.1
- Icons: hand-written inline SVG, no library
- No third-party images or scripts
