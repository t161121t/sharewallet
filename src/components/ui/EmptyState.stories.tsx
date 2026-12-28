import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ReceiptText } from "lucide-react";
import Button from "./Button";
import Card from "./Card";
import EmptyState from "./EmptyState";

const meta = {
  title: "UI/EmptyState",
  component: EmptyState,
  tags: ["autodocs"],
  args: {
    icon: <ReceiptText size={22} />,
    title: "まだ支出がありません",
    description: "最初の支出を記録してみましょう。",
    action: <Button size="sm" variant="secondary">支出を入力</Button>,
  },
  decorators: [(Story) => <div className="max-w-xl"><Card><Story /></Card></div>],
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TitleOnly: Story = { args: { icon: undefined, description: undefined, action: undefined } };
