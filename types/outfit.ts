import type { ClothingItem } from "./clothing";
import type { WeatherInput } from "./weather";

export type Scene = "commute" | "date" | "casual" | "school" | "business";

export type Vibe =
  | "clean"
  | "gentle"
  | "smart"
  | "relaxed"
  | "slightly-cool";

export type Constraint = "rain-proof" | "walk-friendly" | "warm" | "photo-friendly";

export type OutfitRequest = {
  items: ClothingItem[];
  weather: WeatherInput;
  scene: Scene;
  vibe: Vibe;
  constraints: Constraint[];
};

export type Outfit = {
  id: string;
  title: string;
  items: ClothingItem[];
  formula: string;
  why: string;
  tip: string;
  weatherFit: string;
  sceneFit: string;
};

export type OutfitResult = {
  id: string;
  request: OutfitRequest;
  outfits: Outfit[];
  createdAt: string;
};
