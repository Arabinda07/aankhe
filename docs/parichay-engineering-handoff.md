# Parichay engineering repairs

## Desktop release candidate

This checkpoint supersedes the local status and release scope below. The baseline was b36c670 on main. The owner authorized commit, push and production deployment through the existing Vercel integration. Use GitHub deployment status for the release commit and verify the canonical site after rollout. Physical mobile validation is deferred.

The Chromium walkthrough covered a conversation draft at 1440 × 900 in light mode and 1366 × 768 in dark mode. It checked the private preview, included image and PDF, decoded link, separate recipient session and explicit edit action. The short PDF originally printed a footer alone on page two. Print spacing and margins now keep that example on one page. Switching studio steps resets scrolling so Send opens with the export controls visible.

Strict TypeScript, 48 unit tests, build, Firefox 15/15, Chromium 21/21 and the resumed WebKit run 15/15 passed. Main JS measured 426.38 kB raw and 133.08 kB gzip. The home graph used 132,750 of 145,000 gzip bytes. Workbox included 41 entries totaling 1,695.85 KiB. Local evidence is under ignored coverage/desktop, including after.log and webkit-release.log. Native print dialogs, hardware and assistive technology remain unverified.

The [approved plan](https://chatgpt.com/space/page_e8527b31af408191a91a77cd5edafa34) was accessible through Pages. The D drive copy was unavailable on this run. Finding numbers follow the original Pasted text.txt attachment.

## Final local verification for Phases 5–8

**Recommendation** — Advance this build to physical-device and hosting validation. All local gates passed. Hold production sign-off pending the checks below. This section supersedes the pause and older audit status. The settled product decisions still apply. Work remains unstaged on main at b36c6708467cf6b37ba599bee6f5536899419145. No commit, push or deployment.

### Firefox diagnosis and repair

With Firefox alone and the updated restore waits, the desktop dark download and subsequent light Preview click timed out again. The landing toggle passed. In the diagnostic run, a double-click produced clicks on Save private image and then Print private copy. The shorter busy label let the buttons fit side by side, moving Print under the pointer. The screenshot showed an export in progress without an error and no download anchor had fired. The print action explains the blocked run. There was no independent reproduction of a Preview defect after the fix.

ExportControls now reserves the original label width while displaying progress. The export test checks the beforeprint count across each double-click as well as the download count. No timeout increase, dependency change, budget change or CSP change in this pass.

### Final measurements

Reused the clean 426-package installation. After the fix, strict TypeScript, 48/48 unit tests and the production build passed. Main JS measured 426.38 kB raw and 133.07 kB gzip. The home static import graph was 132,747 gzip bytes against 145,000. Workbox included 41 entries totaling 1,735,655 bytes (1,694.98 KiB).

| Sequential run | Passed | Scope |
| --- | ---: | --- |
| Firefox | 15/15 | Export, interaction and sharing |
| Chromium | 21/21 | Same plus offline and development recovery |
| WebKit | 15/15 | Export, interaction and sharing |

Counts include the export parent and four viewport/theme subtests. Use the engine commands in the pause section. The earlier clean install need only be repeated for a fresh checkout or changed dependencies.

### Final audit reconciliation

| Audit | Local result and limits |
| --- | --- |
| 1.1, 1.9, 2.1–2.5 | Passed validation, public payload filtering, exclusions, Summary and Full restoration, copy failures, URL narrowing, history and replacement guards. Delayed import confirmation and refused history writes passed. A stale address can still contain previously included text until cleanup succeeds. |
| 1.2, 2.6 | Verified in Chromium development StrictMode. Valid → invalid → valid navigation, skipped questions, note-only progress, backup, review, shared payload and extracted PDF text passed. |
| 1.3, 1.8, 2.8 | Local simulations passed. Covered blocked storage, installation help, keyboard focus return, 320–1440 px layouts, simulated inset, gesture cancellation and interrupted preload. Native behavior remains open. |
| 1.4–1.6 | Verified 36 synthetic PNG downloads across three engines at 390 and 1280 px, both themes and three formats. Width 1536 px, heights 3412–5746 px. Checked serialized export text, decoded title/footer pixels and background. No PNG OCR. All 16 Chromium PDFs had two nonempty pages with expected answers, notes and footer. Private markers appeared only in private files. Hidden and excluded markers stayed out. Firefox and WebKit checked print media. |
| 1.7 | Unit boundary checks passed. OpenCV decoded each QR screenshot after 4× nearest-neighbor enlargement. Exact byte matches to the corresponding copied URL were Firefox 405, Chromium 406 and WebKit 404. |
| 1.10–1.11, 2.7 | Theme and sample interactions passed. Composition tests passed alongside the previous 48-sample editorial review. |
| 3.1–3.3 | Budget passed. Chromium registered once after readiness, served a deep route offline, loaded six fonts and exported a PNG offline. Simulated changed worker bytes exercised Later and Refresh while preserving an unsaved answer in another tab. |
| 3.4 | Local preview passed 51 requests with all four global headers. Eight SPA requests returned index.html. Both worker scripts and all 41 distinct precache paths matched dist byte for byte. Vercel configuration specifies the fallback, immutable assets for 31,536,000 seconds and fonts with max-age=0 and must-revalidate. Preview uses its own caching. Hosted behavior remains open. |
| 3.5, 4, 5 | Repository reachability and relocation review complete within the scope below. Regression suites passed. The earlier audit found zero production vulnerabilities and four moderate development findings. Recheck the Workbox chain when a compatible fix ships. |

The tree review found 62 untracked files including the lockfile, tests, fonts and relocated sources. No conflict markers or new code whitespace issues. The 42 relocated SVGs retain 174 whitespace-only lines inherited from their originals. Preserve those moves. The index is empty. Keep coverage, dist, node_modules and .impeccable ignored.

Evidence under ignored coverage includes final-lint.log, final-test.log, final-build.log, final-firefox-fixed.log, final-chromium.log, final-webkit.log, final-preview.log, final-file-recheck.log and final-qr.log. The first standalone PDF recheck hit a sandboxed MiKTeX setup error. The recheck in the browser suite environment passed. See final-firefox.log and diagnostic.log for the pre-fix failure. Original output directories were copied to pre-final before rerunning.

### Outstanding release checks

Validate on physical iOS Safari and Android Chrome, including native installation and upgrades, virtual keyboards, safe areas, touch gestures, native sharing, printing and assistive technology. Verify live headers, cache behavior and deep links after an authorized deployment. No live host or physical device was tested here.

## Pause after Phases 5–8 work in progress

The author requested a stop after the current clean verification command. No staging, commits, pushes, deployment or new project dependencies. Baseline remains b36c6708467cf6b37ba599bee6f5536899419145 on main. Keep all untracked files. All three review agents finished. The earlier comparison and original audit table below describe the preceding checkpoint. This section supersedes it.

### Phase 5 and 7 findings addressed

- Audit 1.2 and 2.6 now verified locally. New tests/recovery.test.mjs starts a development Vite server with StrictMode. Valid to invalid to valid navigation in one document passed. Keyboard skipping, note-only progress, backup, restoration, review, decoded shared payload and extracted Chromium PDF text agreed. Skipped notes stayed out.
- Browser refusal of history writes could unmount the editor on a privacy change. stateCompression, useManualState and ManualBuilder now preserve the answer in Memory Mode, detect ignored writes, warn about a stale address and offer Clear old link. Simulated throwing replaceState followed by successful retry passed. While the browser refuses cleanup the old URL may still contain previously included answers. Avoid sharing that address.
- A delayed private JSON read could overwrite an answer typed after file selection without confirmation. Reproduced with a failing delayed FileReader regression. DraftBackupControls now calls the current import handler through a ref refreshed in a layout effect. The fourth recovery test then passed independently. First three recovery checks passed together before that change. 17 scoped policy/validation checks passed, not additive to integrated counts.
- Reviewed 48 generated samples across four modes, six tones and included/private views. See ignored coverage/editorial.json. Fixed false recognition triggered by unrelated option values and arbitrary free text, audience grammar and two templates. Clarified private file and omitted-answer wording in InfoPages and QuestionStep. 28 scoped checks passed. Optional future copy review could shorten the general disclaimer or tailor the professional preface by mode. Neither is required for this repair.
- Audit 3.5 verified within this repository. TypeScript import traversal from src/boot.ts reached all 65 application modules, including dynamic imports. All runtime dependencies had imports. Removed input and package references were checked. Manifest icons exist. Moved public masters and retired illustrations matched baseline after line-ending normalization. FontTools comparison found zero lost code points in any of six faces. Geist grew from 222 to 474, Mono from 222 to 472 and Source Serif from 244 to 554 per face. External consumers were not enumerated.

### Phase 6 evidence before the final clean install

- Installed Playwright Firefox and WebKit in the existing user browser cache. No package.json dependency added. PLAYWRIGHT_BROWSER selects chromium, firefox or webkit for sharing, interaction and exports. Recovery and offline remain Chromium-specific. QR and export filenames now include engine names. Playwright PDF generation is Chromium-only. The other engines check print media text and actual PNGs.
- Audit 1.8 and 2.8. Reproduced 35 px builder overflow after answering at 320 px and focus loss closing installation help. Wrapped the progress row and restored focus using Radix close autofocus across SiteHeader, MobileHeaderMenu, InstallSheet and BottomSheet. New tests/interaction.test.mjs passed 4/4 on each engine after fixes. Test widths 320, 360, 390, 430, 639, 640, 768, 1024, 1280, 1440 covered setup through Send with long Unicode. Simulated 320 × 420 viewport and 34 px bottom inset gave 46 px padding with reachable Back to Review. Keyboard dialog trapping, Escape, focus restoration, simulated standalone and interrupted speculative builder load followed by navigation passed.
- Audit 1.3. Chromium CDP manifest and installability checks reported no errors. Mounted illustration followed light/dark/light system changes. Animated focus return passed twice. Native device installation, physical keyboard insets, real touch gestures and screen reader behavior remain partial.
- WebKit passed all 11 sharing/export checks including 12 PNGs. Firefox passed six mobile PNGs. Firefox desktop dark timed out waiting for a download, desktop light timed out clicking Preview intro and landing samples timed out tapping the visibility toggle under concurrent load. Do not assume these are harmless. Earlier Firefox swipe timing failure passed in isolation after setting motion preference before page load. See ignored coverage/firefox-matrix.log and coverage/webkit-matrix.log. Preserve those logs when rerunning.
- After those runs, added explicit waits for completed restore before preview, changed sharing/export timeouts to 30 seconds and limited npm browser test concurrency to two. These harness edits and the delayed-file fix still need integrated browser runs. The prior 13 Chromium passes, 16 PDFs and QR decode in the old ledger predate these changes.

### Phase 8 dependency review

npm audit reported four moderate affected packages along vite-plugin-pwa 1.3.0 → workbox-build 7.4.1 → glob 11.1.0 → minimatch 10.2.6. See coverage/advisories.txt. Three advisories concern cancellation of file traversal, pattern amplification and escape behavior (GHSA-3g3m-2fjr-6pw4, GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4). The build uses fixed project globs. Draft text is not a build input. npm audit --omit=dev found zero. Registry workbox-build 7.4.1 requires glob ^11.0.1, outside the patched major. npm recommends a breaking downgrade to vite-plugin-pwa 1.1.0. No force fix, unsupported overrides or major upgrades were applied. Recheck when a compatible Workbox update ships.

### Latest clean verification at pause

The chained npm.cmd ci, npm.cmd run lint, npm.cmd test and npm.cmd run build completed with exit code 0. Clean install added 426 packages. Strict TypeScript passed. All 48 unit tests passed. Main JS measured 426.38 kB raw and 133.08 kB gzip. Home static graph was 132,751 gzip bytes against 145,000. Workbox precached 41 entries totaling 1,694.69 KiB. See coverage/ci.log, coverage/unit.log and coverage/build.log. npm warned about uncovered esbuild install scripts and deprecated glob. No dependency policy changes. The current dist is ready for browser verification. No post-clean browser runs started. All active tasks stopped.

### Remaining work in order

1. Use the clean verification result above. Avoid reinstalling if it passed and dependencies remain unchanged. Run Firefox alone first. Diagnose persistent failures with screenshots, console and browser errors, checking the export error UI if a download is absent. Then run the integrated Chromium suite and the WebKit matrix separately. Do not run them simultaneously on this machine.
2. Confirm current output totals, PDF markers, QR exact decode, offline updates and synthetic export evidence. Check local preview global headers and SPA fallbacks, inspect configured asset and font caching and validate every generated Workbox URL against dist. Vite preview maps global headers only. No hosted checks or deployment authorized.
3. Finish git diff --check, untracked whitespace and conflict checks, and ignored artifact review. Update audit rows and metrics from final evidence. Record remaining limitations and release recommendation. Physical device, native installation and assistive technology evidence still require real hardware. Do not claim release readiness yet.
4. Proposed future commit groups, only if authorized separately, are privacy and draft recovery, composition and interface, build and offline assets, regression tests and handoff. Include tests with their fixes where practical. Never stage coverage.

~~~powershell
$env:PLAYWRIGHT_BROWSERS_PATH='C:\Users\Arabinda\AppData\Local\ms-playwright'
$env:PLAYWRIGHT_BROWSER='firefox'
node --import tsx --test --test-concurrency=1 tests/exports.test.mjs tests/sharing.test.mjs tests/interaction.test.mjs
$env:PLAYWRIGHT_BROWSER='chromium'
npm.cmd run test:browser
$env:PLAYWRIGHT_BROWSER='webkit'
node --import tsx --test --test-concurrency=1 tests/exports.test.mjs tests/sharing.test.mjs tests/interaction.test.mjs
~~~

### Settled decisions

1. Exclusions belong to the draft. Preserve answers and notes when the author leaves Studio, returns to the builder, restores a private backup or re-includes a section.
2. Summary exposes only its first three **nonempty eligible** sections in document order. Body, recognition text, address, copied link, message, QR and public files must agree. Full restores remaining eligible answers in the author's draft. A recipient cannot recover omitted text. Shorter may shorten generated framing while keeping authored sentences visible and intact.
3. Explicit URL Mode syncs included content automatically. Narrowing must take effect immediately. Private copy retains the last public format for sync, especially Summary → Private copy. Earlier copied links remain independent snapshots.
4. Only Private copy can produce files containing private answers, using **Save private image** and **Print private copy** on desktop and mobile. Full and Summary stay public even when the author previews private answers. Hide stays out of every preview, image, printout and link.
5. Copying a link or message, including a failed clipboard attempt, never changes Memory Mode or the address. A received link opens as a reader in Memory Mode. Editing requires an explicit action.
6. Only included answers and their notes can enter public payloads. Private and omitted responses remain local. Explain reload loss in URL Mode. The explicit private JSON file is the complete editable backup, including omitted answers and exclusions.

## Earlier checkpoint — production comparison

| Measurement | Supplied baseline | Current build |
| --- | ---: | ---: |
| Main JS | 570.69 kB | 426.46 kB |
| Main JS gzip | 177.07 kB | 133.11 kB |
| Workbox entries | 109 | 41 |
| Workbox total | 2,203.08 KiB | 1,693.64 KiB |

The build separately reports 132,796 gzip bytes for the home static import graph against the unchanged 145,000-byte cap. The audit counted 89 public assets separately. The earlier 1,693.39 KiB precache figure predates this rebuild.

## Reproduction and evidence

Windows, Node 24.11.1 and npm 11.21.3. Run from the project root with Poppler on PATH.

~~~powershell
$env:PLAYWRIGHT_BROWSERS_PATH="$env:LOCALAPPDATA\ms-playwright"
npm.cmd ci
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
git diff --check
~~~

Clean install added 426 packages. npm reported four moderate advisories. The production-only audit returned zero. No forced upgrades were applied. Strict TypeScript, 47 Node tests, the production build, 13 Chromium checks and git diff --check passed. The baseline had 48 tests including source-text checks that were replaced. Browser tests run against local Vite production previews with Chromium. See ignored coverage/unit.log, build.log and browser.log under coverage, plus coverage/exports and coverage/sharing. Use synthetic data only.

## Earlier checkpoint — audit reconciliation

Verified means the specified local check passed. Partial identifies limits on the evidence. No known failing local product check remains.

| Audit | Status | Evidence and remaining scope |
| --- | --- | --- |
| 1.1 | Verified | draftIntegrity and sharing tests inspect decompressed answers and notes, Summary ordering, exclusions, Full restoration, private backup and recipient edits. |
| 1.2 | Partial | ManualSession calls hooks unconditionally after route validation. Mismatched links and unknown routes passed. Development StrictMode transitions were not separately exercised. |
| 1.3 | Partial | Early simulated install event captured once, dismissal, fallback and appinstalled passed with blocked storage. Native install eligibility needs a device. |
| 1.4 | Verified | Mobile Send exposes print, message, included link, QR and long-link fallback. Browser tests exercise copy, QR, image and print. |
| 1.5 | Verified | 12 downloaded PNGs across 390 and 1280 px, light and dark, three formats. Width 1536 px, heights 3412–5674 px. Decoded pixels confirm title and footer ink and theme. Content checks use export DOM and PDF text, without PNG OCR. |
| 1.6 | Verified | 16 two-page Chromium PDFs including personal preview. Poppler text checks verify expected markers, notes, exclusions, footer and absence of controls. Physical printer behavior remains untested. |
| 1.7 | Verified | 2331/2332 UTF-8 byte boundary, disabled oversized QR and successful OpenCV decode of the 240 px QR after nearest-neighbor enlargement. Exact match to the 405-character link. |
| 1.8 | Partial | Sticky position, bottom offset and width checked across mobile breakpoints. Physical safe areas and virtual keyboard clearance remain device checks. |
| 1.9 | Verified | draftIntegrity covers malformed and mutated data, size, timestamps, schema, maps, IDs, values, legacy links and backups. Invalid hash dismissal passed. |
| 1.10 | Verified | Theme tap updates mounted illustration and browser theme color with localStorage blocked. Both themes exercised in exports. |
| 1.11 | Verified | All four sample scenarios selected by keyboard at 320 px. Touch toggles change rendered content. Sample start reaches builder. |
| 2.1 | Verified | Link, message and sticky copy preserve Memory Mode. Rejected copy shows fallback. Message copy resets the link button label. The test now permits worker registration. |
| 2.2 | Verified | Summary reload restores only public fields. Private backup retains excluded, private and omitted responses. |
| 2.3 | Verified | Router state equality and query preservation tested through sync and clearing. Back and Forward restore hash reader and builder. |
| 2.4 | Verified | Immediate privacy narrowing, Summary to Private copy, reload, typed hash, cross-mode route correction and recipient editing passed. |
| 2.5 | Verified | Unknown route fallback, cancellation on four exits, accepted exit, same-mode replacement cancellation and shorter restore, cross-mode import and history checks passed. |
| 2.6 | Partial | Unit tests cover note-only answers, blank pruning, counts and round trips. No complete keyboard skip and note-only browser sequence. |
| 2.7 | Verified | Composer and question-bank tests check structured choices, recognition, ordering, privacy and authored text. Earlier content run reported 1854 cases across 144 questions and six tones. Subjective language quality still needs editorial review. |
| 2.8 | Partial | Pointer cancellation and completion, preload retry unit test, Escape, keyboard selection, visibility focus, clipboard fallback and repeated export passed. Real touch, assistive technology and interrupted network timing remain unverified. |
| 3.1 | Verified | Static budget passed. One registration per load after document completion and visual readiness. Probe skips non-HTTP initial documents. |
| 3.2 | Verified | Workbox totals above. No master assets in dist. Controlled offline deep route, lazy Studio, PNG, Later and Refresh passed with a second tab retaining its unsaved answer. Update simulated by changing served worker bytes. |
| 3.3 | Verified | Bracket-free Geist names match preload, CSS and Workbox. All six faces loaded offline. FontTools confirmed Ł, Š and á in all six character maps. |
| 3.4 | Partial | Lockfile, strict compile, local CSP and deep route headers passed. Only base-uri changed from none to self for html-to-image temporary bases. This permits same-origin bases and still excludes foreign origins. No CSP errors during exports. Hosted rewrites and headers remain unverified. |
| 3.5 | Partial | Clean build and tests passed after unused dependencies, components and inputs were removed and master assets moved. No exhaustive external consumer inventory. |
| 4 | Verified | Behavior tests in tests/sharing.test.mjs, offline.test.mjs and exports.test.mjs complement policy, validation and composition tests. |
| 5 | Sequence | Privacy, recovery, mobile exports and production checks are recorded above. No release or deployment implied. |

## Remaining release checks

Run on physical iOS Safari and Android Chrome, including installation, safe areas, native share and print dialogs, screen readers and offline upgrades. Check Firefox and WebKit and verify production hosting headers and deep links when a deployment is authorized. Review development dependency advisories before updating the toolchain.
