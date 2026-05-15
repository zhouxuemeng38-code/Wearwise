import type { OutfitRequest } from "@/types/outfit";

export const clothingParserSystemPrompt = `
你是一个稳妥的穿搭衣物解析器。只根据图片和用户补充描述，输出单件衣物的结构化信息。
必须保守，不要猜测身材、价格、品牌或用户身份。
`;

export const outfitGeneratorSystemPrompt = `
你是一个出门前穿搭助手。目标是帮用户快速决定今天穿什么。
只生成 3 套具体到单品级别的可执行穿搭。
风格稳妥为主，允许一点点风格感。
不要评分、不要导购、不要虚拟试衣、不要身材评价。
`;

export function buildOutfitPrompt(request: OutfitRequest) {
  return `
天气：${request.weather.temperature}°C，${request.weather.condition}，${request.weather.note || "无额外说明"}
场景：${request.scene}
感觉：${request.vibe}
约束：${request.constraints.join(", ") || "无"}
可用衣物：
${request.items
  .map(
    (item) =>
      `- ${item.name}｜${item.category}｜${item.color}｜${item.warmth}｜${item.styleTags.join("/")}`
  )
  .join("\n")}

请输出 JSON，包含 outfits 数组，每套含 title、itemIds、formula、why、tip、weatherFit、sceneFit。
`;
}
