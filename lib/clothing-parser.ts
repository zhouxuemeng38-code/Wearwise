import type {
  ClothingCategory,
  ParsedClothingItem,
  SeasonTag,
  SilhouetteTag,
  WarmthLevel
} from "@/types/clothing";

const categoryKeywords: Array<[ClothingCategory, string[]]> = [
  ["outerwear", ["外套", "夹克", "大衣", "风衣", "西装", "开衫", "coat", "jacket", "blazer"]],
  ["top", ["上衣", "衬衫", "t恤", "tee", "毛衣", "卫衣", "针织", "shirt", "sweater", "hoodie"]],
  ["bottom", ["裤", "裙", "牛仔", "长裤", "短裤", "jeans", "pants", "skirt"]],
  ["dress", ["连衣裙", "dress"]],
  ["shoes", ["鞋", "靴", "sneaker", "loafer", "boot", "shoes"]],
  ["bag", ["包", "bag", "tote"]],
  ["accessory", ["帽", "围巾", "项链", "耳环", "accessory", "scarf", "cap"]]
];

const colorKeywords: Array<[string, string[]]> = [
  ["黑色", ["黑", "black"]],
  ["白色", ["白", "米白", "ivory", "white"]],
  ["灰色", ["灰", "gray", "grey"]],
  ["蓝色", ["蓝", "牛仔", "blue", "denim"]],
  ["棕色", ["棕", "咖", "brown", "camel"]],
  ["绿色", ["绿", "green", "olive"]],
  ["红色", ["红", "red", "burgundy"]],
  ["粉色", ["粉", "pink"]],
  ["黄色", ["黄", "yellow"]]
];

export function parseClothingFromText(text: string, fallbackName: string): ParsedClothingItem {
  const source = `${text} ${fallbackName}`.toLowerCase();
  const category =
    categoryKeywords.find(([, words]) => words.some((word) => source.includes(word)))?.[0] ??
    "top";
  const color =
    colorKeywords.find(([, words]) => words.some((word) => source.includes(word)))?.[0] ??
    "基础色";
  const warmth = inferWarmth(source, category);
  const styleTags = inferStyleTags(source, category, color);

  return {
    name: normalizeName(text, fallbackName, color, category),
    category,
    color,
    styleTags,
    seasonTags: inferSeasonTags(source, warmth),
    silhouetteTags: inferSilhouetteTags(source, category),
    metadata: {
      parser: "local-keyword"
    },
    warmth
  };
}

function inferWarmth(source: string, category: ClothingCategory): WarmthLevel {
  if (["大衣", "羽绒", "厚", "毛衣", "针织", "coat", "warm", "wool"].some((word) => source.includes(word))) {
    return "warm";
  }
  if (category === "outerwear" || ["长袖", "衬衫", "jeans", "denim"].some((word) => source.includes(word))) {
    return "medium";
  }
  return "light";
}

function inferStyleTags(source: string, category: ClothingCategory, color: string) {
  const tags = new Set<string>();
  if (["衬衫", "西装", "blazer", "shirt"].some((word) => source.includes(word))) tags.add("通勤");
  if (["牛仔", "tee", "卫衣", "sneaker", "denim", "hoodie"].some((word) => source.includes(word))) tags.add("休闲");
  if (["裙", "连衣裙", "dress"].some((word) => source.includes(word))) tags.add("柔和");
  if (["黑", "灰", "白", "基础色", "black", "gray", "white"].some((word) => source.includes(word))) tags.add("百搭");
  if (category === "shoes") tags.add("实穿");
  if (color === "基础色") tags.add("简洁");
  return Array.from(tags).slice(0, 3).length ? Array.from(tags).slice(0, 3) : ["日常", "百搭"];
}

function inferSeasonTags(source: string, warmth: WarmthLevel): SeasonTag[] {
  if (["短袖", "吊带", "亚麻", "凉鞋", "summer"].some((word) => source.includes(word))) {
    return ["summer"];
  }
  if (["大衣", "羽绒", "厚", "毛衣", "wool", "winter"].some((word) => source.includes(word))) {
    return ["winter", "autumn"];
  }
  if (warmth === "medium") return ["spring", "autumn"];
  return ["all-season"];
}

function inferSilhouetteTags(source: string, category: ClothingCategory): SilhouetteTag[] {
  const tags = new Set<SilhouetteTag>();
  if (["宽松", "oversized", "廓形"].some((word) => source.includes(word))) tags.add("oversized");
  if (["修身", "紧身", "fitted"].some((word) => source.includes(word))) tags.add("fitted");
  if (["高腰", "high waist"].some((word) => source.includes(word))) tags.add("high-waist");
  if (["短款", "cropped"].some((word) => source.includes(word))) tags.add("cropped");
  if (["长款", "long"].some((word) => source.includes(word))) tags.add("longline");
  if (["a字", "a-line", "伞裙"].some((word) => source.includes(word))) tags.add("a-line");
  if (category === "bottom") tags.add("straight");
  if (!tags.size) tags.add("relaxed");
  return Array.from(tags).slice(0, 3);
}

function normalizeName(
  text: string,
  fallbackName: string,
  color: string,
  category: ClothingCategory
) {
  const cleanText = text.trim();
  if (cleanText) return cleanText.slice(0, 24);
  const categoryLabel: Record<ClothingCategory, string> = {
    outerwear: "外套",
    top: "上衣",
    bottom: "下装",
    dress: "连衣裙",
    shoes: "鞋子",
    bag: "包",
    accessory: "配饰"
  };
  const base = fallbackName.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ").trim();
  return base || `${color}${categoryLabel[category]}`;
}
