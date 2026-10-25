# Parichay: High-Value Product & Experience Upgrade Plan

This plan upgrades Parichay across the complete user and recipient lifecycle—fixing shared-link hydration so recipients land on a calm, dedicated reading surface, exposing a live sample intro on the landing page to demonstrate controlled disclosure upfront, overhauling the prose and tone engine to eliminate repetitive phrasing, and adding section-jump navigation, copyable message openers, and private local file backup/restore.

## User Review & Critical Decisions

> [!IMPORTANT]
> All six product improvements from our discovery review are included in this plan while strictly preserving Parichay's **Smoked Lac + Sandal Paper** identity, zero-server privacy promise, and existing test contracts.

- **Confirmed Decision 1 (Full 6-Part Scope)**: We will implement:
  1. Shared-link hydration fix + dedicated **Recipient Reading View**
  2. Interactive **Sample Intro Preview** on the landing page
  3. **Manual Composer & Tone Engine** overhaul (natural prose variations + richer cross-question synthesis)
  4. **Builder Section Jumper** & quick-skip navigation
  5. **Copyable Message Openers** in Send / Export
  6. **Private Local File Backup & Restore** (`.json` snapshot for full workspace state including `Private` answers)
- **Confirmed Decision 2 (Shared Link Presentation)**: Opening a URL with a valid `#s=` hash will present a dedicated, distraction-free **Recipient Reading View** of the composed intro page, with quiet actions to *"Edit this intro"* (entering the builder/studio) or *"Create your own intro"*.
- **Confirmed Decision 3 (Landing Page & Test Contracts)**: All existing hero copy, navigation structure, and first-load performance boundaries will remain intact, with the interactive Sample Intro Preview integrated below the hero/setup split.

---

## 1. Overview & Core Concept

- **What It Does**: Transforms Parichay from a linear questionnaire into a complete, two-sided social communication studio where first-time visitors immediately see the finished artifact payoff, authors can navigate and back up their private drafts effortlessly, and recipients of a shared link experience a calm, finished editorial document rather than Question 1 of a form.
- **Target Audience / Persona**:
  - **Authors**: People navigating talking stages, close friendships, partnerships, hard conversations, or new work collaborations who want to explain how they operate once and control what leaves the page.
  - **Recipients**: Partners, friends, collaborators, or managers opening a shared Parichay link to understand someone better without guessing.
- **Key Value**:
  - **Zero clobbered links**: Shared links on any mode (`me`, `work`, `talk`, `us`) hydrate reliably without being reset on mount, and open directly as a readable intro document.
  - **Immediate payoff clarity**: Visitors can inspect a real sample intro and toggle between *Included* (what others read) and *Private copy* (what stays local) before answering Question 1.
  - **Human, non-repetitive prose**: Tone adjustments (`warmer`, `direct`, `softer`, `shorter`, `professional`) shape document framing and sentence rhythm naturally instead of repeating identical boilerplate on every bullet.
  - **Frictionless sending & continuity**: Ready-to-copy message openers make sending the link less awkward, and local file snapshots let users preserve their private answers across sessions without accounts or servers.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Landing & Sample Intro Preview Flow**:
     - Beneath the main hero and 3-step onboarding setup, a calm editorial showcase displays a curated sample intro across modes (*Someone close*, *Work*, *Hard conversation*, *Two of us*).
     - Visitors can switch between **What they read (Included)** and **Private copy (With local notes)** to see how `Share`, `Private`, and `Hide` work in practice, or click **"Use this mode"** to jump straight into building.
  2. **Non-Linear Builder & Private Backup Flow**:
     - Inside the question builder, the section header (`Section 1 / ...`) becomes an interactive **Section Jumper** bar showing each section's title and answered count (e.g., `2/3`), allowing users to jump directly to any section or question, or jump straight to the next unanswered question.
     - A quiet **Local draft** control in the builder/review area lets users **Save private file** (downloading a timestamped `.parichay.json` snapshot containing all `Share`, `Private`, and `Hide` answers + notes) or **Restore from file** on any device.
  3. **Artifact Studio & Message Opener Flow**:
     - In the **Send / Export** tab, alongside the share link and QR code, a **Send with a note** panel provides tailored, plain-language message openers (e.g., *Warm & low-pressure*, *Direct & practical*, *Before a talk*) that copy both the short message and the share link in one click.
  4. **Recipient Reading View Flow**:
     - When someone opens `/manual/:mode#s=<compressed>`, the app detects the restored hash state and opens directly in the **Recipient Reading View** (`view = "shared"`).
     - The recipient sees the composed paper document framed cleanly without builder chrome, accompanied by a quiet bar offering **"Create your own intro"** (returning to the home setup) and **"Edit this intro"** (switching into the builder/Artifact Studio).

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: **Smoked Lac + Sandal Paper**—sealed letters, warm archival paper, rosewood ink, and quiet intimacy.
  - *Color Palette & Mood*: Uses Parichay's semantic tokens exclusively (`--color-page`, `--color-surface`, `--color-paper`, `--color-paper-border`, `--color-accent` for Smoked Lac primary states, `--color-sandal` for editorial eyebrows/guidance, `--color-private` for plum privacy markers, and `--color-danger` for ember warnings).
  - *Typography & Hierarchy*:
    - `Geist` (`--font-sans`) for UI chrome, section jumpers, segmented controls, and action buttons.
    - `Source Serif 4` (`--font-serif`) for reflective prompts, composed manual prose, and editorial headings, constrained to comfortable reading measures (`65ch–75ch`).
    - `Geist Mono` (`--font-mono`) with `tabular-nums` strictly for URL hashes, progress counts, and file snapshot metadata.
  - *Component Styling & Layout*: Soft `1px` hairline borders (`border-parichay-border` and `border-parichay-paper-border`), modest rectangular radii (`rounded-sm`, `rounded-md`, `rounded-bezel-outer`), generous whitespace, and zero pill badges or decorative status dots.

