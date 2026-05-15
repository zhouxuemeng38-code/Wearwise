import type { ClothingItem } from "./clothing";
import type { BodyProfile } from "./body";
import type { InspirationPost } from "./inspiration";
import type { WeatherInput } from "./weather";

export type Scene = "commute" | "date" | "casual" | "school" | "business" | "travel" | "photo";

export type Vibe =
  | "clean"
  | "gentle"
  | "smart"
  | "relaxed"
  | "slightly-cool";

export type Constraint = "rain-proof" | "walk-friendly" | "warm" | "photo-friendly";

export type OutfitRequest = {
  items: ClothingItem[];
  inspirations?: InspirationPost[];
  bodyProfile?: BodyProfile | null;
  weather: WeatherInput;
  scene: Scene;
  vibe: Vibe;
  constraints: Constraint[];
  preferenceNote?: string;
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
  bodyFit: string;
  inspirationFit: string;
  retrievedInspirationIds: string[];
};

export type OutfitResult = {
  id: string;
  request: OutfitRequest;
  outfits: Outfit[];
  createdAt: string;
};
