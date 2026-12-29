/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LZString from "lz-string";
import { ManualState } from "./schemaTypes";
import { createShareSafeState } from "./visibilityPolicy";
import { parseManualState } from "./parseManualState";

export function encodeState(state: ManualState): string {
  try {
    const json = JSON.stringify(createShareSafeState(state));
    return LZString.compressToEncodedURIComponent(json);
  } catch (e) {
    console.error("Failed to encode state:", e);
    return "";
  }
}

export function decodeState(encoded: string): ManualState | null {
  try {
    if (encoded.length > 65536 || !/^[A-Za-z0-9+$-]+$/.test(encoded)) return null;
    const decompressed = LZString.decompressFromEncodedURIComponent(encoded);
    if (!decompressed) return null;
    const parsed = parseManualState(JSON.parse(decompressed));
    return parsed && createShareSafeState(parsed);
  } catch {
    return null;
  }
}

export function writeStateToHash(state: ManualState) {
  const encoded = encodeState(state);
  if (!encoded || encoded.length > 65536) throw new Error("Could not sync this link");
  const hash = `#s=${encoded}`;
  if (window.location.hash === hash) return;
  window.history.replaceState(window.history.state, "", hash);
  if (window.location.hash !== hash) throw new Error("Browser ignored the address change");
}

export function clearStateFromHash() {
  if (!window.location.hash.startsWith("#s=")) return true;
  try {
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    return !window.location.hash.startsWith("#s=");
  } catch {
    // A browser history quota can block both the original write and cleanup.
    return false;
  }
}

export function generateSharedUrl(state: ManualState): string {
  const encoded = encodeState(state);
  if (!encoded || encoded.length > 65536) return "";
  return window.location.origin + window.location.pathname + `#s=${encoded}`;
}
