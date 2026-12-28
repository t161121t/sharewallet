import type { ReactNode } from "react";
import { ChartColumn, House, ReceiptText, SquarePen } from "lucide-react";

export type NavItem = {
  href: string;
  /** サイドバーでの表示名 */
  label: string;
  /** スマホ下部タブでの短い表示名 */
  shortLabel: string;
  icon: ReactNode;
};

const ICON = { size: 20, strokeWidth: 1.9 } as const;

/** メインナビゲーション(サイドバー・下部タブで共通) */
export const MAIN_NAV: NavItem[] = [
  { href: "/dashboard", label: "ホーム", shortLabel: "ホーム", icon: <House {...ICON} /> },
  { href: "/expense", label: "支出を入力", shortLabel: "入力", icon: <SquarePen {...ICON} /> },
  { href: "/expense/history", label: "支出履歴", shortLabel: "履歴", icon: <ReceiptText {...ICON} /> },
  { href: "/analysis", label: "分析", shortLabel: "分析", icon: <ChartColumn {...ICON} /> },
];

export function isActivePath(pathname: string, href: string) {
  return pathname === href;
}
