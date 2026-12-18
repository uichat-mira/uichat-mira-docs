// React's use() needs the same promise while a navigation is pending.
// Browsers may cache a failed module fetch. Let readers reload the actual
// document instead of repeatedly requesting a broken chunk in this page.
let reading: Promise<typeof import("../Reading") | null> | undefined;

export function loadReading() {
  return reading ??= import("../Reading").catch(() => null);
}
