/*
 * i18n.js — loads translations from lang/<code>.js and applies them
 * to elements carrying a data-i18n attribute.
 *
 * Language priority: ?lang= URL parameter → localStorage("lang")
 * → browser language → English. English text stays in the HTML as a
 * fallback, so the site still works if the translation file fails to load.
 *
 * Supported codes: en, ru, kz, es.
 */
(function () {
  "use strict";

  var SUPPORTED = ["en", "ru", "kz", "es"];
  var STORAGE_KEY = "lang";

  /* Read localStorage safely (may be blocked in some browsers). */
  function readStoredLang() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return null;
    }
  }

  function writeStoredLang(code) {
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch (err) {
      /* Storage blocked — the choice simply is not remembered. */
    }
  }

  /* Normalise values like "en-GB" or "RU" to a supported code. */
  function normalize(code) {
    if (!code) return null;
    var short = String(code).toLowerCase().split("-")[0];
    return SUPPORTED.indexOf(short) !== -1 ? short : null;
  }

  function langFromUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      return normalize(params.get("lang"));
    } catch (err) {
      return null;
    }
  }

  function langFromBrowser() {
    var candidates = [];
    if (Array.isArray(navigator.languages)) {
      candidates = navigator.languages.slice();
    }
    if (navigator.language) {
      candidates.push(navigator.language);
    }
    for (var i = 0; i < candidates.length; i++) {
      var match = normalize(candidates[i]);
      if (match) return match;
    }
    return null;
  }

  function detectLang() {
    return (
      langFromUrl() ||
      normalize(readStoredLang()) ||
      langFromBrowser() ||
      "en"
    );
  }

  /* Replace {placeholder} tokens inside a translation string. */
  function translate(dict, key) {
    var value = dict[key];
    if (typeof value !== "string") return null;
    return value;
  }

  function applyTranslations(dict) {
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var text = translate(dict, nodes[i].getAttribute("data-i18n"));
      if (text !== null) {
        nodes[i].textContent = text;
      }
    }

    /* data-i18n-aria="attribute:key" translates an attribute such as
       aria-label, which plain text replacement cannot reach. */
    var ariaNodes = document.querySelectorAll("[data-i18n-aria]");
    for (var j = 0; j < ariaNodes.length; j++) {
      var spec = ariaNodes[j].getAttribute("data-i18n-aria").split(":");
      var value = translate(dict, spec[1]);
      if (value !== null) {
        ariaNodes[j].setAttribute(spec[0], value);
      }
    }
  }

  function updateLangSwitcher(current) {
    var buttons = document.querySelectorAll(".lang-switch button[data-lang]");
    for (var i = 0; i < buttons.length; i++) {
      var isActive = buttons[i].getAttribute("data-lang") === current;
      buttons[i].setAttribute("aria-pressed", isActive ? "true" : "false");
    }
  }

  /* Load one translation file by injecting lang/<code>.js (a plain script that
     fills window.I18N[code]). Unlike fetch(), this also works from file://.
     Resolves with {} on failure so the English markup stays visible. */
  function loadDictionary(code) {
    return new Promise(function (resolve) {
      if (window.I18N && window.I18N[code]) { resolve(window.I18N[code]); return; }
      var tag = document.createElement("script");
      tag.src = "lang/" + code + ".js";
      tag.onload = function () { resolve((window.I18N && window.I18N[code]) || {}); };
      tag.onerror = function () { resolve({}); };
      document.head.appendChild(tag);
    });
  }

  /* Each <body> carries data-page="home" etc., so every page can have
     its own translated <title> and meta description inside the shared
     dictionary (e.g. "home.meta.title"). */
  function applyPageMeta(dict) {
    var page = document.body.getAttribute("data-page");
    if (!page) return;
    var title = translate(dict, page + ".meta.title");
    if (title !== null) {
      document.title = title;
    }
    var metaDesc = document.querySelector('meta[name="description"]');
    var description = translate(dict, page + ".meta.description");
    if (metaDesc && description !== null) {
      metaDesc.setAttribute("content", description);
    }
  }

  function setLang(code, updateUrl) {
    /* Kazakh content is written in Kazakh; its BCP-47 code is "kk". */
    document.documentElement.lang = code === "kz" ? "kk" : code;
    updateLangSwitcher(code);
    writeStoredLang(code);

    if (updateUrl) {
      try {
        var params = new URLSearchParams(window.location.search);
        params.set("lang", code);
        window.history.replaceState(null, "", window.location.pathname + "?" + params.toString());
      } catch (err) {
        /* history API unavailable — ignore */
      }
    }

    loadDictionary(code).then(function (dict) {
      applyTranslations(dict);
      applyPageMeta(dict);
      document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: code, dict: dict } }));
    });
  }

  function init() {
    var initial = detectLang();
    /* Keep the chosen language visible in the URL on first load too,
       so links shared from the browser keep the language. */
    setLang(initial, langFromUrl() === null ? false : true);
    updateLangSwitcher(initial);

    var buttons = document.querySelectorAll(".lang-switch button[data-lang]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (event) {
        setLang(event.currentTarget.getAttribute("data-lang"), true);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
