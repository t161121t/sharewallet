import type { ReactNode } from "react";
import { Info } from "lucide-react";
import Tooltip from "./Tooltip";

type InfoTipProps = {
  content: ReactNode;
  align?: "center" | "start" | "end";
  side?: "top" | "bottom";
};

/** 見出しやラベルの横に置く「ⓘ」。補足説明をツールチップで出す */
export default function InfoTip({ content, align = "center", side = "top" }: InfoTipProps) {
  return (
    <Tooltip content={content} align={align} side={side}>
      <button
        type="button"
        aria-label="説明を表示"
        className="inline-grid h-5 w-5 place-items-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-primary-500"
      >
        <Info size={14} />
      </button>
    </Tooltip>
  );
}
