# ReadPilot — AI Reading Companion

ReadPilot is a browser extension (Edge + Firefox) that helps you read: summarize a page, translate a selection, ask questions about the page, and keep a local word book. It uses a bring-your-own-key model — you configure your own Google Gemini key, and AI calls go directly from your browser to that provider.

- **Free**: up to 3 AI calls per day.
- **Pro** ($12.99, one-time buyout): unlimited AI, unlimited word book, exports. *Pro is a one-time Paddle purchase; the upgrade button opens the shared checkout and you activate the license key you receive.*

## Features
- Page summary in a floating in-page panel.
- Translate a selected passage.
- Ask questions about the page text.
- Local word book (save a selection with one click, export as text).
- Context-menu actions on any selection.

## Privacy (local-first + BYOK)
- Local-first: your words, selections and word book stay in your browser's local extension storage. No servers, no account, no telemetry.
- AI goes directly from your browser to the provider you configure with your own key. We are not in the middle; we do not proxy, resell, cache or store your requests, and your key never leaves your device.

## Scope of v1
- No ad blocking. No multi-model proxy or resale. Not distributed on Chrome (the Chrome Web Store requires compliant networking we do not use).

## Build
- `edge/` — Chromium MV3 (Edge). `firefox/` — Firefox WebExtensions (MV3, `browser_specific_settings` + `data_collection_permissions: none`).
- Package each platform folder as a ZIP with forward-slash paths (store uploads reject backslash paths).
