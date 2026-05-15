"use client";

import { ConstraintSelector } from "@/components/constraint-selector";
import { OutfitList } from "@/components/outfit-list";
import { SceneSelector } from "@/components/scene-selector";
import { Button } from "@/components/ui/button";
import { UploadItemsForm } from "@/components/upload-items-form";
import { VibeSelector } from "@/components/vibe-selector";
import { WeatherInput } from "@/components/weather-input";
import { readCloset, saveResult } from "@/lib/db";
import { getDefaultWeather } from "@/lib/weather";
import type { ClothingItem } from "@/types/clothing";
import type { Constraint, OutfitResult, Scene, Vibe } from "@/types/outfit";
import { ArrowRight, Loader2, Shirt, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export function CreateFlow() {
  const router = useRouter();
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [weather, setWeather] = useState(getDefaultWeather());
  const [scene, setScene] = useState<Scene>("commute");
  const [vibe, setVibe] = useState<Vibe>("clean");
  const [constraints, setConstraints] = useState<Constraint[]>([]);
  const [result, setResult] = useState<OutfitResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setItems(readCloset().slice(0, 8));
  }, []);

  const canGenerate = items.length > 0 && !isGenerating;
  const selectedSummary = useMemo(() => `${items.length} 件衣物`, [items.length]);

  async function generate() {
    if (!items.length) {
      setError("请先上传至少 1 件衣物。");
      return;
    }

    setIsGenerating(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/generate-outfit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, weather, scene, vibe, constraints })
      });

      if (!response.ok) throw new Error("生成失败，请稍后重试");
      const data = (await response.json()) as { result: OutfitResult };
      saveResult(data.result);
      setResult(data.result);
      router.prefetch(`/result/${data.result.id}`);
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : "生成失败，请稍后重试");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-30 border-b border-cocoa/10 bg-cream/86 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 text-sm font-black text-ink">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-ink text-white shadow-sm">
              <Shirt size={18} />
            </span>
            衣橱有答案
          </Link>
          <Link href="/closet" className="rounded-full px-4 py-2 text-sm font-semibold text-ink/70 transition hover:bg-paper">
            衣橱
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <section className="grid gap-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(360px,0.78fr)] lg:items-start">
          <div className="space-y-6">
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="overflow-hidden rounded-[36px] bg-paper p-6 shadow-note ring-1 ring-cocoa/8 sm:p-8"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-rose px-3 py-1 text-xs font-black text-cocoa">
                  今日穿搭笔记
                </span>
                <span className="rounded-full bg-sage px-3 py-1 text-xs font-black text-moss">
                  3 套方案
                </span>
              </div>
              <h1 className="mt-5 max-w-2xl text-4xl font-black leading-[1.08] text-ink sm:text-5xl lg:text-6xl">
                今天穿什么？
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-ink/62 sm:text-lg">
                上传几件衣服，输入天气和场景，AI 直接给你三套具体到单品的出门搭配。
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-sm font-semibold text-ink/65">
                <span className="rounded-full bg-fog px-4 py-2">不需要完整衣橱</span>
                <span className="rounded-full bg-fog px-4 py-2">不做穿搭评分</span>
                <span className="rounded-full bg-fog px-4 py-2">每次自动沉淀</span>
              </div>
            </motion.section>

            <Panel title="1. 今天可用衣物" meta={selectedSummary}>
              <UploadItemsForm items={items} onItemsChange={setItems} />
            </Panel>

            <Panel title="2. 天气和场景">
              <div className="space-y-6">
                <WeatherInput value={weather} onChange={setWeather} />
                <div className="space-y-3">
                  <Label>场景</Label>
                  <SceneSelector value={scene} onChange={setScene} />
                </div>
                <div className="space-y-3">
                  <Label>今天想要的感觉</Label>
                  <VibeSelector value={vibe} onChange={setVibe} />
                </div>
                <div className="space-y-3">
                  <Label>额外约束</Label>
                  <ConstraintSelector value={constraints} onChange={setConstraints} />
                </div>
              </div>
            </Panel>

            <Button className="h-14 w-full text-base" onClick={generate} disabled={!canGenerate}>
              {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {isGenerating ? "正在生成 3 套穿搭" : "生成今天的 3 套穿搭"}
              {!isGenerating ? <ArrowRight size={18} /> : null}
            </Button>
            {error ? <p className="text-sm font-medium text-clay">{error}</p> : null}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24">
            <LookbookPreview items={items} />

            <div className="rounded-[32px] bg-ink p-5 text-white shadow-note">
              <p className="text-sm font-bold text-blush">生成结果会长这样</p>
              <div className="mt-4 space-y-3">
                <PreviewLine title="穿搭公式" text="外套 + 内搭 + 下装 + 鞋包" />
                <PreviewLine title="为什么这样穿" text="结合天气、场景和你想要的感觉。" />
                <PreviewLine title="出门前提醒" text="给一个具体可执行的小调整。" />
              </div>
            </div>

            {result ? (
              <section className="rounded-[32px] bg-paper p-4 shadow-note ring-1 ring-cocoa/8">
                <div className="mb-4 flex items-center justify-between gap-3 px-1">
                  <h2 className="text-xl font-black text-ink">可执行穿搭</h2>
                  <Link
                    href={`/result/${result.id}`}
                    className="rounded-full bg-rose px-4 py-2 text-sm font-bold text-cocoa transition hover:bg-blush/70"
                  >
                    打开结果页
                  </Link>
                </div>
                <OutfitList outfits={result.outfits} />
              </section>
            ) : null}
          </aside>
        </section>
      </main>
    </div>
  );
}

