import assert from "node:assert/strict";
import test from "node:test";
import { shareMessageForMode, sharePayload, whatsappShareUrl } from "./shareActions.ts";

test("personal modes use the easier-to-write line and work stays practical", () => {
  assert.equal(shareMessageForMode("me"), "This was easier to write than to say.");
  assert.equal(shareMessageForMode("work"), "Here’s a note about working with me.");
});

test("WhatsApp links encode the message and shared URL", () => {
  const url = "https://parichay.test/manual/me#s=abc";
  const href = whatsappShareUrl("me", url);
  assert.match(href, /^https:\/\/wa\.me\/\?text=/);
  assert.equal(decodeURIComponent(href.slice("https://wa.me/?text=".length)), sharePayload("me", url).combined);
});
