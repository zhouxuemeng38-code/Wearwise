import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const formData = await request.formData();
  const files = formData.getAll("files").filter((file): file is File => file instanceof File);

  const uploaded = await Promise.all(
    files.map(async (file) => {
      const buffer = Buffer.from(await file.arrayBuffer());
      return {
        name: file.name,
        type: file.type,
        url: `data:${file.type || "image/jpeg"};base64,${buffer.toString("base64")}`
      };
    })
  );

  return NextResponse.json({ files: uploaded });
}
