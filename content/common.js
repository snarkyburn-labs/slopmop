// Shared helpers for SlopMop content scripts: live settings + "slop mopped" counter.
(function () {
  if (window.SlopMop) return;
  const listeners = [];
  let loaded = false;
  let pending = 0;
  let timer = null;

  const SlopMop = {
    settings: Object.assign({}, SLOPMOP_DEFAULTS),
    // Calls fn(settings) now (once loaded) and on every change.
    onSettings(fn) {
      listeners.push(fn);
      if (loaded) fn(SlopMop.settings);
    },
    // Is a feature on? Respects the master switch.
    on(key) {
      return SlopMop.settings.enabled && !!SlopMop.settings[key];
    },
    // Root <html> class toggle; CSS files key off these.
    rootClass(name, on) {
      document.documentElement.classList.toggle(name, !!on);
    },
    bump(n) {
      if (!n) return;
      pending += n;
      if (!timer) timer = setTimeout(flush, 2000);
    }
  };

  function flush() {
    timer = null;
    const n = pending;
    pending = 0;
    try {
      chrome.storage.local.get({ mopped: 0 }, (r) => chrome.storage.local.set({ mopped: (r.mopped || 0) + n }));
    } catch (e) { /* extension reloaded; ignore */ }
  }

  function notify() {
    listeners.forEach((fn) => fn(SlopMop.settings));
  }

  chrome.storage.sync.get(SLOPMOP_DEFAULTS, (s) => {
    SlopMop.settings = s;
    loaded = true;
    notify();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    let changed = false;
    for (const key in changes) {
      if (key in SLOPMOP_DEFAULTS) {
        SlopMop.settings[key] = changes[key].newValue;
        changed = true;
      }
    }
    if (changed) notify();
  });

  window.SlopMop = SlopMop;
})();
