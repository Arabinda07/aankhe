---
name: Parichay
description: Your Story, Always Ready.
colors:
  page: "#FBF8F1"
  surface: "#FFFCF7"
  surface-raised: "#FFFCF7"
  surface-muted: "#F1EDE6"
  text: "#2B2423"
  text-muted: "#665D58"
  text-soft: "#6D625B"
  border: "#DED8CF"
  border-strong: "#907F75"
  focus: "#862F39"
  control: "#FFFCF7"
  control-hover: "#F0EBE5"
  control-selected: "#F3E8E4"
  paper: "#FBF8F1"
  paper-muted: "#F6F1E9"
  paper-border: "#DED8CF"
  accent: "#862F39"
  accent-hover: "#70232F"
  accent-soft: "#F3E8E4"
  accent-text: "#862F39"
  accent-text-muted: "#665D58"
  on-accent: "#FFFCF7"
  sandal: "#795326"
  sandal-soft: "#F6EBD9"
  plum: "#64405F"
  plum-soft: "#F2E9F0"
  private: "#64405F"
  private-soft: "#F2E9F0"
  hidden: "#6D625B"
  hidden-soft: "#F1EDE6"
  danger: "#963E20"
  danger-soft: "#F9E8DE"
  footer: "#FBF8F1"
  footer-border: "#FBF8F1"
  footer-text: "#665D58"
  footer-text-strong: "#2B2423"
  footer-text-hover: "#862F39"
  footer-focus: "#862F39"
typography:
  serif-title:
    fontFamily: '"Source Serif 4", Georgia, serif'
    fontSize: "clamp(2.125rem, 4vw, 2.5rem)"
    fontWeight: 500
    lineHeight: 1.12
  display:
    fontFamily: 'Geist, system-ui, sans-serif'
    fontSize: "clamp(2.125rem, 4vw, 2.5rem)"
    fontWeight: 500
    lineHeight: 1.12
  artifact-title:
    fontFamily: '"Source Serif 4", Georgia, serif'
    fontSize: "clamp(1.75rem, 3vw, 2.125rem)"
    fontWeight: 500
    lineHeight: 1.2
  question-builder:
    fontFamily: '"Source Serif 4", Georgia, serif'
    fontSize: "clamp(1.5rem, 3vw, 1.75rem)"
    fontWeight: 400
    lineHeight: 1.3
  answer-field:
    fontFamily: '"Source Serif 4", Georgia, serif'
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  artifact-prose:
    fontFamily: '"Source Serif 4", Georgia, serif'
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: 'Geist, system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  ui-label:
    fontFamily: 'Geist, system-ui, sans-serif'
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.45
  caption:
    fontFamily: 'Geist, system-ui, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "6px"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.on-accent}"
    rounded: "6px"
    padding: "12px 24px"
  button-secondary:
    backgroundColor: "{colors.control}"
    textColor: "{colors.text}"
    rounded: "6px"
    padding: "12px 24px"
  button-secondary-hover:
    backgroundColor: "{colors.control-hover}"
    textColor: "{colors.text}"
    rounded: "6px"
    padding: "12px 24px"
  button-danger:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    rounded: "6px"
    padding: "12px 24px"
---

# Parichay Design System

## Overview

Parichay is a private intro-page studio. It turns careful answers into a finished artifact that feels worth saving or sending. The atmosphere is warm, exact, and intimate: sealed letters, sandal paper, smoked lac, rosewood ink, private notes, composed manuals, high-end stationery, and emotional precision.

Parichay is a sister site to Reflections, not a clone. Preserve Reflections' calm editorial rhythm, semantic tokens, generous whitespace, restrained motion, soft borders, artifact-first payoff, and trust-first language. Do not copy Reflections' botanical green brand, leaf identity, tone names, layouts, copy, icons, or motifs.

