import type { ComposedManual, ModeId } from "./schemaTypes";

export function shareMessageForMode(mode: ModeId): string {
  if (mode === "work") return "Here’s a note about working with me.";
  if (mode === "talk") return "I wrote this down so I could say it more clearly.";
  if (mode === "us") return "I wrote this for us. I’d like to know how you see it too.";
  return "This was easier to write than to say.";
}

export function sharedText(manual: ComposedManual) {
  return [manual.title, ...manual.sections.map(section =>
    [section.title, ...section.details.map(detail => detail.text)].join("\n")),
    ...manual.recognitionSummaries].join("\n\n");
}
