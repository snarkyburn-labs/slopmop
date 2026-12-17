// Google Search: hide the AI Overview block.
// Google changes its markup often, so we find the block by its heading text
// instead of class names, then hide the top-level result block holding it.
(function () {
  const HEADINGS = [
    "ai overview", "ai overviews", "ai mode",
    "übersicht mit ki", "aperçu ia", "aperçu généré par l'ia", "vista creada con ia",
    "panoramica ai", "ai-overzicht", "סקירה כללית של ai", "visão geral criada por ia"
  ];
  const RESULT = "a h3, #rso, #search"; // normal search results

  // Climb from the heading until the next level up also holds normal results.
  // The node we stop on is the whole AI block: its answer, sources and buttons.
  function blockFor(el) {
    let node = el;
    while (node.parentElement && node.parentElement !== document.body) {
      const parent = node.parentElement;
      const outside = [...parent.querySelectorAll(RESULT)].some((r) => !node.contains(r));
      if (outside) return node.querySelector("#rso, #search") ? null : node;
      node = parent;
    }
    return null; // never hide the whole page
  }

  function scan() {
    if (!SlopMop.on("googleHideAiOverview")) return;
    const candidates = document.querySelectorAll('h1, h2, h3, [role="heading"], strong, span, div');
    let hidden = 0;
    for (const el of candidates) {
      if (el.childElementCount > 2) continue;
      const text = (el.textContent || "").trim().toLowerCase();
      if (text.length > 40 || !HEADINGS.includes(text)) continue;
      if (el.closest("[data-slopmop-aio], a")) continue;
      const block = blockFor(el);
      if (block) {
        block.setAttribute("data-slopmop-aio", "");
        hidden++;
      }
    }
    SlopMop.bump(hidden);
  }

  let queued = false;
  function queueScan() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scan(); });
  }

  SlopMop.onSettings(() => {
    SlopMop.rootClass("sm-keep-aio", !SlopMop.on("googleHideAiOverview"));
    queueScan();
  });

  new MutationObserver(queueScan).observe(document.documentElement, { childList: true, subtree: true });
})();
