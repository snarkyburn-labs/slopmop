// Reddit: mark posts/comments by accounts with auto-generated usernames
// (e.g. "Jealous_Catch_2262", "Electrical-Rope-2945"). Many are throwaways or bots — not all.
(function () {
  const DEFAULT_NAME = /^[A-Z][a-z]+[-_][A-Z][a-z]+[-_]?\d{1,4}$/;
  const SEL = "shreddit-post[author], shreddit-comment[author], .thing[data-author]";

  function authorOf(el) {
    return el.getAttribute("author") || el.getAttribute("data-author") || "";
  }

  function scan() {
    const mode = SlopMop.settings.enabled ? SlopMop.settings.redditDefaultNames : "off";
    if (mode === "off") return;
    let n = 0;
    document.querySelectorAll(SEL).forEach((el) => {
      if (el.hasAttribute("data-sm-checked")) return;
      el.setAttribute("data-sm-checked", "");
      if (DEFAULT_NAME.test(authorOf(el))) {
        el.setAttribute("data-sm-defaultname", "");
        n++;
      }
    });
    SlopMop.bump(n);
  }

  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; scan(); }, 300);
  }).observe(document.documentElement, { childList: true, subtree: true });

  SlopMop.onSettings((s) => {
    const mode = s.enabled ? s.redditDefaultNames : "off";
    SlopMop.rootClass("sm-reddit-dim", mode === "dim");
    SlopMop.rootClass("sm-reddit-hide", mode === "hide");
    scan();
  });
})();
