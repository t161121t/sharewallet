import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Plus, Trash2 } from "lucide-react";
import Button from "./Button";

const meta = {
  title: "UI/Button",
  component: Button,
  tags: ["autodocs"],
  args: { children: "保存する", variant: "primary", size: "md" },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "outline", "ghost", "danger", "dangerOutline"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary">主要な操作</Button>
      <Button variant="secondary">サブ操作</Button>
      <Button variant="outline">キャンセル</Button>
      <Button variant="ghost">リンク風</Button>
      <Button variant="danger">削除する</Button>
      <Button variant="dangerOutline">グループを削除</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">小 (sm)</Button>
      <Button size="md">中 (md)</Button>
      <Button size="lg">大 (lg)</Button>
    </div>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button leftIcon={<Plus size={16} />}>支出を入力</Button>
      <Button variant="dangerOutline" leftIcon={<Trash2 size={16} />}>
        削除
      </Button>
    </div>
  ),
};

export const Loading: Story = { args: { loading: true, children: "送信中" } };

export const Disabled: Story = { args: { disabled: true } };

export const FullWidth: Story = {
  args: { fullWidth: true, size: "lg", children: "ログイン" },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
};

export const AsLink: Story = { args: { href: "/expense", children: "リンクとして描画" } };
