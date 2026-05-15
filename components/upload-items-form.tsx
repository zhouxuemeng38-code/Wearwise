"use client";

import { readCloset, saveCloset } from "@/lib/db";
import type { ClothingItem } from "@/types/clothing";
import { Camera, ImagePlus, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { UploadedItemsGrid } from "./uploaded-items-grid";

type UploadItemsFormProps = {
  items: ClothingItem[];
  onItemsChange: (items: ClothingItem[]) => void;
};

export function UploadItemsForm({ items, onItemsChange }: UploadItemsFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [description, setDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setIsAnalyzing(true);
    setError("");

    try {
      const nextItems: ClothingItem[] = [];
      for (const file of Array.from(files).slice(0, 8)) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("description", description);

        const response = await fetch("/api/analyze-item", {
          method: "POST",
          body: formData
        });

        if (!response.ok) throw new Error("衣物解析失败");
        const data = (await response.json()) as { item: ClothingItem };
        nextItems.push(data.item);
      }

      const merged = mergeItems([...nextItems, ...items, ...readCloset()]);
      saveCloset(merged);
      onItemsChange(mergeItems([...nextItems, ...items]));
      setDescription("");
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : "上传失败，请稍后重试");
    } finally {
      setIsAnalyzing(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeItem(id: string) {
    const next = items.filter((item) => item.id !== id);
    onItemsChange(next);
    saveCloset(readCloset().filter((item) => item.id !== id));
  }

  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-semibold text-ink" htmlFor="item-note">
          衣物补充描述
        </label>
        <textarea
          id="item-note"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="可选，例如：黑色西装外套、浅蓝牛仔裤、白色运动鞋"
          className="min-h-24 w-full resize-none rounded-[24px] border border-cocoa/10 bg-paper px-4 py-4 text-sm text-ink outline-none ring-blush/30 placeholder:text-ink/35 focus:ring-4"
        />
      </div>

      <input
        ref={inputRef}
        className="sr-only"
        type="file"
        accept="image/*"
        multiple
        onChange={(event) => handleFiles(event.target.files)}
      />
      <button
        type="button"
        className="group flex w-full items-center gap-4 rounded-[28px] border border-dashed border-cocoa/20 bg-paper/80 p-4 text-left shadow-sm transition hover:border-blush hover:bg-rose/55"
        onClick={() => inputRef.current?.click()}
        disabled={isAnalyzing}
      >
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blush text-ink shadow-sm">
          {isAnalyzing ? <Loader2 size={22} className="animate-spin" /> : <Camera size={22} />}
        </span>
        <span className="min-w-0">
          <span className="block text-base font-black text-ink">
            {isAnalyzing ? "正在解析衣物" : "上传今天可能会穿的衣服"}
          </span>
          <span className="mt-1 block text-sm leading-6 text-ink/55">
            支持多张照片，上传后会自动生成衣物名称和轻量标签。
          </span>
        </span>
        <ImagePlus className="ml-auto hidden text-cocoa/50 transition group-hover:text-cocoa sm:block" size={20} />
      </button>

      {error ? <p className="text-sm text-clay">{error}</p> : null}
      <UploadedItemsGrid items={items} onRemove={removeItem} />
    </section>
  );
}

function mergeItems(items: ClothingItem[]) {
  return Array.from(new Map(items.map((item) => [item.id, item])).values());
}
