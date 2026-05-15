"use client";

import type { Outfit } from "@/types/outfit";

type OutfitCardProps = {
  outfit: Outfit;
  index: number;
};

export function OutfitCard({ outfit, index }: OutfitCardProps) {
  return (
    <article className="overflow-hidden rounded-[30px] border border-cocoa/10 bg-paper shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="px-5 pt-5">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-clay">
            Look {index + 1}
          </p>
          <h3 className="mt-1 text-xl font-black text-ink">{outfit.title}</h3>
        </div>
        <span className="mr-5 mt-5 rounded-full bg-rose px-3 py-1 text-xs font-bold text-cocoa">
          {outfit.items.length} 件
        </span>
      </div>

      <div className="soft-scrollbar mb-5 flex gap-3 overflow-x-auto px-5 pb-2">
        {outfit.items.map((item) => (
          <div key={item.id} className="w-28 shrink-0">
            <div className="aspect-[4/5] overflow-hidden rounded-[22px] bg-fog shadow-sm">
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
              ) : null}
            </div>
            <p className="mt-2 line-clamp-2 text-xs font-bold leading-5 text-ink/75">{item.name}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3 bg-white/62 px-5 pb-5 pt-4 text-sm leading-6 text-ink/70">
        <NoteLine label="穿搭公式" text={outfit.formula} strong />
        <NoteLine label="为什么这样穿" text={outfit.why} />
        <div className="grid gap-2 sm:grid-cols-2">
          <NoteLine label="天气" text={outfit.weatherFit} />
          <NoteLine label="场景" text={outfit.sceneFit} />
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <NoteLine label="身材适配" text={outfit.bodyFit} />
          <NoteLine label="灵感关联" text={outfit.inspirationFit} />
        </div>
        <div className="rounded-[22px] bg-rose px-4 py-3 text-ink/76">
          <strong className="block text-sm text-cocoa">出门前小提醒</strong>
          <span className="mt-1 block">{outfit.tip}</span>
        </div>
      </div>
    </article>
  );
}

function NoteLine({ label, text, strong = false }: { label: string; text: string; strong?: boolean }) {
  return (
    <div className={strong ? "rounded-[22px] bg-sage/70 px-4 py-3" : ""}>
      <strong className="block text-sm text-ink">{label}</strong>
      <span className="mt-1 block">{text}</span>
    </div>
  );
}
