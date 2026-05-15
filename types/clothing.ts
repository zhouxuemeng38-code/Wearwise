export type ClothingCategory =
  | "outerwear"
  | "top"
  | "bottom"
  | "dress"
  | "shoes"
  | "bag"
  | "accessory";

export type WarmthLevel = "light" | "medium" | "warm";

export type ClothingItem = {
  id: string;
  name: string;
  category: ClothingCategory;
  color: string;
  material?: string;
  styleTags: string[];
  warmth: WarmthLevel;
  imageUrl?: string;
  createdAt: string;
};

export type ParsedClothingItem = Omit<ClothingItem, "id" | "createdAt">;
