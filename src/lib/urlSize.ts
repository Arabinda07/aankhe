/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function getURLSizeCategory(url: string) {
  const bytes = new TextEncoder().encode(url).length;
  // Version 40 at error correction level M holds at most 2,331 bytes.
  if (bytes > 2331) return "excessive";
  return bytes > 2000 ? "long" : "safe";
}
