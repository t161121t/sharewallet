import type { CategoryName } from "@/types";

/** カテゴリごとの表示色(ダッシュボード・履歴・分析で共通) */
export const CATEGORY_COLORS: Record<CategoryName, string> = {
  貯金: "#16a34a",
  住居: "#ea580c",
  交通: "#0284c7",
  食費: "#dc2626",
  娯楽: "#7c3aed",
  医療: "#db2777",
  日用品: "#d97706",
  通信: "#0891b2",
  美容: "#c026d3",
  教育: "#4f46e5",
  その他: "#64748b",
};

export function categoryColor(category: CategoryName): string {
  return CATEGORY_COLORS[category] ?? CATEGORY_COLORS["その他"];
}
