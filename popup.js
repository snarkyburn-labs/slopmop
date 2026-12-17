// SlopMop popup: settings toggles, zapper launcher, support/deals cards.
const $ = (sel) => document.querySelector(sel);

function day() {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

$("#tagline").textContent = COPY.taglines[day() % COPY.taglines.length];

// ---- Settings ----
chrome.storage.sync.get(SLOPMOP_DEFAULTS, (s) => {
  document.querySelectorAll("[data-key]").forEach((input) => {
    const key = input.dataset.key;
    if (input.type === "checkbox") input.checked = !!s[key];
    else input.value = s[key];
    input.addEventListener("change", () => {
      const value = input.type === "checkbox" ? input.checked : input.value;
      chrome.storage.sync.set({ [key]: value });
      if (key === "enabled") document.body.classList.toggle("off", !value);
    });
  });
  document.body.classList.toggle("off", !s.enabled);
});

// ---- Stat + money cards ----
chrome.storage.local.get({ mopped: 0 }, ({ mopped }) => {
  const stat = mopped > 0 ? `🧽 ${mopped.toLocaleString()} pieces of slop mopped so far.` : "";
  $("#stat").textContent = stat;
  renderMonetize($("#monetize"));
});

// ---- Zapper ----
let tab = null;
let origin = null;

function zapInfo(host, count) {
  const info = $("#zapinfo");
  info.textContent = "";
  if (!count) {
    info.textContent = "Hides an element on this site, every visit. Works on any site.";
    return;
  }
  info.append(`${count} thing${count === 1 ? "" : "s"} zapped on ${host}. `);
  const reset = document.createElement("a");
  reset.textContent = "Bring them back";
  reset.addEventListener("click", () => {
    chrome.storage.local.get({ zaps: {} }, ({ zaps }) => {
      delete zaps[host];
      chrome.storage.local.set({ zaps }, () => {
        zapInfo(host, 0);
        chrome.tabs.reload(tab.id);
      });
    });
  });
  info.append(reset);
}

chrome.tabs.query({ active: true, currentWindow: true }, ([t]) => {
  tab = t;
  let url = null;
  try { url = new URL(t.url); } catch (e) { /* no url: chrome:// etc. */ }
  if (!url || !/^https?:$/.test(url.protocol) || url.hostname === "chromewebstore.google.com") {
    $("#zap").disabled = true;
    $("#zapinfo").textContent = "Chrome doesn't let extensions change this page.";
    return;
  }
  origin = `${url.protocol}//${url.hostname}/*`;
  chrome.storage.local.get({ zaps: {} }, ({ zaps }) => zapInfo(url.hostname, (zaps[url.hostname] || []).length));
});

$("#zap").addEventListener("click", async () => {
  if (!tab || !origin) return;
  // Ask for this one site only, so zaps keep working on later visits.
  const granted = await chrome.permissions.request({ origins: [origin] });
  if (!granted) {
    $("#zapinfo").textContent = "No permission, no zapping. Fair enough.";
    return;
  }
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content/zapper-pick.js"] });
  window.close();
});

// ---- "Rate us" card: shown after 3 days of use; "Later" hides it for a week ----
const DAY = 86400000;
chrome.storage.local.get({ installedAt: 0, rated: false, rateSnoozeUntil: 0 }, (r) => {
  const now = Date.now();
  if (r.rated || !r.installedAt || now - r.installedAt < 3 * DAY || now < r.rateSnoozeUntil) return;
  const box = $("#rate");
  box.className = "rate";
  const p = document.createElement("p");
  p.textContent = COPY.rate;
  const go = document.createElement("a");
  go.className = "go";
  go.href = COPY.reviewUrl;
  go.target = "_blank";
  go.rel = "noopener noreferrer";
  go.textContent = "Rate SlopMop";
  go.addEventListener("click", () => chrome.storage.local.set({ rated: true }));
  const later = document.createElement("button");
  later.textContent = "Later";
  later.addEventListener("click", () => {
    chrome.storage.local.set({ rateSnoozeUntil: now + 7 * DAY });
    box.remove();
  });
  const actions = document.createElement("div");
  actions.className = "actions";
  actions.append(go, later);
  box.append(p, actions);
});
