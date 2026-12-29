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
  wordmark:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "clamp(1.75rem, 2.2vw, 1.875rem)"
    fontWeight: 450
    fontStyle: italic
    lineHeight: 1
  artifact-title:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "clamp(1.75rem, 3vw, 2.125rem)"
    fontWeight: 500
    lineHeight: 1.2
  question-builder:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "clamp(1.5rem, 3vw, 1.75rem)"
    fontWeight: 400
    lineHeight: 1.3
  answer-field:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  artifact-prose:
    fontFamily: '"Source Serif 4", "Source Serif 4 Fallback", "Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Georgia, serif'
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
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
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "4px"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.on-accent}"
    rounded: "4px"
    padding: "12px 24px"
  button-secondary:
    backgroundColor: "{colors.control}"
    textColor: "{colors.text}"
    rounded: "4px"
    padding: "12px 24px"
  button-secondary-hover:
    backgroundColor: "{colors.control-hover}"
    textColor: "{colors.text}"
    rounded: "4px"
    padding: "12px 24px"
  button-danger:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    rounded: "4px"
    padding: "12px 24px"
---

# Parichay Design System

<!-- impeccable:design-map -->
Name: Parichay
Colors: page #FBF8F1, ink #2B2423, secondary #665D58, smoked lac #862F39. Night uses #1E1B1C, #F6F0E6, #C7BEB6 and #E8A09D respectively.
Fonts: Geist for interface text and Source Serif 4 for personal writing.
Geist Fallback and Source Serif 4 Fallback use local fonts with adjusted metrics during loading. Reserve Geist Mono for technical details such as URL fragments and export metadata.
Type sizes: italic landing title 34–40px, manual title 28–34px, question 24–28px, section 19–21px, prose and answer fields 18px, body and choices 16px, UI labels 15px, caption 14px at a 16px root.
Reading layout:
- Use the reading-column class for a centered column up to 38rem wide. Apply reader-gutter once outside it for min(6.25vw, 1.5rem) on each side. Section headings sit above paragraphs on the same left edge.
- Keep the document on the page, with 1rem between paragraphs and 2rem before each section. No frames, ornamental rules, internal scroll or sticky section labels.
- Put the first composed answer before context and actions. Preserve visibility filtering and the approved export copy.
- Use ink for headings and lac for interaction. Keep form boundaries, checked indicators and visible keyboard focus.
- src/index.css defines live values in both themes. Use it for current values and docs/design_system.md for component guidance.
Don't:
- Do not use hero-scale type inside cards, sidebars, chips, buttons, or compact panels.
- Do not use thick decorative strokes or gradient border shells.
- Do not add bottom dot rails or shortcut bars to the focused question flow.
- Do not use Lucide, Solar, emoji, leaf marks, botanical marks, generic sparkly AI motifs, or wellness symbols.
Components (6): Buttons, Icon Buttons, Segmented Controls, Visibility Controls, Focused Question Pages, Header And Footer
Map: src/index.css
Map: public/fonts
Full: .impeccable/design-full.md (original reference before compaction)
