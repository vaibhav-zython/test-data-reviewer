import type { DirectoryBookmark } from "../types";

const LAST_INDEX_KEY = "tdr:lastIndex";
const DIR_BOOKMARK_KEY = (kind: "input" | "output") => `tdr:dir:${kind}`;

const isBrowser = typeof window !== "undefined" && typeof localStorage !== "undefined";

export function getLastIndex(): number {
  if (!isBrowser) return 0;
  const raw = localStorage.getItem(LAST_INDEX_KEY);
  const value = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export function setLastIndex(index: number): void {
  if (!isBrowser) return;
  localStorage.setItem(LAST_INDEX_KEY, String(index));
}

export function storeDirectoryBookmark(kind: "input" | "output", bookmark: DirectoryBookmark | null): void {
  if (!isBrowser) return;
  if (!bookmark) {
    localStorage.removeItem(DIR_BOOKMARK_KEY(kind));
    return;
  }
  localStorage.setItem(DIR_BOOKMARK_KEY(kind), JSON.stringify(bookmark));
}

export function getDirectoryBookmark(kind: "input" | "output"): DirectoryBookmark | null {
  if (!isBrowser) return null;
  const raw = localStorage.getItem(DIR_BOOKMARK_KEY(kind));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DirectoryBookmark;
  } catch (error) {
    console.warn("Failed to parse directory bookmark", error);
    return null;
  }
}
