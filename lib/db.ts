import type { ClothingItem } from "@/types/clothing";
import type { BodyProfile } from "@/types/body";
import type { InspirationPost } from "@/types/inspiration";
import type { OutfitResult } from "@/types/outfit";

export const storageKeys = {
  closet: "outfit-ai:closet",
  inspirations: "outfit-ai:inspirations",
  bodyProfile: "outfit-ai:body-profile",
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

export function readInspirations(): InspirationPost[] {
  if (typeof window === "undefined") return [];
  return readJson<InspirationPost[]>(storageKeys.inspirations, []);
}

export function saveInspirations(items: InspirationPost[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKeys.inspirations, JSON.stringify(items));
}

export function readBodyProfile(): BodyProfile | null {
  if (typeof window === "undefined") return null;
  return readJson<BodyProfile | null>(storageKeys.bodyProfile, null);
}

export function saveBodyProfile(profile: BodyProfile) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKeys.bodyProfile, JSON.stringify(profile));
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
