"use client";

import { ClosetItemCard } from "@/components/closet-item-card";
import { Button } from "@/components/ui/button";
import { readCloset, saveCloset } from "@/lib/db";
import type { ClothingItem } from "@/types/clothing";
import { ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function ClosetView() {
  const [items, setItems] = useState<ClothingItem[]>([]);

  useEffect(() => {
    setItems(readCloset());
  }, []);

  function removeItem(id: string) {
    const next = items.filter((item) => item.id !== id);
    setItems(next);
    saveCloset(next);
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link href="/create">
          <Button variant="secondary" className="h-10 min-h-10 px-3">
            <ArrowLeft size={16} />
            返回
          </Button>
        </Link>
        <Link href="/create">
          <Button className="h-10 min-h-10 px-3">
            <Plus size={16} />
            添加
          </Button>
        </Link>
      </div>

      <section className="mb-6 rounded-[36px] bg-paper p-6 shadow-note ring-1 ring-cocoa/8 sm:p-8">
        <p className="text-sm font-black text-cocoa">轻量衣橱</p>
        <h1 className="mt-2 text-4xl font-black leading-tight text-ink">边用边积累</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/60 sm:text-base">
          已沉淀 {items.length} 件衣物。这里保持轻量，只展示本 MVP 需要的单品信息。
        </p>
      </section>

      {items.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <ClosetItemCard key={item.id} item={item} onRemove={removeItem} />
          ))}
        </div>
      ) : (
        <div className="rounded-[32px] border border-dashed border-cocoa/20 bg-paper/70 px-5 py-12 text-center">
          <h2 className="text-lg font-black text-ink">还没有衣物</h2>
          <p className="mt-2 text-sm leading-6 text-ink/60">
            去生成一次穿搭，上传的衣物会自动进入这里。
          </p>
          <Link href="/create" className="mt-4 inline-flex">
            <Button>开始上传</Button>
          </Link>
        </div>
      )}
    </main>
  );
}
