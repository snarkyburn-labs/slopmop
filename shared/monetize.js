// Shared "Support us" + "Retail therapy" cards.
// Usage in a popup: <div id="monetize"></div>, load brand.js, the extension's
// copy.js (defines COPY.support / COPY.deals message arrays), then this file,
// then call renderMonetize(document.getElementById("monetize"), { stat }).
(function () {
  function dayNumber() {
    const d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  function pick(list, offset) {
    if (!Array.isArray(list) || list.length === 0) return "";
    return list[(dayNumber() + (offset || 0)) % list.length];
  }

  function link(href, text, cls) {
    const a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.className = cls;
    a.textContent = text;
    return a;
  }

  function card(cls, label, message, button) {
    const el = document.createElement("section");
    el.className = "mz-card " + cls;
    const l = document.createElement("div");
    l.className = "mz-label";
    l.textContent = label;
    const p = document.createElement("p");
    p.className = "mz-text";
    p.textContent = message;
    el.append(l, p, button);
    return el;
  }

  // opts.stat: optional string such as "1,204 pieces of slop mopped" shown above the support message.
  window.renderMonetize = function (container, opts) {
    if (!container || typeof BRAND === "undefined") return;
    const copy = (typeof COPY !== "undefined" && COPY) || {};
    container.textContent = "";

    const supportMsg = (opts && opts.stat ? opts.stat + " " : "") + pick(copy.support);
    container.append(
      card("mz-support", "Keep it free", supportMsg, link(BRAND.supportUrl, BRAND.supportButton, "mz-btn mz-btn-support"))
    );

    if (BRAND.showDeals && BRAND.dealsUrl) {
      container.append(
        card("mz-deals", BRAND.dealsLabel, pick(copy.deals, 3), link(BRAND.dealsUrl, BRAND.dealsButton, "mz-btn mz-btn-deals"))
      );
    }
  };
})();
