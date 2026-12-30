# Parichay Design System

## Core Aesthetic

A warm, calm, human-centric product system avoiding clinical lines, generic AI styling, and clutter. It feels like a premium private document studio: clear controls around a useful manual artifact.

Brand-level rules live in `docs/brand/`.

## Design Tokens

### Colors

Use the semantic roles in [the design map](../DESIGN.md). In `src/index.css`, `--parichay-page` sets the background and `--parichay-text` and `--parichay-text-muted` set the ink. Use `--parichay-border-strong` for input boundaries and `--parichay-focus` for keyboard focus. Reserve `--parichay-control-selected` for selection.

### Typography

- Primary Sans (`font-sans`): `Geist`, self-hosted from `public/fonts/Geist.woff2`.
- Display/Serif (`font-display`, `font-serif`, `font-editor`): `Source Serif 4`, self-hosted from `public/fonts/SourceSerif4Variable-Roman.otf.woff2` and `SourceSerif4Variable-Italic.otf.woff2`.
- Technical Mono (`font-mono`): `Geist Mono`, self-hosted from `public/fonts/GeistMono.woff2`.
- Use Geist for product controls, labels, dense UI, navigation, progress, metadata, and structure.
- Use Source Serif 4 for reflective prompts, answer fields, artifact titles, and manual prose.
- Use Geist Mono only for technical/privacy microcopy such as URL hashes, timestamps, export metadata, and local-only technical details.

### Spacing and layout

At a 16px root, allow 8–12px within a group, 16px between paragraphs and 24–48px between sections. Apply `reader-gutter` once. Group content with alignment and space on the same paper.

At 65rem of available width the builder places progress and the postbox beside the question. Below that, progress moves above the question and the illustration yields its space. Review pairs format choices with answer controls from 54rem. Keep Send controls above the document and offer a return link after long shareable intros.

### Interaction Standards

- **Motion** Keep control feedback brief (150–200ms) and respect reduced motion.
- **Controls:** Scale inputs, choice rows and segmented buttons should expose selected state semantically.
- **Targets:** Touch and navigation controls are at least 44px in their interactive dimension.
- Keep boundaries on writing fields. Use checks or native indicators for selected choices and lac text with an arrow for forward actions.
- The header shows one button named for the destination theme. Follow the system until the user picks a theme.
- **Focus:** Focus indicators must stay visible and high contrast.

## Component Standards

### Setup and answer choices

An audience button goes directly to the next question. Use radio groups for intent and depth and checkboxes for multiple answers. Make the entire label tappable. Keep checked indicators and keyboard focus visible in both themes.

### Visibility Controls

Use icon plus text to state exactly what will be included, private, or omitted. Selected state must be exposed semantically, not only visually.

### Storage Mode Controls

Explain the difference between copying a link and switching to URL Mode. Follow [the product privacy rules](../PRODUCT.md#capabilities-and-constraints) for links, private copies and full draft backups.

### Artifact Canvas

Use the same letter layout for the sample, Preview, Send and recipient. Below 62rem of available width, stack section headings over prose in a column up to 41rem wide. With more room, align headings in the left margin and set the prose in the remaining 68% of a 63rem spread. Give the opening sentence a larger size. Keep that hierarchy when headings move above paragraphs in images and print.

## Clutter Rules

- One primary action per area.
- Avoid nested cards.
- Avoid repeated identical card grids.
- Avoid gradient text, decorative blobs, glass panels, and metric blocks.
- Use color for action, state, and trust, not empty decoration.

## Voice

Calm, clear, warm, non-judgmental. Not clinical, not manipulative, not gamified.

Use "Your manual will start taking shape here." instead of "No data generated."

Use "Your Story, Always Ready." only in title, meta, and social preview contexts.
