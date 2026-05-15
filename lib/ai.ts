import { buildOutfitPrompt, outfitGeneratorSystemPrompt } from "@/lib/prompts";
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
  }>;
};

export async function generateOutfits(request: OutfitRequest): Promise<Outfit[]> {
  if (process.env.OPENAI_API_KEY) {
    try {
      const aiResult = await generateWithOpenAI(request);
      if (aiResult.length) return aiResult;
    } catch (error) {
      console.error("OpenAI outfit generation failed, using fallback.", error);
    }
  }

  return generateFallbackOutfits(request);
}

async function generateWithOpenAI(request: OutfitRequest): Promise<Outfit[]> {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        { role: "system", content: outfitGeneratorSystemPrompt },
        { role: "user", content: buildOutfitPrompt(request) }
      ],
      text: {
        format: {
          type: "json_object"
        }
      }
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed: ${response.status}`);
  }

  const data = await response.json();
  const text = data.output_text || data.output?.[0]?.content?.[0]?.text || "{}";
  const parsed = JSON.parse(text) as AiOutfitResponse;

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
      sceneFit: outfit.sceneFit
    }))
    .filter((outfit) => outfit.items.length > 0);
}

function generateFallbackOutfits(request: OutfitRequest): Outfit[] {
  const byCategory = groupByCategory(request.items);
  const needsWarmth = request.weather.temperature <= 16 || request.constraints.includes("warm");
  const needsRain = request.weather.condition === "rainy" || request.constraints.includes("rain-proof");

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
      sceneFit: getSceneFit(request.scene)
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
    business: "适合轻商务，颜色和线条都更收敛。"
  };
  return sceneMap[scene];
}
