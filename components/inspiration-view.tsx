"use client";

import { Button } from "@/components/ui/button";
import { inferPlatform, parseInspiration } from "@/lib/inspiration-parser";
import { createId } from "@/lib/utils";
import { readInspirations, saveInspirations } from "@/lib/db";
import type { InspirationPost, SourcePlatform } from "@/types/inspiration";
import { ArrowLeft, ImagePlus, LinkIcon, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function InspirationView() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<InspirationPost[]>([]);
  const [sourceUrl, setSourceUrl] = useState("");
  const [rawText, setRawText] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  useEffect(() => {
    setItems(readInspirations());
  }, []);

  function handleImageFiles(files: FileList | null) {
    if (!files?.length) return;
    Array.from(files)
      .slice(0, 6)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            setImageUrls((current) => [...current, reader.result as string].slice(0, 6));
          }
        };
        reader.readAsDataURL(file);
      });
  }

  function addInspiration() {
    const trimmedText = rawText.trim();
    const trimmedUrl = sourceUrl.trim();
    if (!trimmedText && !trimmedUrl && !imageUrls.length) return;

    const platform: SourcePlatform = inferPlatform(trimmedUrl);
    const parsed = parseInspiration({
      sourcePlatform: platform,
      sourceUrl: trimmedUrl || undefined,
      rawText: trimmedText || "图片灵感，无文字描述"
    });

    const nextItem: InspirationPost = {
      id: createId("insp"),
      ...parsed,
      imageUrls,
      createdAt: new Date().toISOString()
    };
    const next = [nextItem, ...items].slice(0, 40);
    setItems(next);
    saveInspirations(next);
    setSourceUrl("");
    setRawText("");
    setImageUrls([]);
    if (fileRef.current) fileRef.current.value = "";
  }

  function remove(id: string) {
    const next = items.filter((item) => item.id !== id);
    setItems(next);
    saveInspirations(next);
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
        <Link href="/body">
          <Button variant="secondary" className="h-10 min-h-10 px-3">
            身材档案
          </Button>
        </Link>
      </div>

      <section className="mb-6 rounded-[36px] bg-paper p-6 shadow-note ring-1 ring-cocoa/8 sm:p-8">
        <p className="text-sm font-black text-cocoa">我的灵感库</p>
        <h1 className="mt-2 text-4xl font-black leading-tight text-ink">把收藏变成可召回的风格偏好</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-ink/60 sm:text-base">
          第一版只支持用户主动导入链接、截图、图片或笔记文案，不做平台爬虫。
        </p>
      </section>

      <section className="mb-6 grid gap-4 rounded-[32px] bg-paper p-5 shadow-note ring-1 ring-cocoa/8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <label className="space-y-2 text-sm font-black text-ink">
            收藏链接
            <div className="flex items-center gap-2 rounded-2xl border border-cocoa/10 bg-white px-4">
              <LinkIcon size={16} className="text-cocoa/60" />
              <input
                value={sourceUrl}
                onChange={(event) => setSourceUrl(event.target.value)}
                placeholder="小红书/抖音/Instagram/Pinterest 链接"
                className="h-12 min-w-0 flex-1 bg-transparent text-sm font-normal outline-none placeholder:text-ink/35"
              />
            </div>
          </label>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(event) => handleImageFiles(event.target.files)}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center gap-3 rounded-[24px] border border-dashed border-cocoa/20 bg-white/70 p-4 text-left transition hover:bg-rose"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blush text-ink">
              <ImagePlus size={20} />
            </span>
            <span>
              <span className="block text-sm font-black text-ink">上传截图或灵感图片</span>
              <span className="mt-1 block text-xs leading-5 text-ink/55">最多 6 张，会和文案一起形成风格摘要。</span>
            </span>
          </button>
        </div>

        <div className="space-y-3">
          <label className="space-y-2 text-sm font-black text-ink">
            笔记文案 / 自己的总结
            <textarea
              value={rawText}
              onChange={(event) => setRawText(event.target.value)}
              placeholder="例如：喜欢宽松西装 + 直筒牛仔裤，颜色是黑白灰，感觉干净但不严肃，适合通勤和周末。"
              className="min-h-36 w-full resize-none rounded-[24px] border border-cocoa/10 bg-white px-4 py-4 text-sm font-normal leading-6 outline-none ring-blush/30 placeholder:text-ink/35 focus:ring-4"
            />
          </label>
          {imageUrls.length ? (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {imageUrls.map((url, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={url + index} src={url} alt="灵感图" className="h-20 w-16 rounded-2xl object-cover" />
              ))}
            </div>
          ) : null}
          <Button className="w-full" onClick={addInspiration}>
            <Plus size={18} />
            加入灵感库
          </Button>
        </div>
      </section>

      {items.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="rounded-[28px] bg-paper p-4 shadow-sm ring-1 ring-cocoa/8">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-cocoa">{item.sourcePlatform}</p>
                  <h2 className="mt-1 line-clamp-2 text-base font-black text-ink">
                    {item.rawText || item.sourceUrl || "图片灵感"}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="删除灵感"
                  title="删除灵感"
                  onClick={() => remove(item.id)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rose text-cocoa"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {item.imageUrls.length ? (
                <div className="mb-3 flex gap-2 overflow-x-auto">
                  {item.imageUrls.map((url, index) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={url + index} src={url} alt="灵感图" className="h-24 w-20 rounded-2xl object-cover" />
                  ))}
                </div>
              ) : null}
              <TagGroup title="风格" tags={item.parsedTags} />
              <TagGroup title="单品" tags={item.itemTags} />
              <TagGroup title="廓形" tags={item.silhouetteTags} />
              {item.bodyHints.length ? <TagGroup title="身材线索" tags={item.bodyHints} /> : null}
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[32px] border border-dashed border-cocoa/20 bg-paper/70 px-5 py-12 text-center">
          <h2 className="text-lg font-black text-ink">还没有灵感内容</h2>
          <p className="mt-2 text-sm leading-6 text-ink/60">先粘贴一段你喜欢的穿搭描述，推荐就能开始吸收你的审美。</p>
        </div>
      )}
    </main>
  );
}

function TagGroup({ title, tags }: { title: string; tags: string[] }) {
  return (
    <div className="mt-3">
      <p className="mb-2 text-xs font-black text-ink/45">{title}</p>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span key={tag} className="rounded-full bg-sage/70 px-2.5 py-1 text-xs font-bold text-ink/65">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
