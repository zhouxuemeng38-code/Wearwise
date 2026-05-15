import type { BodyProfile } from "@/types/body";

export function summarizeBodyProfile(profile?: BodyProfile | null) {
  if (!profile) return "暂未填写身材档案，推荐会先按通用稳妥逻辑处理。";

  const parts = [
    profile.height ? `${profile.height}cm` : "",
    profile.shoulderType !== "medium" ? `肩部${scaleLabel(profile.shoulderType)}` : "",
    profile.waistlineType !== "medium" ? `腰线${waistLabel(profile.waistlineType)}` : "",
    profile.hipType !== "medium" ? `胯部${scaleLabel(profile.hipType)}` : "",
    profile.legRatioType !== "balanced" ? `腿部比例${legLabel(profile.legRatioType)}` : "",
    profile.fitGoals.length ? `目标：${profile.fitGoals.join("、")}` : "",
    profile.avoidPoints.length ? `避开：${profile.avoidPoints.join("、")}` : ""
  ].filter(Boolean);

  return parts.length ? parts.join("；") : "身材档案偏均衡，推荐会优先保持比例清爽。";
}

export function getBodyFitAdvice(profile?: BodyProfile | null) {
  if (!profile) return "你还没有填写身材档案，所以这套先按通用比例推荐；填写后会进一步说明版型适配。";

  const advice: string[] = [];
  if (profile.fitGoals.includes("显高") || profile.legRatioType === "shorter") {
    advice.push("用高腰线或上下同色延长纵向比例");
  }
  if (profile.fitGoals.includes("遮胯") || profile.hipType === "wide") {
    advice.push("下装选择直筒或 A 字，外搭长度避开正卡胯部");
  }
  if (profile.fitGoals.includes("遮手臂") || profile.shoulderType === "wide") {
    advice.push("上半身避免过紧，保留一点肩臂活动空间");
  }
  if (profile.avoidPoints.includes("别太紧身")) {
    advice.push("整体保留松量，不用贴身版型硬凹线条");
  }

  return advice.length ? advice.join("；") + "。" : "你的身材目标偏均衡，这套重点保持腰线清楚和整体利落。";
}

function scaleLabel(value: BodyProfile["shoulderType"]) {
  return value === "narrow" ? "偏窄" : value === "wide" ? "偏宽" : "适中";
}

function waistLabel(value: BodyProfile["waistlineType"]) {
  return value === "low" ? "偏低" : value === "high" ? "偏高" : "适中";
}

function legLabel(value: BodyProfile["legRatioType"]) {
  return value === "shorter" ? "偏短" : value === "longer" ? "偏长" : "均衡";
}
