import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Alert from "./Alert";

const meta = {
  title: "UI/Alert",
  component: Alert,
  tags: ["autodocs"],
  args: { tone: "info", children: "レシートを撮影すると、金額とジャンルを自動で入力します。" },
  decorators: [(Story) => <div className="max-w-xl"><Story /></div>],
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};

export const Success: Story = { args: { tone: "success", title: "保存しました", children: "プロフィールを更新しました。" } };

export const Warning: Story = { args: { tone: "warning", children: "読み取り精度が低い可能性があります。内容をご確認ください。" } };

export const Danger: Story = { args: { tone: "danger", children: "支出の取得に失敗しました。もう一度お試しください。" } };
