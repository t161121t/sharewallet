import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Badge from "./Badge";
import StatCard from "./StatCard";

const meta = {
  title: "UI/StatCard",
  component: StatCard,
  tags: ["autodocs"],
  args: { label: "12月のあなたの支出", value: "¥48,200", sub: "先月 ¥52,300" },
  decorators: [(Story) => <div className="max-w-xs"><Story /></div>],
} satisfies Meta<typeof StatCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Emphasis: Story = {
  args: { emphasis: true, badge: <Badge tone="success">先月比 -7.8%</Badge> },
};

export const Grid: Story = {
  decorators: [(Story) => <div className="max-w-3xl"><Story /></div>],
  render: () => (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      <StatCard emphasis className="col-span-2 lg:col-span-1" label="12月のあなたの支出" value="¥48,200" sub="先月 ¥52,300" />
      <StatCard label="記録した件数" value="23件" />
      <StatCard label="支出があった日" value="14日" />
    </div>
  ),
};
