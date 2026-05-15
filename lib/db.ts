import type { ClothingItem } from "@/types/clothing";
import type { OutfitResult } from "@/types/outfit";

export const storageKeys = {
  closet: "outfit-ai:closet",
  results: "outfit-ai:results"
};

export function readCloset(): ClothingItem[] {
  if (typeof window === "undefined") return [];
  return readJson<ClothingItem[]>(storageKeys.closet, []);
}

export function saveCloset(items: ClothingItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKeys.closet, JSON.stringify(items));
}

export function readResults(): OutfitResult[] {
  if (typeof window === "undefined") return [];
  return readJson<OutfitResult[]>(storageKeys.results, []);
}

export function saveResult(result: OutfitResult) {
  if (typeof window === "undefined") return;
  const next = [result, ...readResults().filter((item) => item.id !== result.id)].slice(0, 12);
  window.localStorage.setItem(storageKeys.results, JSON.stringify(next));
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}
