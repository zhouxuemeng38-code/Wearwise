"use client";

import { Button } from "@/components/ui/button";
import { readBodyProfile, saveBodyProfile } from "@/lib/db";
import { createId } from "@/lib/utils";
import type { BodyProfile, BodyScale, LegRatioType, WaistlineType } from "@/types/body";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const goalOptions = ["显高", "遮胯", "遮手臂", "显瘦", "优化比例", "别太紧身"];
const avoidOptions = ["太紧身", "压身高", "显肩宽", "卡胯", "太幼态", "太正式"];

export function BodyProfileView() {
  const [profile, setProfile] = useState<BodyProfile>(() => createEmptyProfile());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setProfile(readBodyProfile() || createEmptyProfile());
  }, []);

  function update(next: Partial<BodyProfile>) {
    setSaved(false);
    setProfile((current) => ({ ...current, ...next, updatedAt: new Date().toISOString() }));
  }

  function save() {
    saveBodyProfile(profile);
    setSaved(true);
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
        <Link href="/inspirations">
          <Button variant="secondary" className="h-10 min-h-10 px-3">
            灵感库
          </Button>
        </Link>
      </div>

      <section className="mb-6 rounded-[36px] bg-paper p-6 shadow-note ring-1 ring-cocoa/8 sm:p-8">
        <p className="text-sm font-black text-cocoa">我的身材档案</p>
        <h1 className="mt-2 text-4xl font-black leading-tight text-ink">让“喜欢”变成更适合自己</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-ink/60 sm:text-base">
          第一版采用自填结构化数据，不做自动身材测量或复杂人体建模。
        </p>
      </section>

      <section className="grid gap-5 rounded-[32px] bg-paper p-5 shadow-note ring-1 ring-cocoa/8 md:grid-cols-2">
        <NumberField label="身高 cm" value={profile.height} onChange={(height) => update({ height })} />
        <NumberField label="体重 kg（可选）" value={profile.weight} onChange={(weight) => update({ weight })} />

        <Segment
          label="肩宽感知"
          value={profile.shoulderType}
          options={[
            ["narrow", "偏窄"],
            ["medium", "适中"],
            ["wide", "偏宽"]
          ]}
          onChange={(shoulderType) => update({ shoulderType })}
        />
        <Segment
          label="腰线位置"
          value={profile.waistlineType}
          options={[
            ["low", "偏低"],
            ["medium", "适中"],
            ["high", "偏高"]
          ]}
          onChange={(waistlineType) => update({ waistlineType })}
        />
        <Segment
          label="胯宽感知"
          value={profile.hipType}
          options={[
            ["narrow", "偏窄"],
            ["medium", "适中"],
            ["wide", "偏宽"]
          ]}
          onChange={(hipType) => update({ hipType })}
        />
        <Segment
          label="腿长比例"
          value={profile.legRatioType}
          options={[
            ["shorter", "偏短"],
            ["balanced", "均衡"],
            ["longer", "偏长"]
          ]}
          onChange={(legRatioType) => update({ legRatioType })}
        />

        <ToggleGroup
          label="想突出 / 想达成"
          values={profile.fitGoals}
          options={goalOptions}
          onChange={(fitGoals) => update({ fitGoals })}
        />
        <ToggleGroup
          label="想弱化 / 想避开"
          values={profile.avoidPoints}
          options={avoidOptions}
          onChange={(avoidPoints) => update({ avoidPoints })}
        />

        <label className="space-y-2 text-sm font-black text-ink md:col-span-2">
          其他补充
          <textarea
            value={profile.notes || ""}
            onChange={(event) => update({ notes: event.target.value })}
            placeholder="例如：办公室冷、喜欢宽松但不想显拖沓、不喜欢太甜的搭配。"
            className="min-h-28 w-full resize-none rounded-[24px] border border-cocoa/10 bg-white px-4 py-4 text-sm font-normal leading-6 outline-none ring-blush/30 placeholder:text-ink/35 focus:ring-4"
          />
        </label>

        <div className="md:col-span-2">
          <Button className="w-full" onClick={save}>
            <Save size={18} />
            保存身材档案
          </Button>
          {saved ? <p className="mt-3 text-center text-sm font-bold text-moss">已保存，推荐会纳入身材适配解释。</p> : null}
        </div>
      </section>
    </main>
  );
}

function createEmptyProfile(): BodyProfile {
  const now = new Date().toISOString();
  return {
    id: createId("body"),
    shoulderType: "medium",
    waistlineType: "medium",
    hipType: "medium",
    legRatioType: "balanced",
    fitGoals: [],
    avoidPoints: [],
    notes: "",
    createdAt: now,
    updatedAt: now
  };
}

function NumberField({
  label,
  value,
  onChange
}: {
  label: string;
  value?: number;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <label className="space-y-2 text-sm font-black text-ink">
      {label}
      <input
        type="number"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value ? Number(event.target.value) : undefined)}
        className="h-12 w-full rounded-2xl border border-cocoa/10 bg-white px-4 text-sm font-normal outline-none ring-blush/30 focus:ring-4"
      />
    </label>
  );
}

function Segment<T extends BodyScale | WaistlineType | LegRatioType>({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: T;
  options: Array<[T, string]>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-black text-ink">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        {options.map(([optionValue, optionLabel]) => (
          <button
            key={optionValue}
            type="button"
            onClick={() => onChange(optionValue)}
            className={`h-11 rounded-full border text-sm font-bold transition ${
              value === optionValue ? "border-clay bg-clay text-white" : "border-cocoa/10 bg-white text-ink/65 hover:bg-rose"
            }`}
          >
            {optionLabel}
          </button>
        ))}
      </div>
    </div>
  );
}

function ToggleGroup({
  label,
  values,
  options,
  onChange
}: {
  label: string;
  values: string[];
  options: string[];
  onChange: (value: string[]) => void;
}) {
  function toggle(option: string) {
    onChange(values.includes(option) ? values.filter((value) => value !== option) : [...values, option]);
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-black text-ink">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => toggle(option)}
            className={`h-10 rounded-full border px-4 text-sm font-bold transition ${
              values.includes(option) ? "border-moss bg-sage text-ink" : "border-cocoa/10 bg-white text-ink/65 hover:bg-rose"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
