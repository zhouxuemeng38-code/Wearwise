"use client";

import type { Scene } from "@/types/outfit";

type SceneSelectorProps = {
  value: Scene;
  onChange: (value: Scene) => void;
};

const scenes: Array<{ value: Scene; label: string }> = [
  { value: "commute", label: "通勤" },
  { value: "date", label: "约会" },
  { value: "casual", label: "休闲" },
  { value: "school", label: "上课" },
  { value: "business", label: "商务" },
  { value: "travel", label: "旅行" },
  { value: "photo", label: "拍照" }
];

export function SceneSelector({ value, onChange }: SceneSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {scenes.map((scene) => (
        <button
          key={scene.value}
          type="button"
          onClick={() => onChange(scene.value)}
          className={`h-10 rounded-full border px-4 text-sm font-semibold transition ${
            value === scene.value
              ? "border-ink bg-ink text-white shadow-sm"
              : "border-cocoa/10 bg-paper text-ink/70 hover:bg-rose"
          }`}
        >
          {scene.label}
        </button>
      ))}
    </div>
  );
}
