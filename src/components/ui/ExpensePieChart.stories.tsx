import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { categoryColor } from "@/lib/categories";
import type { CategoryName } from "@/types";
import ExpensePieChart from "./ExpensePieChart";

const sample = (
  [
    ["食費", 18400],
    ["住居", 30000],
    ["日用品", 3200],
    ["通信", 4950],
    ["娯楽", 6500],
  ] as [CategoryName, number][]
).map(([name, value]) => ({ name, value, color: categoryColor(name) }));

const meta = {
  title: "UI/ExpensePieChart",
  component: ExpensePieChart,
  tags: ["autodocs"],
  args: { data: sample, size: 220 },
  decorators: [(Story) => <div className="max-w-md rounded-lg border border-slate-200 bg-white p-5"><Story /></div>],
} satisfies Meta<typeof ExpensePieChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = { args: { data: [] } };
