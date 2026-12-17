// YouTube: Shorts & community-post hiding (CSS in youtube.css) + sleep fade-out.
(function () {
  const COUNTED = new WeakSet();
  const COUNT_SELECTORS = {
    youtubeHideShorts: 'ytd-reel-shelf-renderer, ytd-rich-shelf-renderer[is-shorts], ytm-shorts-lockup-view-model, ytd-video-renderer:has(a[href^="/shorts/"])',
    youtubeHidePosts: "ytd-post-renderer"
  };

  function applyClasses() {
    SlopMop.rootClass("sm-keep-shorts", !SlopMop.on("youtubeHideShorts"));
    SlopMop.rootClass("sm-keep-posts", !SlopMop.on("youtubeHidePosts"));
  }

  // Search filter chips have no stable attribute, so mark the "Shorts" one by its label.
  function markChips() {
    document.querySelectorAll("yt-chip-cloud-chip-renderer:not([data-sm-chip-checked])").forEach((chip) => {
      chip.setAttribute("data-sm-chip-checked", "");
      if (chip.textContent.trim() === "Shorts") chip.setAttribute("data-sm-shorts-chip", "");
    });
  }

  function count() {
    let n = 0;
    for (const key in COUNT_SELECTORS) {
      if (!SlopMop.on(key)) continue;
      document.querySelectorAll(COUNT_SELECTORS[key]).forEach((el) => {
        if (!COUNTED.has(el)) { COUNTED.add(el); n++; }
      });
    }
    SlopMop.bump(n);
  }

  let countTimer = null;
  let chipQueued = false;
  new MutationObserver(() => {
    if (!chipQueued) {
      chipQueued = true;
      requestAnimationFrame(() => { chipQueued = false; markChips(); });
    }
    if (countTimer) return;
    countTimer = setTimeout(() => { countTimer = null; count(); }, 1500);
  }).observe(document.documentElement, { childList: true, subtree: true });

  // ---- Sleep fade: lower the volume over the last 60 s of long videos ----
  const FADE_SECONDS = 60;
  const MIN_LENGTH = 180;
  const fading = new WeakMap(); // video -> volume before fading

  function onTime(e) {
    const v = e.target;
    if (!(v instanceof HTMLVideoElement)) return;
    const active = SlopMop.on("youtubeSleepFade");
    const long = isFinite(v.duration) && v.duration >= MIN_LENGTH;
    const left = v.duration - v.currentTime;
    const inZone = active && long && left <= FADE_SECONDS;

    if (inZone) {
      if (!fading.has(v)) fading.set(v, v.volume);
      v.volume = Math.max(0, fading.get(v) * (left / FADE_SECONDS));
      if (left <= 0.5 && !v.paused) v.pause();
    } else if (fading.has(v)) {
      v.volume = fading.get(v); // seeked back, new video, or feature turned off
      fading.delete(v);
    }
  }
  document.addEventListener("timeupdate", onTime, true);

  SlopMop.onSettings(() => { applyClasses(); count(); });
})();
