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
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "clamp(2.125rem, 4vw, 2.5rem)"
    fontWeight: 500
    lineHeight: 1.12
    fontStyle: italic
  page-title:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", Georgia, serif'
    fontSize: "clamp(1.75rem, 3vw, 2.125rem)"
    fontWeight: 500
    lineHeight: 1.2
  reading-heading:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", Georgia, serif'
    fontSize: "clamp(1.1875rem, 2vw, 1.3125rem)"
    fontWeight: 550
    lineHeight: 1.35
  info-title:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", Georgia, serif'
    fontSize: "clamp(2.25rem, 4vw, 3.75rem)"
    fontWeight: 500
    lineHeight: 1.2
  info-heading:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", Georgia, serif'
    fontSize: "1.45rem"
    fontWeight: 480
    lineHeight: 1.35
  wordmark:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "clamp(1.65rem, 4.5vw, 2.05rem)"
    fontWeight: 450
    fontStyle: italic
    lineHeight: 1
  artifact-title:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "clamp(2rem, 4vw, 3.85rem)"
    fontWeight: 420
    lineHeight: 1.1
  png-title:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", Georgia, serif'
    fontSize: "44px"
    fontWeight: 420
    lineHeight: 1.1
  png-opening:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", Georgia, serif'
    fontSize: "28px"
    fontWeight: 410
    lineHeight: 1.27
  question-builder:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "clamp(1.95rem, 3.4vw, 3.25rem)"
    fontWeight: 420
    lineHeight: 1.1
  answer-field:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.6
  artifact-prose:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "clamp(1.125rem, 2.3vw, 1.285rem)"
    fontWeight: 400
    lineHeight: 1.58
  body:
    fontFamily: 'Geist, "Geist Fallback", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  ui-label:
    fontFamily: 'Geist, "Geist Fallback", system-ui, sans-serif'
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.45
  caption:
    fontFamily: 'Geist, "Geist Fallback", system-ui, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  technical:
    fontFamily: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
components:
  button-primary:
    backgroundColor: "{colors.page}"
    textColor: "{colors.accent}"
    padding: "8px 0"
  button-primary-hover:
    backgroundColor: "{colors.page}"
    textColor: "{colors.accent-hover}"
    padding: "8px 0"
  button-secondary:
    backgroundColor: "{colors.page}"
    textColor: "{colors.text}"
    padding: "8px 0"
  button-secondary-hover:
    backgroundColor: "{colors.page}"
    textColor: "{colors.accent}"
    padding: "8px 0"
  button-danger:
    backgroundColor: "{colors.page}"
    textColor: "{colors.danger}"
    padding: "8px 0"
---

# Parichay Design System

<!-- impeccable:design-map -->
Name: Parichay
Colors: page #FBF8F1, ink #2B2423, secondary #665D58, smoked lac #862F39. Night uses #1E1B1C, #F6F0E6, #C7BEB6 and #E8A09D respectively.
Fonts: Geist for interface text and Source Serif 4 for personal writing.
Geist Fallback and Source Serif 4 Fallback use local fonts with adjusted metrics during loading. Reserve Geist Mono for technical details such as URL fragments and export metadata.
At a 16px root the opening sentence runs from 32 to 68px. Manual titles use 32–62px, prompts 31–52px, prose 18–21px, answer fields 20px, labels 15px and captions 14px.

## Reading layout

- Give the opening sentence the largest type, with the personal request in italic lac. Follow it with four direct audience choices.
- Use one reader-gutter. Keep the document up to 63rem wide, with metadata and italic headings in the left margin. Below 62rem of available width, stack the headings and cap the column at 41rem.
- Keep the first answer prominent in the sample, preview, recipient view, images and print. Preserve visibility filtering across all formats.
- Use ink for headings and lac for interaction. Keep form boundaries, checked indicators and visible keyboard focus.
- src/index.css defines live values in both themes. Use it for current values and docs/design_system.md for component guidance.
Don't:
- Do not use hero-scale type inside cards, sidebars, chips, buttons, or compact panels.
- Do not use thick decorative strokes or gradient border shells.
- Do not add bottom dot rails or shortcut bars to the focused question flow.
- Do not use Lucide, Solar, emoji, leaf marks, botanical marks, generic sparkly AI motifs, or wellness symbols.
Components (6): Buttons, Icon Buttons, Audience Choices, Visibility Controls, Focused Question Pages, Header And Footer
Map: src/index.css
Map: public/fonts
Full: .impeccable/design-full.md (original reference before compaction)
