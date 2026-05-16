import { buildOutfitPrompt, outfitGeneratorSystemPrompt } from "@/lib/prompts";
import { getBodyFitAdvice } from "@/lib/body-profile";
import type { ClothingItem } from "@/types/clothing";
import type { Outfit, OutfitRequest } from "@/types/outfit";
import { createId } from "./utils";

type AiOutfitResponse = {
  outfits?: Array<{
    title: string;
    itemIds: string[];
    formula: string;
    why: string;
    tip: string;
    weatherFit: string;
    sceneFit: string;
    bodyFit: string;
    inspirationFit: string;
    retrievedInspirationIds: string[];
  }>;
};

export async function generateOutfits(request: OutfitRequest): Promise<Outfit[]> {
  if (process.env.OPENROUTER_API_KEY) {
    try {
      const aiResult = await generateWithOpenRouter(request);
      if (aiResult.length) return aiResult;
    } catch (error) {
      console.error("OpenRouter outfit generation failed, using fallback.", error);
    }
  }

  return generateFallbackOutfits(request);
}

async function generateWithOpenRouter(request: OutfitRequest): Promise<Outfit[]> {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.OPENROUTER_SITE_URL || "http://localhost:3000",
      "X-Title": process.env.OPENROUTER_APP_NAME || "Wearwise"
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "qwen/qwen3.6-plus",
      messages: [
        {
          role: "system",
          content: `${outfitGeneratorSystemPrompt}\n只能输出合法 JSON，不要输出 Markdown。`
        },
        { role: "user", content: buildOutfitPrompt(request) }
      ],
      response_format: { type: "json_object" },
      temperature: 0.55
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`OpenRouter request failed: ${response.status} ${detail}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || "{}";
  const parsed = parseAiJson(text);

  return (parsed.outfits || [])
    .slice(0, 3)
    .map((outfit) => ({
      id: createId("outfit"),
      title: outfit.title,
      items: outfit.itemIds
        .map((id) => request.items.find((item) => item.id === id))
        .filter(Boolean) as ClothingItem[],
      formula: outfit.formula,
      why: outfit.why,
      tip: outfit.tip,
      weatherFit: outfit.weatherFit,
      sceneFit: outfit.sceneFit,
      bodyFit: outfit.bodyFit,
      inspirationFit: outfit.inspirationFit,
      retrievedInspirationIds: outfit.retrievedInspirationIds || []
    }))
    .filter((outfit) => outfit.items.length > 0);
}

function parseAiJson(text: string): AiOutfitResponse {
  try {
    return JSON.parse(text) as AiOutfitResponse;
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return {};
    return JSON.parse(match[0]) as AiOutfitResponse;
  }
}

function generateFallbackOutfits(request: OutfitRequest): Outfit[] {
  const byCategory = groupByCategory(request.items);
  const needsWarmth = request.weather.temperature <= 16 || request.constraints.includes("warm");
  const needsRain = request.weather.condition === "rainy" || request.constraints.includes("rain-proof");
  const inspirations = retrieveInspirations(request);

  const formulas: Array<{ title: string; pick: ClothingItem[]; emphasis: string }> = [
    {
      title: "稳妥清爽出门",
      pick: compact([
        choose(byCategory.top, ["百搭", "通勤"]),
        choose(byCategory.bottom, ["百搭", "休闲"]),
        needsWarmth ? choose(byCategory.outerwear, ["通勤", "百搭"]) : undefined,
        choose(byCategory.shoes, ["实穿"]),
        choose(byCategory.bag)
      ]),
      emphasis: "颜色和廓形都比较稳，适合不想出错的第一选择。"
    },
    {
      title: "轻松但有整理感",
      pick: compact([
        choose(byCategory.top, ["休闲", "简洁"]),
        choose(byCategory.bottom, ["休闲", "百搭"]),
        choose(byCategory.outerwear, ["百搭"]),
        choose(byCategory.shoes, ["实穿"]),
        choose(byCategory.accessory)
      ]),
      emphasis: "整体更放松，但保留清晰层次，不会显得随便。"
    },
    {
      title: "一点风格感版本",
      pick: compact([
        choose(byCategory.dress) || choose(byCategory.top, ["柔和"]),
        choose(byCategory.bottom, ["百搭"]),
        choose(byCategory.outerwear, ["通勤", "百搭"]),
        choose(byCategory.shoes, ["实穿"]),
        choose(byCategory.bag) || choose(byCategory.accessory)
      ]),
      emphasis: "保留一个更有记忆点的单品，其余部分压低存在感。"
    }
  ];

  return formulas.map((formula, index) => {
    const items = dedupeItems(formula.pick.length ? formula.pick : request.items.slice(0, 4));
    const itemNames = items.map((item) => item.name).join(" + ");

    return {
      id: createId(`outfit${index + 1}`),
      title: formula.title,
      items,
      formula: itemNames || "选择 2-4 件你今天最想穿的基础单品",
      why: getSceneVibeReason(request, formula.emphasis),
      tip: needsRain
        ? "有雨时把易脏的浅色鞋换成深色或防滑鞋，包里带伞。"
        : "出门前照镜子看上下身颜色比例，若颜色超过 3 个，优先拿掉一个配饰。",
      weatherFit: getWeatherFit(request, needsWarmth),
      sceneFit: getSceneFit(request.scene),
      bodyFit: getBodyFitAdvice(request.bodyProfile),
      inspirationFit: getInspirationFit(inspirations, request.vibe),
      retrievedInspirationIds: inspirations.map((item) => item.id)
    };
  });
}

function groupByCategory(items: ClothingItem[]) {
  return {
    outerwear: items.filter((item) => item.category === "outerwear"),
    top: items.filter((item) => item.category === "top"),
    bottom: items.filter((item) => item.category === "bottom"),
    dress: items.filter((item) => item.category === "dress"),
    shoes: items.filter((item) => item.category === "shoes"),
    bag: items.filter((item) => item.category === "bag"),
    accessory: items.filter((item) => item.category === "accessory")
  };
}

function choose(items: ClothingItem[] = [], preferredTags: string[] = []) {
  return (
    items.find((item) => preferredTags.some((tag) => item.styleTags.includes(tag))) ||
    items[0]
  );
}

function retrieveInspirations(request: OutfitRequest) {
  const inspirations = request.inspirations || [];
  if (!inspirations.length) return [];

  const queryTags = new Set<string>([
    request.vibe,
    request.scene,
    ...request.constraints,
    ...(request.preferenceNote || "").split(/\s+/)
  ]);

  return inspirations
    .map((item) => {
      const haystack = [
        ...item.parsedTags,
        ...item.colorTags,
        ...item.itemTags,
        ...item.silhouetteTags,
        ...item.sceneTags,
        ...item.bodyHints,
        item.rawText
      ]
        .join(" ")
        .toLowerCase();
      const score = Array.from(queryTags).reduce(
        (sum, tag) => sum + (tag && haystack.includes(tag.toLowerCase()) ? 1 : 0),
        0
      );
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ item }) => item);
}

function compact<T>(items: Array<T | undefined>) {
  return items.filter(Boolean) as T[];
}

function dedupeItems(items: ClothingItem[]) {
  return Array.from(new Map(items.map((item) => [item.id, item])).values());
}

function getSceneVibeReason(request: OutfitRequest, base: string) {
  const vibeMap: Record<OutfitRequest["vibe"], string> = {
    clean: "干净利落",
    gentle: "柔和亲近",
    smart: "精神利落",
    relaxed: "舒服松弛",
    "slightly-cool": "稍微有态度"
  };
  return `${base} 这套会偏${vibeMap[request.vibe]}，但仍然适合真实出门。`;
}

function getWeatherFit(request: OutfitRequest, needsWarmth: boolean) {
  if (needsWarmth) return `今天 ${request.weather.temperature}°C，建议保留外套或中等厚度层次。`;
  if (request.weather.temperature >= 28) return "温度偏高，优先透气和少层次，减少闷热感。";
  return "温度适中，单穿或薄外搭都比较稳。";
}

function getSceneFit(scene: OutfitRequest["scene"]) {
  const sceneMap: Record<OutfitRequest["scene"], string> = {
    commute: "适合通勤，重点是整洁、耐看、行动方便。",
    date: "适合约会，保留一点柔和或精致感。",
    casual: "适合休闲出门，舒服优先但不松散。",
    school: "适合上课或校园场景，轻便自然。",
    business: "适合轻商务，颜色和线条都更收敛。",
    travel: "适合旅行，优先好走、耐折腾和照片里有层次。",
    photo: "适合拍照，保留一个视觉重点，其他单品做陪衬。"
  };
  return sceneMap[scene];
}

function getInspirationFit(inspirations: NonNullable<OutfitRequest["inspirations"]>, vibe: OutfitRequest["vibe"]) {
  if (!inspirations.length) {
    return "暂未导入灵感内容，这套先按当前选择的感觉和衣橱单品生成。";
  }

  const tags = Array.from(
    new Set(inspirations.flatMap((item) => [...item.parsedTags, ...item.colorTags, ...item.silhouetteTags]))
  ).slice(0, 5);
  const vibeLabel: Record<OutfitRequest["vibe"], string> = {
    clean: "干净",
    gentle: "温柔",
    smart: "利落",
    relaxed: "松弛",
    "slightly-cool": "酷一点"
  };
  return `参考了你灵感库里的 ${tags.join("、")} 倾向，并收敛到今天想要的${vibeLabel[vibe]}感觉。`;
}