function LookbookPreview({ items }: { items: ClothingItem[] }) {
  const previewItems = items.slice(0, 4);

  return (
    <section className="overflow-hidden rounded-[36px] bg-paper p-5 shadow-note ring-1 ring-cocoa/8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-cocoa">衣橱贴纸墙</p>
          <h2 className="mt-1 text-2xl font-black text-ink">像发穿搭笔记一样选衣服</h2>
        </div>
        <span className="rounded-full bg-sage px-3 py-1 text-xs font-black text-moss">
          {items.length || 0} 件
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {previewItems.length ? (
          previewItems.map((item, index) => (
            <div
              key={item.id}
              className={`overflow-hidden rounded-[24px] bg-fog shadow-sm ${
                index === 0 ? "row-span-2" : ""
              }`}
            >
              <div className={index === 0 ? "aspect-[4/5]" : "aspect-square"}>
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <p className="line-clamp-1 px-3 py-2 text-xs font-bold text-ink/70">{item.name}</p>
            </div>
          ))
        ) : (
          <>
            <EmptyPreview className="row-span-2 aspect-[4/5] bg-rose" label="外套" />
            <EmptyPreview className="aspect-square bg-sage" label="上衣" />
            <EmptyPreview className="aspect-square bg-latte" label="鞋包" />
          </>
        )}
      </div>
    </section>
  );
}

function EmptyPreview({ className, label }: { className: string; label: string }) {
  return (
    <div className={`grid place-items-center rounded-[24px] text-sm font-black text-ink/45 shadow-sm ${className}`}>
      {label}
    </div>
  );
}

function PreviewLine({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-3xl bg-white/8 px-4 py-3">
      <p className="text-xs font-black text-blush">{title}</p>
      <p className="mt-1 text-sm leading-6 text-white/72">{text}</p>
    </div>
  );
}

function Panel({
  title,
  meta,
  children
}: {
  title: string;
  meta?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[32px] bg-paper p-5 shadow-note ring-1 ring-cocoa/8 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-black text-ink">{title}</h2>
        {meta ? <span className="rounded-full bg-rose px-3 py-1 text-sm font-bold text-cocoa">{meta}</span> : null}
      </div>
      {children}
    </section>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-black text-ink">{children}</p>;
}
