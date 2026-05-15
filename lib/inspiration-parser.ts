import type { ParsedInspiration, SourcePlatform } from "@/types/inspiration";

const styleWords = ["通勤", "松弛", "法式", "韩系", "复古", "极简", "甜酷", "温柔", "clean", "casual", "chic"];
const colorWords = ["黑", "白", "灰", "蓝", "牛仔", "棕", "咖", "粉", "红", "绿", "米色", "cream", "black", "white"];
const itemWords = ["西装", "衬衫", "t恤", "牛仔裤", "半裙", "连衣裙", "风衣", "乐福鞋", "运动鞋", "包"];
const silhouetteWords = ["高腰", "短款", "长款", "直筒", "宽松", "修身", "叠穿", "上短下长", "oversized", "a字"];
const sceneWords = ["上班", "通勤", "约会", "旅行", "拍照", "周末", "上课", "面试"];
const bodyHintWords = ["显高", "遮胯", "遮肉", "显瘦", "拉腿长", "遮手臂", "优化比例", "不紧身"];

export function parseInspiration(input: {
  sourcePlatform: SourcePlatform;
  sourceUrl?: string;
  rawText: string;
}): ParsedInspiration {
  const source = `${input.rawText} ${input.sourceUrl || ""}`.toLowerCase();
  const parsedTags = collectTags(source, styleWords, ["日常", "可借鉴"]);
  const colorTags = collectTags(source, colorWords, ["基础色"]);
  const itemTags = collectTags(source, itemWords, ["单品组合"]);
  const silhouetteTags = collectTags(source, silhouetteWords, ["自然廓形"]);
  const sceneTags = collectTags(source, sceneWords, ["日常"]);
  const bodyHints = collectTags(source, bodyHintWords, []);

  return {
    sourcePlatform: input.sourcePlatform,
    sourceUrl: input.sourceUrl,
    rawText: input.rawText,
    parsedTags,
    colorTags,
    itemTags,
    silhouetteTags,
    sceneTags,
    bodyHints,
    embeddingText: [
      input.rawText,
      parsedTags.join(" "),
      colorTags.join(" "),
      itemTags.join(" "),
      silhouetteTags.join(" "),
      sceneTags.join(" "),
      bodyHints.join(" ")
    ].join("\n")
  };
}

export function inferPlatform(url: string): SourcePlatform {
  const lower = url.toLowerCase();
  if (lower.includes("xiaohongshu") || lower.includes("xhslink")) return "xiaohongshu";
  if (lower.includes("douyin")) return "douyin";
  if (lower.includes("instagram")) return "instagram";
  if (lower.includes("pinterest")) return "pinterest";
  return url ? "other" : "manual";
}

function collectTags(source: string, words: string[], fallback: string[]) {
  const tags = words.filter((word) => source.includes(word.toLowerCase()));
  return Array.from(new Set(tags.length ? tags : fallback)).slice(0, 6);
}
