# AI Bookmark Manager

Browser extension (Chrome + Firefox) that manages bookmarks automatically using AI. It saves relevant pages, classifies them with categories and tags, and suggests bookmarks based on your browsing context.

## Features

- **Manual save** — Click the + button or press `Ctrl+Shift+B` to save any page
- **Auto-save** — Detects pages you find interesting based on engagement signals (time spent, scroll depth, clicks, text selections)
- **AI classification** — Automatically assigns category, tags, and a short description to each bookmark
- **Smart search** — Filter bookmarks by text query or category
- **Fallback chain** — Gemini → Groq → local heuristic, so it works even without API keys
- **Privacy-first** — Only sends title, meta description, headings, and a short excerpt to AI providers (never the full page content)
- **Cross-browser** — Chrome (MV3) and Firefox (MV2/MV3)

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | WXT (Vite-based, cross-browser) |
| UI | React 18 + TypeScript |
| Styling | Tailwind CSS v4 |
| State | Zustand |
| AI Primary | Google Gemini 2.5 Flash-Lite (free tier: 15 RPM, 1000 req/day) |
| AI Fallback | Groq (Llama 3.3 70B) |
| AI Local | Heuristic classifier (domain + keyword matching) |
| Storage | `browser.storage.local` |

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm

### Install

```bash
git clone git@github.com:sgozz/ai-bookmark-manager-plugin.git
cd ai-bookmark-manager-plugin
pnpm install
```

### Development

```bash
# Chrome
pnpm dev

# Firefox
pnpm dev:firefox
```

WXT will open the browser with the extension loaded. Changes are hot-reloaded.

### Load manually in Chrome

1. Run `pnpm build`
2. Open `chrome://extensions`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the `.output/chrome-mv3` folder

### Load manually in Firefox

1. Run `pnpm build:firefox`
2. Open `about:debugging#/runtime/this-firefox`
3. Click "Load Temporary Add-on"
4. Select any file inside `.output/firefox-mv2`

## Configuration

On first launch the extension shows an onboarding wizard. You can also open settings from the popup gear icon.

| Setting | Description |
|---|---|
| **Gemini API Key** | Enables AI classification via Gemini. [Get a free key](https://aistudio.google.com/apikey). Optional — without it the local heuristic is used. |
| **Groq API Key** | Fallback AI provider when Gemini quota is exhausted. Optional. |
| **Auto-save enabled** | Toggle automatic bookmark saving on/off. |
| **Sensitivity** | Controls how easily a page triggers auto-save (lower = saves more, higher = saves less). |
| **Excluded domains** | Comma-separated list of domains to never auto-save (e.g. `mail.google.com, slack.com`). |

## How Auto-Save Works

1. The content script collects engagement signals every 10 seconds (time on page, scroll depth, clicks, text selections)
2. The background worker filters out transient pages (search results, login pages, localhost, etc.)
3. A composite score is computed: `time(0.25) + scroll(0.20) + interaction(0.15) + AI_relevance(0.40)`
4. If the score exceeds the sensitivity threshold, the page is saved and classified
5. Duplicate detection uses normalized URLs and content hashing

## Project Structure

```
ai-bookmark-manager/
├── entrypoints/
│   ├── background.ts              # Service worker orchestrator
│   ├── content.ts                 # Engagement tracking + content extraction
│   └── popup/                     # React popup UI
├── components/                    # React components
├── hooks/                         # React hooks
├── lib/
│   ├── ai/                        # AI providers, rate limiter, prompts
│   ├── engine/                    # Auto-save algorithm, dedup, filters
│   ├── storage/                   # Bookmark CRUD, settings, user profile
│   ├── types.ts                   # Shared TypeScript types
│   └── utils/                     # URL normalization, hashing, etc.
├── tests/                         # Vitest unit tests
├── assets/                        # Extension icon
├── wxt.config.ts                  # WXT configuration
└── vitest.config.ts               # Test configuration
```

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Dev mode (Chrome) |
| `pnpm dev:firefox` | Dev mode (Firefox) |
| `pnpm build` | Production build (Chrome MV3) |
| `pnpm build:firefox` | Production build (Firefox MV2) |
| `pnpm zip` | Build + zip for Chrome Web Store |
| `pnpm zip:firefox` | Build + zip for Firefox Add-ons |
| `pnpm test` | Run unit tests |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm typecheck` | TypeScript type checking |

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+Shift+B` (Win/Linux) | Save current page |
| `Cmd+Shift+B` (Mac) | Save current page |

## License

MIT
