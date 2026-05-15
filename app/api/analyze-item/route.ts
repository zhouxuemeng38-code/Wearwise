import { parseClothingFromText } from "@/lib/clothing-parser";
import { createId } from "@/lib/utils";
import type { ClothingItem } from "@/types/clothing";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const description = String(formData.get("description") || "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing clothing image." }, { status: 400 });
  }

  const parsed = parseClothingFromText(description, file.name);
  const buffer = Buffer.from(await file.arrayBuffer());
  const imageUrl = `data:${file.type || "image/jpeg"};base64,${buffer.toString("base64")}`;

  const item: ClothingItem = {
    id: createId("item"),
    ...parsed,
    imageUrl,
    createdAt: new Date().toISOString()
  };

  return NextResponse.json({ item });
}
