"use client";

import type { Vibe } from "@/types/outfit";

type VibeSelectorProps = {
  value: Vibe;
  onChange: (value: Vibe) => void;
};

const vibes: Array<{ value: Vibe; label: string }> = [
  { value: "clean", label: "干净" },
  { value: "gentle", label: "柔和" },
  { value: "smart", label: "精神" },
  { value: "relaxed", label: "松弛" },
  { value: "slightly-cool", label: "酷一点" }
];

export function VibeSelector({ value, onChange }: VibeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {vibes.map((vibe) => (
        <button
          key={vibe.value}
          type="button"
          onClick={() => onChange(vibe.value)}
          className={`h-10 rounded-full border px-4 text-sm font-semibold transition ${
            value === vibe.value
              ? "border-clay bg-clay text-white shadow-sm"
              : "border-cocoa/10 bg-paper text-ink/70 hover:bg-rose"
          }`}
        >
          {vibe.label}
        </button>
      ))}
    </div>
  );
}