- **Interactive Feedback & Motion**:
  - Subtle compositor-only transitions (`opacity`, `transform`) settling within `200ms` (`cubic-bezier(0.16, 1, 0.3, 1)`), respecting `prefers-reduced-motion`.
  - Accessible `aria-live="polite"` feedback for copying links, copying message openers, and importing/exporting private draft files.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Safe Hash Hydration & Recipient Reading Mode vs. Direct Builder Entry**
  - *Chosen Approach*: Hydrate valid `#s=` URL hashes synchronously on initial state creation and expose `restoredFromHash: boolean`. Gate `manual.activate()` so it never wipes state that was just hydrated from a `#s=` hash, and default `ManualBuilder` to `"shared"` (Recipient Reading View) when opened via a shared `#s=` link.
  - *Why*: Fixes a critical bug where opening `/manual/work#s=...` or `/manual/talk#s=...` wiped restored answers on mount, and ensures recipients read the finished manual instead of landing on Question 1.
  - *Alternatives Considered*: Creating a separate `/view/:mode` route. Keeping `/manual/:mode#s=...` preserves backward compatibility with all existing tests and generated links.

- **Decision 2: Deterministic Variation & Cross-Question Synthesis in `manualComposer.ts`**
  - *Chosen Approach*: Replace repetitive prefix/suffix concatenation in `applyTone()` with position-aware and section-aware prose framing, and expand `buildRecognitionSummaries()` to synthesize combinations of answers across communication pace, stress/repair needs, feedback style, and boundaries.
  - *Why*: Eliminates the issue where `"A little warmth helps this land well."` or `"I value clarity and follow-through."` is appended to every single answer, while keeping composition 100% deterministic, instant, and client-side (no LLM calls).
  - *Alternatives Considered*: Server-side AI rewriting—rejected per Parichay's strict client-only, zero-AI-authority brand rule.