- **Product feeling:** private intro page, document studio, composed artifact.
- **Density:** daily app balanced, with airy reading surfaces and focused controls.
- **Variance:** centered reading columns for long text, asymmetric split composition for setup and builder views.
- **Motion:** restrained state feedback, never cinematic or playful.
- **Primary promise:** Nothing is stored. Nothing is uploaded. You choose what leaves the page.
- **Tagline:** Your Story, Always Ready.

Never let the product feel like a wellness app, green journaling app, SaaS dashboard, AI tool, HR assessment, chatbot, or therapy replacement.

## Colors

Use semantic roles in src/index.css. The frontmatter lists light values. Dark mode uses the screen-specific overrides there. The palette interprets the ivory and madder, drab and carmine, and Pompeian red and salmon combinations in Sanzo Wada’s A Dictionary of Color Combinations (50, 35 and 71).

Paper and page share one colour. Headings use ink. Lac marks actions and selections, sandal explains, plum marks private content and ember warns. Always pair state with words or an icon. Use the strong border for an input edge and a distinct focus indicator. Body text and placeholders need at least 4.5:1 contrast.

## Typography

- Use the locally hosted fonts from `public/fonts`.

- **Geist:** UI, structure, navigation, buttons, labels, captions, metadata, choice cards, privacy controls, progress text, and product chrome.
- **Source Serif 4:** reflective prompts, question text, answer fields, generated manual prose, artifact reading surfaces, editorial hooks, and human/authored text.
- **Geist Mono:** technical/privacy microcopy only: URL hashes, timestamps, export metadata, and local-only technical details.
- **Banned:** Inter, generic system-only typography for branded surfaces, remote font imports, and undeclared font weights.
- **Geist weights available:** variable 100-900 plus static files.
- **Source Serif 4 weights available:** variable roman and italic.
- **Geist Mono weights available:** variable 100-900 plus static files.
- **Letter spacing:** keep at `0` for most text. Prefer sentence case for all metadata.

### Canonical Type Classes

Read the frontmatter and src/index.css for the responsive scale. Use type-artifact-title, type-artifact-heading and type-artifact-prose for the document. Use type-question-builder and type-answer-field for reflection. Use type-ui-label, type-choice, type-body, type-caption and type-meta for controls and explanation. Use sentence case. Keep italics for the wordmark or a brief opening.

## Layout

### Page Shells

Use reading-column for a single 38rem reading measure with a shared left edge. Apply reader-gutter once around it. Keep 20px margins at 320px and 24px at 390px. Let content wrap and use ordinary page scrolling. Controls can sit alongside only when the document has at least 35rem available. Preserve 44px interactive targets and visible focus.

### Spacing Cadence

Parichay uses semantic spacing tokens based on a 4px scale, available in CSS variables and Tailwind extensions (`p-space-md`, `gap-space-xl`).

- `--space-xs`: 0.25rem (4px)
- `--space-sm`: 0.5rem (8px)
- `--space-md`: 0.75rem (12px)
- `--space-lg`: 1rem (16px)
- `--space-xl`: 1.5rem (24px)
- `--space-2xl`: 2rem (32px)
- `--space-3xl`: 3rem (48px)
- `--space-4xl`: 4rem (64px)
- `--space-5xl`: 6rem (96px)

Preferred repeatable values:

- **Inline page padding:** `px-6`; header may use `px-3 sm:px-6`.
- **Panel padding:** `p-4`, `p-5`, `p-6`, `p-8`.
- **Artifact padding:** `p-8 md:p-14 lg:p-16` for document canvas; `p-7 md:p-9` or `p-8 md:p-12` for artifact callouts.
- **Major vertical rhythm:** `space-y-8`, `space-y-12`, `space-y-16`, `space-y-20`.
- **Macro-whitespace:** `py-24`, `py-32`, `py-40` for major section pacing to enforce an unhurried, editorial reading rhythm.
- **Control gaps:** `gap-2`, `gap-3`, `gap-4`.
- **Grid gaps:** `gap-3` for choices, `gap-8 md:gap-16` for artifact sections, `gap-12` for main two-column layouts.

