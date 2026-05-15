export type SourcePlatform = "xiaohongshu" | "douyin" | "instagram" | "pinterest" | "manual" | "other";

export type InspirationPost = {
  id: string;
  sourcePlatform: SourcePlatform;
  sourceUrl?: string;
  rawText: string;
  imageUrls: string[];
  parsedTags: string[];
  colorTags: string[];
  itemTags: string[];
  silhouetteTags: string[];
  sceneTags: string[];
  bodyHints: string[];
  embeddingText: string;
  createdAt: string;
};

export type ParsedInspiration = Omit<InspirationPost, "id" | "imageUrls" | "createdAt">;
