# CRM Offline 2

A field CRM for parts sales: the day's stops, customers, parts, invoices, quotes, follow-ups and notes.
One app, the same on the phone and the PC. Everything is saved on the device and works with no signal.

## Install

Open **Releases** and take the newest build.

- **Phone (Android):** tap `CRMOffline2.apk` to download it, then open it to install.
- **PC (Windows):** `CRMOffline2-Setup.exe` installs it. `CRMOffline2.exe` runs it without installing.

Updates install over the old version and keep your records. It installs beside the original CRM Offline; it does not replace it.

## Bring in your data

Settings, then **Bring in everything from the old CRM Offline**. On the PC, pick every file in the old app's
`cache` folder plus `linkmeta.json`. Or use **Read straight from Notion** with the same token the old app uses.
Importing again later is safe: nothing is doubled, and edits made here are kept.

## Sync between phone and PC

Sync uses a **private** GitHub repository that only holds your data. Do not use this repository for it.

1. Create a new private repository, for example `crm-data`. Leave it empty.
2. On GitHub: Settings, Developer settings, Fine-grained tokens. Make a token that can reach only that
   repository, with **Contents: Read and write**.
3. In the app on each device: Settings, **Sync between phone and PC**. Enter `your-name/crm-data` and the token.

Each device only adds small change files under its own folder, and edits merge field by field, so the two
devices never overwrite each other and nothing waits on a decision.

## Working on it

- `src/` is the app. `node build.js` puts it into one file, `dist/index.html`, which opens in any browser.
- `node tests/core.test.js` checks sync, import, routes and merging. `node tests/ui.test.js` clicks through
  the real page at PC and phone size (needs Playwright).
- `desktop/` is the Windows wrapper. The Android wrapper is written out by `.github/workflows/build.yml`.
- Every push to `main` runs the checks, builds both apps and posts them under Releases.
