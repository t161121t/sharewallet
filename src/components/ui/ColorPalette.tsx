"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export const PALETTE = [
  { color: "#1f3a68", label: "ネイビー" },
  { color: "#2563eb", label: "ブルー" },
  { color: "#0891b2", label: "シアン" },
  { color: "#0d9488", label: "ティール" },
  { color: "#16a34a", label: "グリーン" },
  { color: "#ca8a04", label: "イエロー" },
  { color: "#ea580c", label: "オレンジ" },
  { color: "#dc2626", label: "レッド" },
  { color: "#db2777", label: "ピンク" },
  { color: "#9333ea", label: "パープル" },
  { color: "#c9a227", label: "ゴールド" },
  { color: "#475569", label: "スレート" },
];

type ColorPaletteProps = {
  value: string;
  onChange: (color: string) => void;
  /** 色の候補。省略時は PALETTE */
  colors?: { color: string; label: string }[];
  "aria-label"?: string;
};

/** 色を1つ選ぶパレット(グループのテーマカラー・アイコン色) */
export default function ColorPalette({ value, onChange, colors = PALETTE, ...rest }: ColorPaletteProps) {
  const activeIndex = Math.max(
    0,
    colors.findIndex((p) => p.color.toLowerCase() === value.toLowerCase()),
  );

  // ラジオボタンの標準的な操作: 矢印キーで選択を移動し、Tabではグループ全体を1回で抜ける
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let next: number | null = null;
    if (e.key in keys) next = (activeIndex + keys[e.key] + colors.length) % colors.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = colors.length - 1;
    if (next === null) return;
    e.preventDefault();
    onChange(colors[next].color);
    const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={rest["aria-label"] ?? "色を選択"}
      className="flex flex-wrap gap-2"
      onKeyDown={handleKeyDown}
    >
      {colors.map((p, index) => {
        const active = value.toLowerCase() === p.color.toLowerCase();
        return (
          <button
            key={p.color}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={index === activeIndex ? 0 : -1}
            aria-label={p.label}
            title={p.label}
            onClick={() => onChange(p.color)}
            className={cn(
              "grid h-8 w-8 place-items-center rounded-full transition-shadow",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
              active ? "ring-2 ring-slate-900 ring-offset-2" : "hover:ring-2 hover:ring-slate-300 hover:ring-offset-1",
            )}
            style={{ backgroundColor: p.color }}
          >
            {active && <Check size={16} strokeWidth={3} className="text-white" />}
          </button>
        );
      })}
    </div>
  );
}
