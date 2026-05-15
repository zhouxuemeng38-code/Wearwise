import { generateOutfits } from "@/lib/ai";
import { createId } from "@/lib/utils";
import type { OutfitRequest, OutfitResult } from "@/types/outfit";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const payload = (await request.json()) as OutfitRequest;

  if (!payload.items?.length) {
    return NextResponse.json({ error: "At least one clothing item is required." }, { status: 400 });
  }

  const outfits = await generateOutfits(payload);
  const result: OutfitResult = {
    id: createId("result"),
    request: payload,
    outfits,
    createdAt: new Date().toISOString()
  };

  return NextResponse.json({ result });
}