### Responsive Rules

- All multi-column layouts must collapse to one column below `lg` unless the current component already uses a proven `sm:grid-cols-2` choice layout.
- No horizontal scrolling on mobile.
- Controls wrap instead of shrinking below 44px height.
- Sticky sidebars are desktop-only and must not cover content.
- Use `min-h-[100dvh]`, not `h-screen`.

## Elevation & Depth

Parichay uses modest rectangular geometry. The design may be soft, but it must not become pill-shaped or bubbly.

Use one continuous paper surface. Separate sections with space. Use modest rectangular corners on controls, quiet 1px boundaries for fields and a single raised surface for menus. Keep the manual free of borders, shadows, mats and inner scroll areas.

## Components

### Buttons

Use `SoftButton` for standard action buttons.

- **Shape:** `rounded-md`, never pill.
- **Base:** inline-flex, centered, `gap-2`, `font-medium`, visible focus ring.
- **Minimum heights:** small `min-h-11`, medium `min-h-12`, large `min-h-12`.
- **Primary:** `bg-parichay-accent text-parichay-on-accent hover:bg-parichay-accent-dark`.
- **Secondary:** `bg-parichay-control border border-parichay-border text-parichay-text hover:bg-parichay-control-hover`.
- **Ghost:** transparent, muted text, warm hover surface.
- **Danger:** `bg-parichay-danger-soft text-parichay-danger border border-parichay-danger/25`.
- **Motion:** use a brief colour change with stable positioning.

One primary action per area. Secondary actions should be visually quieter and never compete with export/share actions.

### Icon Buttons

- Use Phosphor icons only.
- Minimum target: `min-h-11 min-w-11`.
- Use `weight="light"` by default, `fill` only for selected visibility state.
- Icons must support text, not replace clarity unless the accessible label is explicit.

### Segmented Controls

Use the shared recipe visible in storage mode, builder view selector, public/private preview, and visibility toggles.

- **Outer rail:** `flex bg-parichay-control-selected p-1 rounded-sm w-fit border border-parichay-border`.
- **Button:** `type-ui-label min-h-11 px-4 py-1.5 rounded-sm`.
- **Selected:** `bg-parichay-control text-parichay-text shadow-sm`.
- **Unselected:** `text-parichay-muted hover:bg-parichay-control-hover hover:text-parichay-text`.
- **Semantics:** use `aria-pressed` for toggle buttons and `aria-current` for current step where appropriate.

### Visibility Controls

Visibility is a core privacy affordance, not decoration.

- Builder controls may say `Share`, `Private`, and `Hide`.
- Explanatory copy should use `included`, `private`, and `omitted`.
- Pair each state with icon and text:
  - `Share` / included: Eye.
  - `Private`: LockKey.
  - `Hide` / omitted: EyeSlash.
- Never rely on color alone.
- Private answers must stay local.
- Hidden/omitted answers must never appear in preview, shared URLs, QR codes, public export, or public artifact views.

### Cards, Panels, And Document Surfaces

Use cards only for choices, repeated items, modals/menus, and genuinely framed tools.

- **Main panels:** `rounded-lg border border-parichay-border bg-parichay-surface p-4 md:p-6`.
- Keep documents on the page without decorative panels.
- **Choice cards:** `min-h-24 rounded-sm border p-4 text-left`.
- **Info cards:** `rounded-md border border-parichay-border bg-parichay-surface px-6 py-7`.
- **Avoid:** nested cards unless the inner surface is a real document/artifact inside a studio shell. Never create decorative card soup.

### Tags, Chips, And Small Choices

Use small rectangular controls, not pills.

