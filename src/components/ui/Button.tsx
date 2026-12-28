import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import Spinner from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "dangerOutline";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "bg-accent-400 text-primary-900 hover:bg-accent-500 active:bg-accent-600 shadow-[var(--shadow-card)]",
  secondary: "bg-primary-50 text-primary-700 hover:bg-primary-100 active:bg-primary-200",
  outline: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 active:bg-slate-100",
  ghost: "bg-transparent text-slate-700 hover:bg-slate-100 active:bg-slate-200",
  danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
  dangerOutline: "bg-white text-red-600 border border-red-300 hover:bg-red-50 active:bg-red-100",
};

// スマホ(sm未満)は指で押すため1段高くする(PCの見た目は変えない)
const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: "h-9 sm:h-8 px-3 text-sm gap-1.5",
  md: "h-11 sm:h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 親要素の横幅いっぱいに広げる */
  fullWidth?: boolean;
  /** 送信中など。スピナーを表示し、クリックを無効にする */
  loading?: boolean;
  /** ラベルの左に置くアイコン */
  leftIcon?: ReactNode;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps>;

type ButtonAsLink = CommonProps & {
  /** 指定するとリンク(<a>)として描画する */
  href: string;
  "aria-label"?: string;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function buttonClassName({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: Pick<CommonProps, "variant" | "size" | "fullWidth" | "className">) {
  return cn(
    "inline-flex items-center justify-center rounded-[var(--radius-control)] font-bold whitespace-nowrap select-none",
    "transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
    "disabled:cursor-not-allowed disabled:opacity-50",
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    fullWidth && "w-full",
    className,
  );
}

/**
 * アプリ共通のボタン。
 * - 画面の主要な操作は `primary` を1つだけ置く
 * - 補助的な操作は `outline` / `ghost`、取り消せない操作は `danger` を使う
 * - `href` を渡すと Next.js の `<Link>` として描画される
 */
export default function Button(props: ButtonProps) {
  if ("href" in props && props.href !== undefined) {
    const { variant, size, fullWidth, leftIcon, className, children, href } = props;
    return (
      <Link
        href={href}
        className={buttonClassName({ variant, size, fullWidth, className })}
        aria-label={props["aria-label"]}
      >
        {leftIcon}
        <span>{children}</span>
      </Link>
    );
  }

  const {
    variant,
    size,
    fullWidth,
    loading = false,
    leftIcon,
    className,
    children,
    disabled,
    type = "button",
    ...rest
  } = props as ButtonAsButton;

  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner size={size === "sm" ? 14 : 16} label="処理中" /> : leftIcon}
      <span>{children}</span>
    </button>
  );
}
