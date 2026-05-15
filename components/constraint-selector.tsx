"use client";

import type { Constraint } from "@/types/outfit";
import { CloudRain, Footprints, Image, Thermometer } from "lucide-react";

type ConstraintSelectorProps = {
  value: Constraint[];
  onChange: (value: Constraint[]) => void;
};

const constraints: Array<{
  value: Constraint;
  label: string;
  icon: typeof CloudRain;
}> = [
  { value: "rain-proof", label: "防雨", icon: CloudRain },
  { value: "walk-friendly", label: "好走", icon: Footprints },
  { value: "warm", label: "保暖", icon: Thermometer },
  { value: "photo-friendly", label: "上镜", icon: Image }
];

export function ConstraintSelector({ value, onChange }: ConstraintSelectorProps) {
  function toggle(nextValue: Constraint) {
    onChange(
      value.includes(nextValue)
        ? value.filter((item) => item !== nextValue)
        : [...value, nextValue]
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {constraints.map((constraint) => {
        const Icon = constraint.icon;
        const active = value.includes(constraint.value);
        return (
          <button
            key={constraint.value}
            type="button"
            onClick={() => toggle(constraint.value)}
            className={`flex h-14 items-center justify-center gap-2 rounded-2xl border text-sm font-semibold transition ${
              active
                ? "border-moss bg-sage text-ink shadow-sm"
                : "border-cocoa/10 bg-paper text-ink/70 hover:bg-rose"
            }`}
          >
            <Icon size={16} />
            {constraint.label}
          </button>
        );
      })}
    </div>
  );
}
