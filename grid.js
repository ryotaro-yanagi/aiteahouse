/* Working overlay; no layout state is randomized or persisted. */
(() => {
  const root = document.documentElement;
  if (new URLSearchParams(window.location.search).get("grid") === "1") {
    root.dataset.grid = "true";
  }
  window.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() !== "g" || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (event.target.matches("input, textarea, select, [contenteditable]")) return;
    root.dataset.grid = String(root.dataset.grid !== "true");
  });
})();
