import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Plus, Scale, Settings } from "lucide-react";
import Button from "@/components/ui/Button";
import MonthNavigator from "@/components/ui/MonthNavigator";
import PageHeader from "./PageHeader";

const meta = {
  title: "Layout/PageHeader",
  component: PageHeader,
  tags: ["autodocs"],
  args: { title: "支出履歴", description: "渋谷シェアハウス の支出一覧" },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithActions: Story = {
  args: {
    actions: (
      <>
        <Button variant="outline" leftIcon={<Settings size={16} />}>グループ設定</Button>
        <Button leftIcon={<Scale size={16} />}>精算を確認</Button>
      </>
    ),
  },
};

export const WithMonthNavigator: Story = {
  args: {
    title: "ホーム",
    description: "月ごとの支出をカレンダーで確認できます。",
    actions: (
      <>
        <MonthNavigator value={{ year: 2026, month: 12 }} onChange={() => {}} />
        <Button leftIcon={<Plus size={16} />}>支出を入力</Button>
      </>
    ),
  },
};

export const WithBackLink: Story = {
  args: { title: "グループ設定", back: { href: "/expense/history", label: "支出履歴に戻る" } },
};
