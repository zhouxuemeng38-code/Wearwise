"use client";

import { OutfitList } from "@/components/outfit-list";
import { Button } from "@/components/ui/button";
import { readResults } from "@/lib/db";
import { describeWeather } from "@/lib/weather";
import type { OutfitResult } from "@/types/outfit";
import { ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type ResultDetailProps = {
  id: string;
};

export function ResultDetail({ id }: ResultDetailProps) {
  const [result, setResult] = useState<OutfitResult | null>(null);

  useEffect(() => {
    setResult(readResults().find((item) => item.id === id) || null);
  }, [id]);

  if (!result) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4">
        <div className="rounded-[32px] bg-paper p-6 text-center shadow-note ring-1 ring-cocoa/8">
          <h1 className="text-xl font-black text-ink">没有找到这次结果</h1>
          <p className="mt-2 text-sm leading-6 text-ink/60">
            本地结果可能被清理了，可以重新生成一组。
          </p>
          <Link href="/create" className="mt-4 inline-flex">
            <Button>重新生成</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">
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
            新方案
          </Button>
        </Link>
      </div>

      <section className="mb-6 rounded-[36px] bg-ink p-6 text-white shadow-note sm:p-8">
        <p className="text-sm font-black text-blush">穿搭结果</p>
        <h1 className="mt-2 text-4xl font-black leading-tight">今天可以这样穿</h1>
        <p className="mt-3 text-sm leading-6 text-white/72 sm:text-base">
          {describeWeather(result.request.weather)} · {result.request.items.length} 件衣物 · {result.request.inspirations?.length || 0} 条灵感
        </p>
      </section>

      <OutfitList outfits={result.outfits} />
    </main>
  );
}
