# Parichay Brand Design

## Design Position

Parichay is a warm private manual studio. It should feel calm, practical, and carefully made: sealed letters, sandal paper, smoked lac, rosewood ink, private manuals, and precise controls.

The brand is related to Reflections through restraint and privacy, but Parichay is more structured and artifact-led. Do not copy Reflections' botanical green brand, leaf identity, tone names, layouts, copy, icons, or motifs.

## Scene

A person is writing sensitive context at a desk, likely before a work conversation, care conversation, repair conversation, or handoff. They need clarity, privacy, and a useful document more than atmosphere.

Use warm paper in light mode and warm charcoal at night. Preserve readable contrast in both.

## Color Strategy

Use a restrained product palette built from semantic tokens.

- Warm paper backgrounds.
- Soft tinted surfaces.
- Deep warm ink for text.
- Smoked lac for primary actions and selected states.
- Sandal for warmth, guidance, and explanation.
- Plum/private and hidden tokens for privacy state distinctions.
- Ember/danger for destructive, reset, warning, or caution states.

Color should guide action, state, and hierarchy. It should not decorate empty space.

## Token Roles

Use the semantic roles in [the design map](../../DESIGN.md). In `src/index.css`, `--parichay-page` sets the background and `--parichay-text` and `--parichay-text-muted` set the ink. Use `--parichay-border-strong` for input boundaries and `--parichay-focus` for keyboard focus. Reserve `--parichay-control-selected` for selection.

## Typography

Geist is the product face. Source Serif 4 is the editorial/manual face. Geist Mono is reserved for technical/privacy microcopy.

Use Geist for task surfaces and Source Serif 4 for moments where the manual should feel composed. Avoid Source Serif 4 in small controls, dense labels, or data-like status rows. Avoid Geist Mono except for URL hashes, timestamps, export metadata, and local-only technical details.

## Components

- Setup opens with four direct audience choices. Follow with one question each for intent and depth.
- Visibility controls pair text, icon, selected state, and screen-reader state.
- Storage mode controls must name what happens to the user's answers.
- Artifact surfaces should feel like a document, not a dashboard.
- Navigation and footer items must be real links or clearly non-interactive text.
- Footer links wrap horizontally at all widths on the page background.
- The question builder should feel like a focused writing surface, not a configuration panel.
- Use `type-question-builder` for active builder prompts. Use Source Serif 4 roman at a restrained scale and readable measure.
- Before an answer exists, show the question, answer controls, quiet escape actions, and a short privacy reassurance only.
- Show the current visibility and its consequence beside the answer. Keep the choices collapsed until requested. Optional notes inherit the answer’s visibility.
- Visibility controls may say Share, Private, and Hide. Explanation copy should say included, private, and omitted.
- Do not show Draft/Artifact segmented navigation on the focused question screen; use quiet preview/manual-return links instead.
- Do not add bottom progress dots or question shortcut rails to the focused question flow.

## Clutter Rules

- One primary action per area.
- Remove copy that repeats the heading.
- Prefer inline explanation to extra panels.
- Place choices directly on the page. Keep borders for writing areas and visible focus outlines for keyboard navigation.
- Do not add decorative metrics, badges, blobs, gradient text, or glassmorphism.
- Secondary question controls should not compete with answer choices.
- Escape actions and skip actions are text buttons, not boxed cards.
- Keep the full comparison of visibility options inside the disclosure.

## Motion

Use motion only for state changes, reveals, and feedback. Keep transitions between 150 and 250ms for controls, and respect `prefers-reduced-motion`.

## Accessibility

Design for WCAG AA contrast, visible focus, named controls, semantic landmarks, reduced motion, keyboard access, and 44px touch targets.
