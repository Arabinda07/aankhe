# Parichay Phase 10 release checks

The local working tree based on `376f9ea` passed the automated release checks. This report covers the local production build and the development recovery suite. No hosted deployment was tested.

## Release decision

Prepare a preview from the reviewed files. Include `public/postbox.png` and its source `scripts/postbox.mjs`. Both were untracked during testing. The offline cache and builder use the PNG. Keep local test output and tool caches out of the release.

Ready for a preview after approval. Production remains pending. No candidate has been committed, pushed or deployed.

## Commit manifest

One proposed commit covers 94 paths against `376f9ea`. Review the staged names and run `git diff --cached --check` before committing. Stop if the base or path list changes.

- Include the 90 tracked changes reviewed here. They cover 48 source paths, five browser suites, 26 public assets and manifest files, the Python icon generator, seven guidance and brand files including both icon masters, plus `index.html`, `metadata.json` and `vite.config.ts`. The only deletion is the retired `MobileExportBar.tsx`. No imports remain.
- Add `public/postbox.png`, `scripts/postbox.mjs`, this checklist and `.impeccable/design-full.md`. The last file preserves the historical reference linked from `DESIGN.md`. The generator writes the sprite used by CSS and Workbox. The build does not generate it.
- Leave `.impeccable/config.json` (local detector exception), `.impeccable/hook.cache.json`, `coverage/`, `dist/` and dependencies local. Avoid blanket staging. No changes to package files or `vercel.json`.
- Rechecked the saved build against the CSP inline script hash, all 38 precache paths, manifest icons and social images. Public files matched the build. No newer app inputs surfaced. The question IDs, depths, types and visibility defaults matched the base. The old Ankahe theme key supports migration.

## Hosting and release order

