// Re-applies zapped elements on sites the user granted. Registered dynamically by background.js.
(function () {
  const host = location.hostname;
  const style = document.createElement("style");
  style.id = "slopmop-zaps";
  (document.head || document.documentElement).append(style);

  let zaps = [];
  function render() {
    style.textContent = SlopMop.settings.enabled ? zaps.map((s) => s + "{display:none!important}").join("\n") : "";
  }

  chrome.storage.local.get({ zaps: {} }, (r) => {
    zaps = (r.zaps && r.zaps[host]) || [];
    render();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.zaps) {
      zaps = (changes.zaps.newValue && changes.zaps.newValue[host]) || [];
      render();
    }
  });
  SlopMop.onSettings(render);
})();