- **Decision 3: Client-Side Private Backup via Local `.json` Snapshot**
  - *Chosen Approach*: Provide an explicit **Save private file (`.json`)** and **Restore from file** action using browser `Blob` download and `FileReader` validation, keeping default session storage in React memory (`memory` mode) and shareable links in `#s=` (`url` mode).
  - *Why*: Respects the sacred privacy promise (*"Nothing is stored. Nothing is uploaded."*) while giving users a safe, user-controlled way to keep their `Private` answers and notes across sessions without putting `Private` data into shareable URLs.
  - *Alternatives Considered*: Automatic `localStorage` persistence—rejected because shared devices could expose private answers left behind in browser storage.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```
┌────────────────────────────────────────────────────────────────────────────┐
│                           Parichay Client SPA                              │
├───────────────────────────────────┬────────────────────────────────────────┤
│          Landing (/)              │         Manual Route (/manual/:mode)   │
│  ┌─────────────────────────────┐  │  ┌──────────────────────────────────┐  │
│  │        Switchboard          │  │  │        useManualState            │  │
│  │  ├─ Hero + 3-Step Setup     │  │  │  ├─ URL Hash (#s=) Hydration     │  │
│  │  └─ SampleIntroShowcase     │  │  │  ├─ Memory / URL Storage Sync    │  │
│  │     ├─ Mode Switcher        │  │  │  └─ Private File Export / Import │  │
│  │     └─ Included vs Private  │  │  └────────────────┬─────────────────┘  │
│  └─────────────────────────────┘  │                   │                    │
└───────────────────────────────────┴───────────────────┼────────────────────┘
                                                        ▼
                    ┌────────────────────────────────────────────────────────┐
                    │                     ManualBuilder                      │
                    ├──────────────────┬──────────────────┬──────────────────┤
                    │  view="shared"   │   view="build"   │  view="artifact" │
                    │  Recipient Read  │  Question Flow   │  ArtifactStudio  │
                    │  ├─ ManualPreview│  ├─ SectionJump  │  ├─ Preview Tab  │
                    │  ├─ Edit Toggle  │  ├─ QuestionStep │  ├─ Review Tab   │
                    │  └─ Create Own   │  └─ Draft Backup │  └─ Send/Export  │
                    │                  │                  │     └─ Openers   │
                    └──────────────────┴──────────────────┴──────────────────┘
```

### Data Model & State

- **Hydration & View State**:
  - `useManualState` exposes `restoredFromHash: boolean`, `exportStateAsJson(): string`, and `importStateFromJson(jsonText: string): { ok: boolean; mode?: ModeId; error?: string }`.
  - When `window.location.hash` contains `#s=`, `useManualState` decodes the payload during initialization so `state` starts with the restored mode and answers immediately, preventing `manual.activate()` from resetting answers on non-`me` routes.
- **Sample Intro States**:
  - Curated sample states for `me` (*Someone close*), `work` (*Work*), `talk` (*Hard conversation*), and `us` (*Two of us*), each demonstrating `Share`, `Private`, and `Hide` answers plus personal notes.
- **Composer & Tone Rules**:
  - `applyTone(text, tone, question, index)` transforms phrasing cleanly without repeating identical trailing/leading sentences on every item, while `buildRecipientNote(format, tone, mode)` and `buildRecognitionSummaries(state, viewMode)` generate mode- and tone-aware editorial context.

### Interactive Component & State Mapping

1. **Sample Intro Showcase (Landing)**:
   - Selecting a sample mode (`Someone close` | `Work` | `Hard conversation` | `Two of us`) or toggling `What they read (Included)` vs. `Private copy` recomposes the sample manual in real time via `composeManual()` and renders the exact `ManualPreview` document surface.
   - Clicking *"Create an intro like this"* preloads the manual route and navigates to `/manual/:mode` with the corresponding onboarding context.
2. **Recipient Reading View (`ManualBuilder` when `restoredFromHash` is true)**:
   - Renders the composed manual in `included` mode inside a clean editorial reading frame, with a header/footer bar offering *"Edit this intro"* (switches `view` to `"build"` or `"artifact"`) and *"Create your own intro"* (navigates to `/#onboarding`).
3. **Builder Section Jumper & Quick Skip (`ManualBuilder` + `useQuestionController` + `useStepNavigation`)**:
   - Exposes `goToStep(index)` in `useStepNavigation` and `goToSection(sectionId)` / `jumpToNextUnanswered()` in `useQuestionController`.
   - Clicking a section button in the builder bar jumps immediately to that section; clicking *"Preview intro"* is available at any time once at least one answer or note exists.
4. **Message Openers (`ShareControls`)**:
   - Provides 3 selectable message templates tailored to the active `mode` and `audience` (e.g., *Warm*, *Direct*, *Before we talk*), with a 1-click **"Copy note + link"** button that copies `${noteText}\n\n${sharedUrl}` to the clipboard and triggers accessible confirmation feedback.
5. **Private Local File Backup & Restore (`DraftBackupControls` in Builder & Review)**:
   - **Export**: Serializes the complete `ManualState` (including `Private` and `Hide` answers, `answerNotes`, `visibilityByQuestion`, `onboarding`, `tone`, and `artifactFormat`) into a clean `.parichay.json` download.
   - **Import**: Validates schema structure (`mode`, `answers`, `visibilityByQuestion`) from a user-selected `.json` file, restores the state into memory, navigates to the restored `mode` if needed, and displays a clear error message if the file is invalid.
