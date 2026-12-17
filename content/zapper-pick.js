// Element picker, injected on demand from the popup ("Zap something").
// Hover to highlight, click to hide it on this site for good. Esc or Done to finish.
(function () {
  if (window.__slopmopPicker) return;
  window.__slopmopPicker = true;

  const host = location.hostname;
  const zapped = [];

  const box = document.createElement("div");
  box.style.cssText = "position:fixed;z-index:2147483646;pointer-events:none;border:2px solid #ff7a1a;background:rgba(255,122,26,.18);border-radius:4px;transition:all .05s;display:none";
  const bar = document.createElement("div");
  bar.style.cssText = "position:fixed;z-index:2147483647;top:12px;left:50%;transform:translateX(-50%);background:#1b1b1f;color:#fff;font:600 13px/1.3 system-ui,sans-serif;padding:8px 10px 8px 14px;border-radius:999px;box-shadow:0 6px 24px rgba(0,0,0,.35);display:flex;gap:10px;align-items:center";
  bar.innerHTML = '<span>🧽 Click anything to zap it · <b data-n>0</b> zapped</span>';
  const undoBtn = button("Undo");
  const doneBtn = button("Done");
  bar.append(undoBtn, doneBtn);
  document.documentElement.append(box, bar);

  function button(text) {
    const b = document.createElement("button");
    b.textContent = text;
    b.style.cssText = "all:unset;cursor:pointer;background:#ff7a1a;color:#1a0d03;padding:4px 12px;border-radius:999px;font:700 12px system-ui,sans-serif";
    return b;
  }

  let target = null;

  function onMove(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || bar.contains(el) || el === document.documentElement || el === document.body) {
      box.style.display = "none";
      target = null;
      return;
    }
    target = el;
    const r = el.getBoundingClientRect();
    Object.assign(box.style, { display: "block", top: r.top + "px", left: r.left + "px", width: r.width + "px", height: r.height + "px" });
  }

  function stableId(id) {
    return /^[A-Za-z][\w-]{2,40}$/.test(id) && !/\d{4,}/.test(id);
  }

  function stableClass(c) {
    return /^[A-Za-z][\w-]{1,30}$/.test(c) && !/\d{3,}/.test(c);
  }

  function selectorFor(el) {
    if (el.id && stableId(el.id) && document.querySelectorAll("#" + CSS.escape(el.id)).length === 1) {
      return "#" + CSS.escape(el.id);
    }
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.body && node !== document.documentElement) {
      if (node !== el && node.id && stableId(node.id)) {
        parts.unshift("#" + CSS.escape(node.id));
        break;
      }
      let part = node.localName;
      const classes = [...node.classList].filter(stableClass).slice(0, 2);
      if (classes.length) part += "." + classes.map((c) => CSS.escape(c)).join(".");
      const parent = node.parentElement;
      if (parent) {
        const same = [...parent.children].filter((c) => c.localName === node.localName);
        if (same.length > 1) part += ":nth-of-type(" + (same.indexOf(node) + 1) + ")";
      }
      parts.unshift(part);
      const sel = parts.join(" > ");
      if (parts.length >= 2 && document.querySelectorAll(sel).length === 1) return sel;
      node = parent;
    }
    return parts.join(" > ");
  }

  let style = document.getElementById("slopmop-picker-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "slopmop-picker-style";
    document.documentElement.append(style);
  }
  function refreshStyle() {
    style.textContent = zapped.map((s) => s + "{display:none!important}").join("\n");
    bar.querySelector("[data-n]").textContent = zapped.length;
  }

  function save(change) {
    chrome.storage.local.get({ zaps: {}, mopped: 0 }, (r) => {
      const zaps = r.zaps || {};
      const list = new Set(zaps[host] || []);
      change(list);
      zaps[host] = [...list];
      if (zaps[host].length === 0) delete zaps[host];
      chrome.storage.local.set({ zaps, mopped: (r.mopped || 0) + 1 });
    });
  }

  function onClick(e) {
    if (bar.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (!target) return;
    const sel = selectorFor(target);
    if (!sel || zapped.includes(sel)) return;
    zapped.push(sel);
    refreshStyle();
    box.style.display = "none";
    save((list) => list.add(sel));
  }

  function block(e) {
    if (!bar.contains(e.target)) { e.preventDefault(); e.stopPropagation(); }
  }

  function stop() {
    document.removeEventListener("mousemove", onMove, true);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("mousedown", block, true);
    document.removeEventListener("mouseup", block, true);
    document.removeEventListener("keydown", onKey, true);
    box.remove();
    bar.remove();
    window.__slopmopPicker = false;
  }

  function onKey(e) {
    if (e.key === "Escape") stop();
  }

  undoBtn.addEventListener("click", () => {
    const sel = zapped.pop();
    if (!sel) return;
    refreshStyle();
    save((list) => list.delete(sel));
  });
  doneBtn.addEventListener("click", stop);

  document.addEventListener("mousemove", onMove, true);
  document.addEventListener("click", onClick, true);
  document.addEventListener("mousedown", block, true);
  document.addEventListener("mouseup", block, true);
  document.addEventListener("keydown", onKey, true);
})();
