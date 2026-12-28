import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import Tooltip from "./Tooltip";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  /** アイコンだけのボタンは見た目にラベルが無いため、読み上げ用ラベルを必須にする */
  "aria-label": string;
  icon: ReactNode;
  tone?: "neutral" | "danger";
  size?: "sm" | "md";
  /** aria-label をツールチップとして出すか(既定: 出す)。文字列を渡すとその文言を出す */
  tooltip?: boolean | string;
  /** ツールチップの横方向の揃え */
  tooltipAlign?: "center" | "start" | "end";
};

/** アイコンだけのボタン(編集・削除・月送りなど) */
export default function IconButton({
  icon,
  tone = "neutral",
  size = "md",
  className,
  type = "button",
  tooltip = true,
  tooltipAlign = "center",
  ...rest
}: IconButtonProps) {
  const button = (
    <button
      type={type}
      className={cn(
        "inline-grid place-items-center rounded-[var(--radius-control)] transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
        "disabled:cursor-not-allowed disabled:opacity-40",
        size === "sm" ? "h-8 w-8" : "h-9 w-9",
        tone === "danger"
          ? "text-red-600 hover:bg-red-50 active:bg-red-100"
          : "text-slate-500 hover:bg-slate-100 hover:text-slate-700 active:bg-slate-200",
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  );
  if (!tooltip) return button;
  const label = typeof tooltip === "string" ? tooltip : rest["aria-label"];
  return (
    <Tooltip content={label} align={tooltipAlign} describe={typeof tooltip === "string"}>
      {button}
    </Tooltip>
  );
}
