import CategoryIcon from "@/components/icons/CategoryIcon";
import { categoryColor } from "@/lib/categories";
import type { CategoryName } from "@/types";

type CategoryIconTileProps = {
  category: CategoryName;
  /** タイルの一辺(px) */
  size?: number;
};

/** カテゴリ色の薄い背景にカテゴリアイコンを載せた四角いタイル */
export default function CategoryIconTile({ category, size = 36 }: CategoryIconTileProps) {
  const color = categoryColor(category);
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[var(--radius-control)]"
      style={{ width: size, height: size, backgroundColor: `${color}14`, color }}
      aria-hidden
    >
      <CategoryIcon category={category} size={Math.round(size * 0.52)} />
    </span>
  );
}
