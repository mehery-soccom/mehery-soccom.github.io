# PushApp Unity SDK — HTML documentation (MeherY docs)

Static documentation shell for `pushapp.uge` (PushApp-Unity), matching the Flutter / Ionic / React Native SDK docs theme.

## Live URL

**https://docs.mehery.com/guide/pushapp/unity-sdk/**

## Content sources

| Page | Source |
|------|--------|
| All sections | `content/README.md` (fallback: GitHub raw `PushApp-Unity/README.md`) |

Vendor → `client.SendEvent` examples (Braze, CleverTap, MoEngage, WebEngage, AppsFlyer, Adjust) are embedded in `js/docs.js` and inserted under **Custom events (2.7)** on the Implementation page.

## Structure

| Path | Purpose |
|------|---------|
| `index.html` | Shell, sidebar, CDN scripts |
| `css/docs.css` | Shared PushApp docs theme |
| `js/docs.js` | Hash routing, markdown fetch, syntax highlight |
| `content/README.md` | Integration guide source |
| `assets/pushapp-logo.png` | Brand logo |
| `assets/favicon.png` | Favicon |
| `.nojekyll` | Disable Jekyll processing for this folder |
