"use client";

import type { ClothingItem } from "@/types/clothing";
import { ClosetItemCard } from "./closet-item-card";

type UploadedItemsGridProps = {
  items: ClothingItem[];
  onRemove?: (id: string) => void;
};

export function UploadedItemsGrid({ items, onRemove }: UploadedItemsGridProps) {
  if (!items.length) {
    return (
      <div className="rounded-[28px] border border-dashed border-cocoa/20 bg-paper/70 px-5 py-10 text-center text-sm text-ink/55">
        <p className="mx-auto max-w-sm leading-6">
          先上传 3-6 件今天可能会穿的衣物，不需要完整录入衣橱。
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <ClosetItemCard key={item.id} item={item} onRemove={onRemove} compact />
      ))}
    </div>
  );
}