1. **Preview approval required.** Local and remote `main` matched `376f9ea` on [Arabinda07/aankhe](https://github.com/Arabinda07/aankhe). Create a fresh branch such as `release/parichay-redesign` and commit locally. A local commit does not deploy. Push only that branch after authorization to upload and trigger a [Vercel Git preview](https://vercel.com/docs/git). Check access before phone testing. GitHub shows Vercel Preview success for branch `chore/agent-rules-to-checks` at `092569f`, unrelated to this candidate.
2. **Treat any push or merge to main as automatic production.** GitHub reports main unprotected and Vercel Production for the last four main commits. GitHub Pages is off. Private Vercel settings, domain assignment and rollback permissions could not be inspected. Confirm the project and production alias before rollout. The GitHub homepage points to `aankhe.vercel.app`, which serves Ankahe and returned 404 for the manual and worker. Use [Parichay](https://parichay-your-story.vercel.app/) for production checks. The older homepage setting is outside this commit. Existing `public/llms.txt` names only Me and Work in its overview.
3. **Run the preview checks below.** Verify the deployed SHA and use synthetic answers. Never paste real drafts into QA tools.
4. **Separate production approval required.** Recheck remote main, then fast-forward it to the tested commit if unchanged. Verify the resulting production SHA, canonical host, direct shared link, asset headers and worker. Keep the [previous successful production deployment](https://vercel.com/robinsaha434-2765s-projects/aankhe/B8f2NJmbiutbM6HykzgiiSv6yaMe) available. Confirm it still serves the intended baseline before release.
5. **If production fails**, use [Instant Rollback](https://vercel.com/docs/instant-rollback) with authorization and project access. Otherwise revert the release commit through an approved Git change. Rollback does not instantly replace installed workers. Recheck both a fresh browser and an existing installation, protecting unsaved drafts before refresh.

## Hosted preview checks

- [ ] Check Home, mobile menu, Back, all four manual routes (me, work, talk, us), Preview, Review and Send. Verify the sprite, fonts and icons load.
- [ ] Copy and scan a shared link. Open directly in a fresh browser and refresh. Compare with Send and check the decoded data for private and omitted markers. Check Full and Summary PNG and PDF. Only explicit local Private copy may include private answers. Omitted answers stay out of all these outputs.
- [ ] Compare response headers with `vercel.json`. The existing canonical host returned the same HTML ETag at Home and `/manual/me`, the configured CSP, year-long immutable caching on hashed JS and revalidation on HTML and `/sw.js`. Verify JS MIME types, font revalidation and no CSP failures on preview. Vite preview alone does not exercise Vercel rewrites or cache rules.
- [ ] Wait for worker control, go offline and reopen a manual route. Test a changed worker on the **same origin** with an unsaved second tab. Use a browser-local worker response override if only one preview build exists and label that result simulated. Separate deployment URLs cannot exercise an upgrade. Expect Later, no Refresh button inside manuals, and only the accepting tab to reload. Check a real version transition when available.

## Physical phones

- [ ] Repeat on iOS Safari and Android Chrome. Open the menu, type with the keyboard visible, scroll to Next and go Back. Check safe areas and focus.
- [ ] Share a synthetic link through the native sheet or copy fallback. Open on the other phone, refresh and verify only included text. Save and open PNG and inspect print or Save as PDF for clipping.
- [ ] Add to Home Screen, open online, then relaunch offline after worker control. Reconnect and verify a waiting update leaves a second tab's unsaved text intact.

## Results

| Check | Evidence |
|---|---|
| TypeScript, unit tests, production build, whitespace | Passed. 50 unit tests. Git reported line-ending notices for two SVGs and InfoPages. |
| Chromium | 43 browser checks passed, including actual service worker updates, offline navigation and PNG, blocked storage and history, invalid backups, keyboard focus and lazy-load recovery. |
| Firefox and WebKit | All 31 engine-selectable checks passed per engine. Firefox required a separate run because Windows registry access failed at browser startup inside the sandbox. Each engine also passed 10 supplemental checks for install fallback, storage and recovery using local copies of the Chromium fixtures. |
| Author to recipient | Completed all 12 mode and depth combinations by keyboard in Chromium. Each recipient article matched the approved Send article. The five-question Two of us draft had zero included answers by default. Delivery became possible after explicitly including one. |
| Privacy | Checked private-only, empty, excluded and reclassified answers, notes, summary limits, copied links, accompanying text, stale history and backup restoration. All three QR images decoded to the corresponding copied URL byte for byte. |
| Files | Full, Summary and Private copy in both themes at 390, 1024 and 1440px. PNG pixels matched across viewport sizes within each engine and theme. Chromium PDFs passed text and pagination checks on A4 and Letter with backgrounds on and off. Firefox and WebKit used print media emulation. |
| Accessibility | Keyboard and focus return, forced colors, reduced motion and simulated touch passed. Chromium accessibility inspection found named controls and ordered visible headings on Home, Help, Privacy, builder, Preview, Review and Send. Sampled controls and their labels provided 44px targets. |
| Loading | Home entry measured 125,073 bytes gzip against a 145,000 byte limit. CSS was 9.99 kB gzip. The build precached 38 entries. The first screen requested local Geist and both Source Serif 4 faces. The first choice worked with font responses held open. Sample and builder chunks were deferred on initial load. |

The default offline and recovery suites launch Chromium regardless of the selected engine. Full service worker lifecycle testing and actual PDF creation were Chromium-only. Physical iOS and Android, native assistive technology, real printer output and production hosting remain unverified.

## Reading and layout

The Phase 0 sample link and draft opened in the current build. Measurements below use a 16px root and the same light-theme viewport widths. The earlier recipient page opened with explanatory text. The new one opens with the sender’s prose.

| Measurement | Phase 0 | Phase 10 |
|---|---:|---:|
| First Home choice, top at 390px | 723px | 559px |
| First recipient paragraph, top at 390px | 782px | 246px |
| Recipient prose width at 390px | 252px | 342px |
| Preview prose width at 390px | 252px | 342px |
| Send prose width at 1024px | 358px | 608px |

The recorded Phase 0 Send measurement differs from the plan’s 196px estimate. The current column exceeds the 560px minimum. Setup moves focus to the next question heading. Builder, Preview, Review and Send focus the current step heading.

No page overflow occurred across 588 Chromium measurements on Home, setup, question, Preview, Review, Send and recipient pages. The matrix covered light and dark at 320×420 with a 34px inset, 320×568, 390×844, 768×1024, 1024×768, 1280×800, 1440×900 and 2560×1080, with additional light checks around layout transitions. Root text ran at 100%, 125% and 200%. Separate Chromium profiles at 125% and 200% browser zoom passed Home, Help, Privacy and the Talk builder.

## Scope

- `src/index.css` drops unused panel, shadow, surface and typography aliases. Functional borders distinguish controls and dialogs. Keyboard focus retains an outline, with a small shadow on the focused skip link. The rounded drag handle indicates a movable sheet. Print and image sizing stay independent of screen width.
- `tests/interaction.test.mjs` exercises delayed fonts and same-origin loading. `tests/sharing.test.mjs` covers private-only drafts and the new link and print content after reclassification.
- `DESIGN.md`, `PRODUCT.md`, `docs/brand/DESIGN.md` and `docs/design_system.md` describe the implemented system. The original compacted design reference is historical. Live values reside in `src/index.css`.
- No dependency, public route, answer storage, network destination or icon family was added. Only theme preference uses local storage. The existing portfolio link remains a user-initiated navigation.

Local evidence is under `coverage/p10-*`, `coverage/exports/` and `coverage/sharing/`. These files are excluded from Git. The current redesign spans earlier uncommitted phases as well as this pass.
