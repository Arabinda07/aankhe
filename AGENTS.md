# Parichay Coding Agent Instructions

Parichay is a sister site to Reflections, not a clone. Preserve Reflections' calm editorial rhythm, warm light/dark tuning, semantic tokens, generous whitespace, restrained motion, soft borders, artifact-first payoff, and trust-first language. Do not copy its botanical green brand, leaf identity, tone names, layouts, copy, icons, or motifs.

## Brand

Parichay's identity is **Smoked Lac + Sandal Paper**. It should feel like sealed letters, warm paper, rosewood ink, private manuals, high-end stationery, quiet intimacy, and emotional precision. It must not feel like a wellness app, green journaling app, SaaS dashboard, AI tool, HR assessment, chatbot, or therapy replacement.

Use Geist for UI, structure, navigation, buttons, labels, captions, metadata, choice cards, privacy controls, progress text, and product chrome. Use Source Serif 4 for reflective prompts, question text, answer fields, generated manual prose, artifact reading surfaces, editorial hooks, and human/authored text. Use Geist Mono only for technical/privacy microcopy such as URL hashes, timestamps, export metadata, and local-only technical details.

## Non-Negotiables

- Client-side only: no backend, database, accounts, server persistence, or analytics unless explicitly requested.
- No botanical green, sage green, leaf marks, green success states, neon color, glassmorphism, heavy shadows, loud gradients, emojis, pill buttons, or dashboard aesthetic.
- Use semantic design tokens, warm paper surfaces, soft 1px borders, modest rectangular radii, and generous whitespace.
- Use Phosphor icons for product UI.
- Preserve visibility rules: Share answers may leave the page; Private answers stay local; Hide answers are omitted.
- Controls may say `Share`, `Private`, and `Hide`. Explanatory copy should prefer `included`, `private`, and `omitted`.

## Color System

Use CSS variables and Tailwind theme mappings.

Primary roles:

- `page`, `surface`, `surface-raised`, `surface-muted`
- `text`, `text-muted`, `text-soft`
- `border`, `border-strong`
- `accent` / lac for primary action and selected state
- `sandal` for warmth, guidance, and explanation
- `plum` / `private` for privacy and depth
- `hidden` for omitted state
- `danger` / ember for destructive or caution states

Surface tone meanings:

- `paper`: document and artifact surfaces
- `veil`: privacy and boundaries
- `dusk`: reflective preview and composed insight
- `sandal`: guidance and warm helper text
- `lac`: primary brand, selected state, export/share action
- `ember`: reset, warnings, destructive actions

## Product Essence

Parichay is a private personal manual studio with the tagline:

> Your Story, Always Ready.

The product turns answers into a beautiful, shareable manual. The final artifact is the reward. Users should feel understood, safe, unhurried, and in control.

## Layout and Component Rules

- Landing should feel like a document studio, not a marketing template.
- Use centered reading columns, generous margins, warm page backgrounds, restrained panels, and editorial rhythm.
- Avoid dense dashboards, card soup, cramped forms, unnecessary sidebars, and nested cards.
- Buttons are rectangular with modest radii. Primary buttons use lac, secondary buttons use warm surface and 1px border.
- Inputs should feel like writing areas: warm paper background, soft border, readable type, calm lac focus state.
- The Artifact Studio must feel like a finished personal document, not a raw Q&A summary.

## Privacy Promise

The sacred promise:

> Nothing is stored. Nothing is uploaded. You choose what leaves the page.

Memory Mode keeps answers only in React memory. URL Mode may store compressed state in `#s=<compressed-state>`, but only Share answers may enter the shared URL. Private and Hide answers must never enter shared URLs or public exports.

## QA Checklist

`npm run lint` and `npm test` must pass. The tests cover icons, fonts, emojis, green palette, hex colours and what each visibility setting lets out (`src/lib/brandPolicy.test.ts`, `src/lib/visibilityPolicy.test.ts`).

Before calling a design pass complete, verify by eye:

- No pill buttons, glass cards, or heavy gradients.
- The landing feels calm and editorial.
- The builder feels private and non-judgmental.
- The Artifact Studio feels worth saving or sending.
- Light and dark token values are tuned as separate emotional spaces.
