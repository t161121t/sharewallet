import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CategoryIconTile from "@/components/ui/CategoryIconTile";
import { List, ListItem } from "@/components/ui/List";
import MonthNavigator from "@/components/ui/MonthNavigator";
import StatCard from "@/components/ui/StatCard";
import AppShell from "./AppShell";
import PageHeader from "./PageHeader";

const meta = {
  title: "Layout/AppShell",
  component: AppShell,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true, navigation: { pathname: "/dashboard" } },
  },
  // サイドバー・タブに表示するログインユーザー・選択中グループを localStorage に用意する
  beforeEach: () => {
    localStorage.setItem(
      "sharewallet_user",
      JSON.stringify({ id: "u1", name: "田中 太郎", email: "tanaka@example.com", color: "#1f3a68" }),
    );
    localStorage.setItem("sharewallet_selected_group_id", "g1");
  },
  args: { children: null },
  render: () => (
    <AppShell>
      <PageHeader
        title="ホーム"
        description="月ごとの支出をカレンダーで確認できます。"
        actions={
          <>
            <MonthNavigator value={{ year: 2026, month: 12 }} onChange={() => {}} />
            <Button leftIcon={<Plus size={16} />} className="hidden sm:inline-flex">支出を入力</Button>
          </>
        }
      />
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <StatCard emphasis className="col-span-2 lg:col-span-1" label="12月のあなたの支出" value="¥48,200" sub="先月 ¥52,300" />
          <StatCard label="記録した件数" value="23件" />
          <StatCard label="支出があった日" value="14日" />
        </div>
        <Card padding="none" title="12月28日の明細" description="2件の支出">
          <List>
            <ListItem leading={<CategoryIconTile category="食費" />} title="スーパーで買い出し" description="食費・渋谷シェアハウス" trailing={<span className="text-sm font-bold">¥3,480</span>} />
            <ListItem leading={<CategoryIconTile category="日用品" />} title="洗剤" description="日用品・渋谷シェアハウス" trailing={<span className="text-sm font-bold">¥398</span>} />
          </List>
        </Card>
      </div>
    </AppShell>
  ),
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};

export const Mobile: Story = { globals: { viewport: { value: "mobile2" } } };
