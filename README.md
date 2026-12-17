# 🧽 SlopMop

**The web, minus the slop.** A free Chrome extension that hides Google AI Overviews, YouTube Shorts and community posts, bot-looking Reddit accounts, and anything else you click.

**[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/efflkpalgdelecfambjjjlbpcikmlpih)** · [Website](https://viralfindshq.online/labs/slopmop/) · [Privacy policy](PRIVACY.md)

Open source under the MIT license. No servers, no API keys, no analytics, no tracking. Read the code yourself: it's all in this repo.

![SlopMop popup](docs/screenshots/screenshot-1-overview.png)

## What it does

| Site | What SlopMop hides |
|---|---|
| **Google** | The AI Overview box and the AI Mode tab. Optional **Web results only** mode switches searches to Google's own "Web" filter (`udm=14`). |
| **YouTube** | Shorts (shelves, sidebar link, search filter) and community posts in feeds. Optional **Sleep mode** fades out the last minute of long videos. |
| **Reddit** | Dims or hides posts and comments from accounts with auto-generated names like `Jealous_Catch_2262`. |
| **Any site** | Anything you **zap**: click an element once and it stays hidden on that site. |

### Before and after

![YouTube search before and after SlopMop](docs/screenshots/screenshot-2-youtube.png)

![The zapper on Wikipedia](docs/screenshots/screenshot-4-zapper.png)

## Permissions, one by one

| Permission | Why SlopMop needs it |
|---|---|
| `storage` | Saves your on/off settings and the elements you zapped. Stays in your browser. |
| `declarativeNetRequest` | Only for the optional **Web results only** mode: a static rule adds `udm=14` to Google Search URLs. Off by default. See [`rules/google_web_only.json`](rules/google_web_only.json). |
| `scripting` | Injects the element picker when you click **Zap something**, and re-applies your zaps on sites you allowed. |
| `activeTab` | Lets the picker run on the tab you're looking at, only after you click **Zap something**. |
| Google, YouTube, Reddit host access | To hide AI Overviews, Shorts, community posts and auto-named accounts on those sites. |
| Optional access to other sites | Never asked at install. Requested **one site at a time**, only when you zap something on that site. |

There is no remote code: everything that runs is in this repository.

## Privacy

- No servers, no API keys, no analytics, no tracking, no accounts.
- Settings, zapped elements and a local "slop mopped" counter are stored in your browser only.
- The popup shows two optional links: **Support us** (PayPal tips) and **Retail therapy** (our deals site). They are plain links. The extension never inserts or rewrites affiliate links on any site.

Full policy: [PRIVACY.md](PRIVACY.md).

## Try it from source

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick this folder.

## Code map

```
manifest.json          permissions and content scripts
background.js          service worker: Google rule on/off, zapper registration
settings.js            default settings
content/google.js      finds the AI Overview block by its heading text
content/youtube.*      Shorts / community posts (CSS) and sleep fade-out
content/reddit.*       marks auto-generated usernames
content/zapper-*.js    element picker and re-applying zaps
popup.*, copy.js       the popup UI and its text
shared/                the optional Support / Retail therapy cards
```

## Bugs and ideas

Open an [issue](../../issues). Google and YouTube change their pages often, so reports of things slipping through are very welcome.

---

Made by SnarkyBurn Labs. MIT licensed.
