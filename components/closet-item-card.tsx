"use client";

import type { ClothingItem } from "@/types/clothing";
import { X } from "lucide-react";
import { Button } from "./ui/button";

type ClosetItemCardProps = {
  item: ClothingItem;
  compact?: boolean;
  onRemove?: (id: string) => void;
};

const categoryLabel: Record<ClothingItem["category"], string> = {
  outerwear: "外套",
  top: "上衣",
  bottom: "下装",
  dress: "连衣裙",
  shoes: "鞋",
  bag: "包",
  accessory: "配饰"
};

export function ClosetItemCard({ item, compact = false, onRemove }: ClosetItemCardProps) {
  return (
    <article className="group overflow-hidden rounded-[24px] border border-cocoa/10 bg-paper shadow-sm transition hover:-translate-y-0.5 hover:shadow-note">
      <div className="relative aspect-[4/5] bg-fog">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-rose to-sage text-sm text-ink/45">
            {categoryLabel[item.category]}
          </div>
        )}
        {onRemove ? (
          <Button
            aria-label="移除衣物"
            title="移除衣物"
            variant="secondary"
            className="absolute right-2 top-2 h-8 min-h-8 w-8 bg-paper/90 p-0"
            onClick={() => onRemove(item.id)}
          >
            <X size={15} />
          </Button>
        ) : null}
      </div>
      <div className={compact ? "space-y-1.5 p-3" : "space-y-3 p-4"}>
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-sm font-semibold text-ink">{item.name}</h3>
          <span className="shrink-0 rounded-full bg-rose px-2.5 py-1 text-[11px] text-cocoa">
            {categoryLabel[item.category]}
          </span>
        </div>
        <p className="text-xs text-ink/55">{item.color} · {item.warmth}</p>
        {!compact ? (
          <div className="flex flex-wrap gap-1.5">
            {item.styleTags.map((tag) => (
              <span key={tag} className="rounded-full bg-sage/70 px-2.5 py-1 text-[11px] text-ink/70">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
