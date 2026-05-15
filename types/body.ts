export type BodyScale = "narrow" | "medium" | "wide";
export type WaistlineType = "low" | "medium" | "high";
export type LegRatioType = "shorter" | "balanced" | "longer";

export type BodyProfile = {
  id: string;
  height?: number;
  weight?: number;
  shoulderType: BodyScale;
  waistlineType: WaistlineType;
  hipType: BodyScale;
  legRatioType: LegRatioType;
  fitGoals: string[];
  avoidPoints: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type BodyProfileInput = Omit<BodyProfile, "id" | "createdAt" | "updatedAt">;
