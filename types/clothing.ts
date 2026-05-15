export type ClothingCategory =
  | "outerwear"
  | "top"
  | "bottom"
  | "dress"
  | "shoes"
  | "bag"
  | "accessory";

export type WarmthLevel = "light" | "medium" | "warm";

export type SeasonTag = "spring" | "summer" | "autumn" | "winter" | "all-season";

export type SilhouetteTag =
  | "straight"
  | "relaxed"
  | "fitted"
  | "oversized"
  | "high-waist"
  | "a-line"
  | "cropped"
  | "longline";

export type ClothingItem = {
  id: string;
  name: string;
  category: ClothingCategory;
  color: string;
  material?: string;
  styleTags: string[];
  seasonTags: SeasonTag[];
  silhouetteTags: SilhouetteTag[];
  metadata?: Record<string, string | number | boolean | string[]>;
  warmth: WarmthLevel;
  imageUrl?: string;
  createdAt: string;
};

export type ParsedClothingItem = Omit<ClothingItem, "id" | "createdAt">;
