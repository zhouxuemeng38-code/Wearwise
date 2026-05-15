"use client";

import type { WeatherInput as WeatherValue } from "@/types/weather";

type WeatherInputProps = {
  value: WeatherValue;
  onChange: (value: WeatherValue) => void;
};

const conditions: Array<{ value: WeatherValue["condition"]; label: string }> = [
  { value: "sunny", label: "晴" },
  { value: "cloudy", label: "多云" },
  { value: "rainy", label: "雨" },
  { value: "windy", label: "风" },
  { value: "snowy", label: "雪" }
];

export function WeatherInput({ value, onChange }: WeatherInputProps) {
  return (
    <section className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
        <label className="space-y-2 text-sm font-semibold text-ink">
          城市
          <input
            value={value.city || ""}
            onChange={(event) => onChange({ ...value, city: event.target.value })}
            placeholder="上海"
            className="h-12 w-full rounded-2xl border border-cocoa/10 bg-paper px-4 text-sm font-normal outline-none ring-blush/30 placeholder:text-ink/35 focus:ring-4"
          />
        </label>
        <label className="space-y-2 text-sm font-semibold text-ink">
          温度
          <input
            value={value.temperature}
            onChange={(event) => onChange({ ...value, temperature: Number(event.target.value) })}
            type="number"
            className="h-12 w-full rounded-2xl border border-cocoa/10 bg-paper px-4 text-sm font-normal outline-none ring-blush/30 focus:ring-4"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {conditions.map((condition) => (
          <button
            key={condition.value}
            type="button"
            onClick={() => onChange({ ...value, condition: condition.value })}
            className={`h-10 rounded-full border px-4 text-sm font-semibold transition ${
              value.condition === condition.value
                ? "border-blush bg-blush text-ink shadow-sm"
                : "border-cocoa/10 bg-paper text-ink/70 hover:bg-rose"
            }`}
          >
            {condition.label}
          </button>
        ))}
      </div>

      <input
        value={value.note || ""}
        onChange={(event) => onChange({ ...value, note: event.target.value })}
        placeholder="可选：早晚温差大、办公室冷、需要走很多路"
        className="h-12 w-full rounded-2xl border border-cocoa/10 bg-paper px-4 text-sm outline-none ring-blush/30 placeholder:text-ink/35 focus:ring-4"
      />
    </section>
  );
}
