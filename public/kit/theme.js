/*
 * Value Yonder UI kit: theme switching.
 * Keeps Basecoat's .dark class in sync with <html data-theme> ("light",
 * "dark", or absent = follow the system), including when a host (e.g. the
 * claude.ai artifact viewer) changes data-theme later. Load it in <head> so
 * there is no flash. Exposes window.vyTheme.set("light" | "dark" | "system").
 */
(function () {
  var root = document.documentElement;
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  function stored() { try { return localStorage.getItem("vy-theme"); } catch (e) { return null; } }
  function apply() {
    var t = root.getAttribute("data-theme");
    if (t !== "light" && t !== "dark") {
      var s = stored();
      if (s === "light" || s === "dark") { t = s; root.setAttribute("data-theme", s); }
      else t = null;
    }
    var dark = t ? t === "dark" : mq.matches;
    if (root.classList.contains("dark") !== dark) root.classList.toggle("dark", dark);
  }
  window.vyTheme = {
    set: function (t) {
      try { t === "system" ? localStorage.removeItem("vy-theme") : localStorage.setItem("vy-theme", t); } catch (e) {}
      if (t === "light" || t === "dark") root.setAttribute("data-theme", t);
      else root.removeAttribute("data-theme");
      apply();
    },
    get: function () { return root.getAttribute("data-theme") || "system"; }
  };
  mq.addEventListener("change", apply);
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  apply();
})();
