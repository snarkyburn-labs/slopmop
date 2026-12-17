// SlopMop service worker: keeps the Google redirect rule and the zapper scripts in sync with settings.
importScripts("settings.js");

const ZAP_SCRIPT_ID = "slopmop-zaps";

async function getSettings() {
  return chrome.storage.sync.get(SLOPMOP_DEFAULTS);
}

async function syncRules() {
  const s = await getSettings();
  const on = s.enabled && s.googleWebOnly;
  await chrome.declarativeNetRequest.updateEnabledRulesets(
    on ? { enableRulesetIds: ["google_web_only"] } : { disableRulesetIds: ["google_web_only"] }
  );
}

// Register one content script covering every site that has zaps AND that the user granted.
async function syncZapScripts() {
  const { zaps } = await chrome.storage.local.get({ zaps: {} });
  const matches = [];
  for (const host of Object.keys(zaps || {})) {
    for (const scheme of ["https", "http"]) {
      const pattern = `${scheme}://${host}/*`;
      if (await chrome.permissions.contains({ origins: [pattern] })) matches.push(pattern);
    }
  }
  const existing = await chrome.scripting.getRegisteredContentScripts({ ids: [ZAP_SCRIPT_ID] });
  if (existing.length) await chrome.scripting.unregisterContentScripts({ ids: [ZAP_SCRIPT_ID] });
  if (matches.length) {
    await chrome.scripting.registerContentScripts([{
      id: ZAP_SCRIPT_ID,
      matches,
      js: ["settings.js", "content/common.js", "content/zapper-apply.js"],
      runAt: "document_start",
      persistAcrossSessions: true
    }]);
  }
}

function syncAll() {
  syncRules().catch(console.error);
  syncZapScripts().catch(console.error);
}

chrome.runtime.onInstalled.addListener(async () => {
  // Fill in any settings added in a new version without overwriting the user's choices.
  const current = await chrome.storage.sync.get(null);
  await chrome.storage.sync.set(Object.assign({}, SLOPMOP_DEFAULTS, current));
  const { installedAt } = await chrome.storage.local.get("installedAt");
  if (!installedAt) await chrome.storage.local.set({ installedAt: Date.now() });
  syncAll();
});

chrome.runtime.onStartup.addListener(syncAll);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && (changes.enabled || changes.googleWebOnly)) syncRules().catch(console.error);
  if (area === "local" && changes.zaps) syncZapScripts().catch(console.error);
});

chrome.permissions.onRemoved.addListener(() => syncZapScripts().catch(console.error));
chrome.permissions.onAdded.addListener(() => syncZapScripts().catch(console.error));
