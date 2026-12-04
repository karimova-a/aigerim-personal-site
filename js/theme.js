/* theme.js — loaded in <head> so the saved theme is applied before first paint.
   Default is dark; choice is stored in localStorage key "theme" (wrapped in try/catch). */
(function () {
  "use strict";
  var root = document.documentElement;
  var theme = "dark";
  try { theme = localStorage.getItem("theme") === "light" ? "light" : "dark"; } catch (e) {}
  root.setAttribute("data-theme", theme);
  root.classList.add("js");

  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.querySelector(".theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      document.dispatchEvent(new CustomEvent("themechange"));
    });
  });
})();
