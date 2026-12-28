import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Badge from "./Badge";

const meta = {
  title: "UI/Badge",
  component: Badge,
  tags: ["autodocs"],
  args: { children: "メンバー", tone: "neutral" },
  argTypes: { tone: { control: "inline-radio", options: ["neutral", "primary", "success", "warning", "danger"] } },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge tone="neutral">メンバー</Badge>
      <Badge tone="primary">オーナー</Badge>
      <Badge tone="success">合計 100%</Badge>
      <Badge tone="warning">要確認</Badge>
      <Badge tone="danger">先月比 +12.5%</Badge>
    </div>
  ),
};