- **Base:** `type-caption min-h-11 rounded-sm border px-3 py-1.5`.
- **Selected:** `border-parichay-accent bg-parichay-accent-soft text-parichay-accent-dark`.
- **Unselected:** `border-parichay-paper-border bg-parichay-paper-muted text-parichay-text hover:border-parichay-border-strong`.
- **Metadata badges:** use `type-meta` only when uppercase scan behavior is useful.

### Inputs And Writing Areas

Inputs should feel like writing on warm paper.

- **Main text input:** `type-answer-field`, warm background, clear field boundary, lac focus.
- **Textarea:** `type-answer-field bg-parichay-paper border border-parichay-paper-border rounded-sm p-6`.
- **Optional note textarea:** `type-body bg-parichay-paper-muted border border-parichay-paper-border rounded-sm p-4`.
- **Placeholder:** `placeholder:text-parichay-muted/50` or `/60`.
- **Focus:** lac border plus visible tokenized focus ring.
- **Resize:** textareas should not introduce uncontrolled layout jumps.

### Select And Multi-Select Options

- Use button groups, not native selects, when the options are short and meaningful.
- Layout: `grid gap-3`, one column on mobile, two columns only from tablet/desktop when each card can keep a readable measure.
- Option button: `min-h-16 md:min-h-20 px-4 md:px-5 py-3 md:py-4 rounded-sm text-left text-base font-semibold leading-snug`.
- Selected state must use lac border and soft lac background.
- Use `role="group"` with `aria-labelledby` and `aria-describedby` where applicable.

### Progress And Step Navigation

- Progress rail: `h-1.5 rounded-[3px] bg-parichay-surface-soft`.
- Progress fill: `bg-parichay-accent`, animated via transform/scale only.
- Focused question pages use the section label, question count, and progress rail only.
- Do not add bottom dot rails or shortcut bars to the focused question flow.

### Focused Question Pages

- The visible hierarchy is question, answer choices, quiet escape actions, and one primary next action.
- Keep active prompts on `type-question-builder`; do not use landing/display scale inside the builder.
- Before an answer exists, hide optional nuance and the full visibility control. A small privacy reassurance may say: "Privacy can be changed before sharing."
- After an answer exists, show `Add nuance` as a text action and `Visibility: Share/Private/Hide · Change` as a collapsed row.
- Reveal the full Share/Private/Hide segmented control only after the user chooses Change.
- Put the visibility explanation behind a disclosure. Use included/private/omitted language in explanatory copy.
- Escape actions such as "None of these fit" and "I am not ready to answer this" are text actions, not answer cards.
- Skip is a quiet text action. Continue or Review intro is the only strong action in the question footer.
- The builder top navigation should be quiet: back to hub on the left, optional preview/manual return on the right, no Draft/Artifact segmented selector while answering.

### Header And Footer

Use real links, a quiet page-coloured footer and accessible navigation. The shared page has a compact brand and theme/menu row aligned with the document. Put shared actions after the prose.

### Artifact Studio And Manual Preview

Use ManualPreview for all readings. Keep a single column with 16px between paragraphs and 32px before each section. Render a page title for a recipient and a subordinate heading inside previews. Preserve approved content, private markers and the link-safe selection. Put context after the personal sections. Never render hidden answers into the manual.

### Share And Export Controls

- Export/save is a primary lac action.
- Print, QR, and copy actions are secondary unless they are the only action in the area.
- Share link panels in Memory Mode must create a link only after a deliberate user action.
- Long URL warnings use sandal/warning tokens, not generic yellow.
- QR panels use paper surfaces and restrained borders.

## Iconography & Brand Mark

- Use `@phosphor-icons/react` for all product UI icons.
- Default icon size: 16-24px depending on context.
- Default weight: `light`.
- Selected state may use `fill` where it improves comprehension.
- Brand mark uses the PenNib icon inside a smoked-lac rectangular tile.
- Do not use Lucide, Solar, emoji, leaf marks, botanical marks, generic sparkly AI motifs, or wellness symbols.

## Motion & Interaction

