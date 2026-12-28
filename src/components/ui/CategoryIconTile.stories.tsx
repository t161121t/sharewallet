import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CATEGORY_COLORS } from "@/lib/categories";
import type { CategoryName } from "@/types";
import CategoryIconTile from "./CategoryIconTile";

const meta = {
  title: "UI/CategoryIconTile",
  component: CategoryIconTile,
  tags: ["autodocs"],
  args: { category: "食費", size: 36 },
} satisfies Meta<typeof CategoryIconTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllCategories: Story = {
  render: () => (
    <div className="grid grid-cols-4 gap-4 sm:grid-cols-6">
      {(Object.keys(CATEGORY_COLORS) as CategoryName[]).map((c) => (
        <div key={c} className="flex flex-col items-center gap-1.5">
          <CategoryIconTile category={c} />
          <span className="text-xs text-slate-600">{c}</span>
        </div>
      ))}
    </div>
  ),
};
