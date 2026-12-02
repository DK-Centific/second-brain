(function () {
  var saved = "dark";
  try {
    saved = localStorage.getItem("audioops-theme") || "dark";
  } catch (error) {
    saved = "dark";
  }
  if (saved !== "light" && saved !== "dark") saved = "dark";

  function apply(theme) {
    saved = theme;
    document.documentElement.setAttribute("data-theme", theme);
    var light = document.getElementById("theme-light");
    var dark = document.getElementById("theme-dark");
    if (light) light.classList.toggle("on", theme === "light");
    if (dark) dark.classList.toggle("on", theme === "dark");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#F6F4EF" : "#12141A");
    try {
      localStorage.setItem("audioops-theme", theme);
    } catch (error) {
      /* theme still applies for this page */
    }
  }

  apply(saved);
  var light = document.getElementById("theme-light");
  var dark = document.getElementById("theme-dark");
  if (light) light.addEventListener("click", function () { apply("light"); });
  if (dark) dark.addEventListener("click", function () { apply("dark"); });
})();