Motion should clarify state and make the interface feel responsive. It should never entertain at the expense of privacy or calm.

- **Small interactions:** 150-250ms.
- **Screen transitions:** 300-500ms only when the change benefits orientation.
- **Default easing:** `var(--ease-out-expo)` for standard transitions. Use a cinematic `cubic-bezier(0.32,0.72,0,1)` for heavy, staggered entry cascades (like `parichay-enter`).
- **Allowed animation properties:** transform and opacity.
- **Avoid:** animating width, height, top, left, or expensive layout properties.
- **Reduced motion:** respect `prefers-reduced-motion`; animations collapse to near-zero duration.
- Use stable colour and focus feedback. Respect reduced motion for navigation and scrolling.

No bouncing chevrons, scroll hints, decorative loops, confetti, gamified progress, or perpetual attention-grabbing motion.

## Privacy & Visibility Rules

Privacy is product architecture and design language.

- **Client-side only:** no backend, database, accounts, server persistence, or analytics unless explicitly requested.
- **Memory Mode:** answers stay in React memory only.
- **URL Mode:** compressed state may live in `#s=<compressed-state>`.
- **Shared URL rule:** only Share/included answers may enter shared URLs.
- **Private rule:** private answers stay local and must never enter shared URLs or public exports.
- **Hide/Omitted rule:** hidden answers are omitted from preview, share, export, QR, and public artifact output.

Canonical language:

- Use `Share`, `Private`, `Hide` for direct controls.
- Use `included`, `private`, `omitted` in explanatory copy.
- Prefer "Nothing is stored. Nothing is uploaded. You choose what leaves the page."
- Prefer "Your intro will start taking shape here." for empty artifact states.
- Avoid technical privacy explanations when a clear human sentence will do.

## Voice & Copy

The voice is calm, precise, warm, and non-judgmental. It should feel like a careful manual, not advice, coaching, therapy, or AI analysis.

- Speak plainly about consequences: what is included, what stays private, what is omitted.
- Use trust-first language without overpromising.
- Keep labels short and exact.
- Remove copy that repeats the heading.
- Avoid manipulative urgency, hype, and fake certainty.
- Avoid AI cliches: "elevate", "seamless", "unlock", "unleash", "next-gen", "revolutionize".
- No emojis.

## Do's and Don'ts

- No Inter.
- No Lucide icons.
- No botanical green, sage green, leaf marks, green success states, or wellness-app motifs.
- No neon colors.
- No glassmorphism, blurred glass cards, gradient border shells, or heavy shadows.
- No loud gradients or gradient text.
- No pill buttons.
- No dashboard aesthetic, metric cards, dense admin panels, or generic SaaS composition.
- No chatbot framing or AI-tool framing.
- No generic 3-card marketing rows unless they are true repeated choices and follow Parichay card rules.
- No nested cards except a document artifact inside a studio shell.
- No pure black.
- No raw hardcoded brand colors in components.
- No oversized hero typography inside compact panels.
- No decorative blobs, orbs, bokeh, confetti, or scroll arrows.
- No hidden focus states or touch targets below 44px for interactive controls.

## QA Checklist

Before calling a design pass complete, verify:

- No Lucide imports remain.
- No Inter usage remains.
- No botanical green, sage naming, green success state, leaf identity, neon color, emojis, pill buttons, glass cards, or heavy gradients remain.
- All new colors use semantic Parichay tokens.
- Light and dark token values are tuned as separate emotional spaces.
- The landing feels like a document studio, not a marketing template.
- The builder feels private, calm, and non-judgmental.
- The Artifact Studio feels like the reward and is worth saving or sending.
- Buttons, links, chips, and segmented controls have 44px minimum targets.
- Focus rings are visible and high contrast.
- Shared URLs include only Share/included answers.
- Private answers never appear in shared URLs.
- Hidden/omitted answers never appear in preview, share, QR, or export.
- Motion respects `prefers-reduced-motion`.
