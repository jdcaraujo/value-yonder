/*
 * Value Yonder UI kit: theme switching.
 * Keeps Basecoat's .dark class in sync with <html data-theme> ("light",
 * "dark", or absent = follow the system). Load it in <head> so there is no
 * flash. Exposes window.vyTheme.set("light" | "dark" | "system").
 */
(function () {
  var root = document.documentElement;
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  function stored() { try { return localStorage.getItem("vy-theme"); } catch (e) { return null; } }
  function apply() {
    var t = root.getAttribute("data-theme") || stored();
    if (t === "light" || t === "dark") root.setAttribute("data-theme", t);
    else root.removeAttribute("data-theme");
    root.classList.toggle("dark", t ? t === "dark" : mq.matches);
  }
  window.vyTheme = {
    set: function (t) {
      try { t === "system" ? localStorage.removeItem("vy-theme") : localStorage.setItem("vy-theme", t); } catch (e) {}
      root.removeAttribute("data-theme");
      if (t !== "system") root.setAttribute("data-theme", t);
      apply();
    },
    get: function () { return root.getAttribute("data-theme") || "system"; }
  };
  mq.addEventListener("change", apply);
  apply();
})();
