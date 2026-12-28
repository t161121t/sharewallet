import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Badge from "./Badge";
import Card from "./Card";
import CategoryIconTile from "./CategoryIconTile";
import { List, ListItem } from "./List";
import MemberAvatar from "./MemberAvatar";

const meta = {
  title: "UI/List",
  component: List,
  tags: ["autodocs"],
  args: { children: null },
  decorators: [(Story) => <div className="max-w-xl"><Card padding="none"><Story /></Card></div>],
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Expenses: Story = {
  render: () => (
    <List>
      <ListItem leading={<CategoryIconTile category="食費" />} title="スーパーで買い出し" description="食費・渋谷シェアハウス" trailing={<span className="text-sm font-bold tabular-nums">¥3,480</span>} />
      <ListItem leading={<CategoryIconTile category="日用品" />} title="トイレットペーパー" description="日用品・渋谷シェアハウス" trailing={<span className="text-sm font-bold tabular-nums">¥698</span>} />
      <ListItem leading={<CategoryIconTile category="通信" />} title="Wi-Fi 12月分" description="通信・渋谷シェアハウス" trailing={<span className="text-sm font-bold tabular-nums">¥4,950</span>} />
    </List>
  ),
};

export const Members: Story = {
  render: () => (
    <List>
      <ListItem leading={<MemberAvatar name="田中 太郎" color="#1f3a68" size={32} />} title="田中 太郎" trailing={<Badge tone="primary">オーナー</Badge>} />
      <ListItem leading={<MemberAvatar name="鈴木 花子" color="#db2777" size={32} />} title="鈴木 花子" trailing={<Badge>メンバー</Badge>} />
    </List>
  ),
};

export const Links: Story = {
  render: () => (
    <List>
      <ListItem title="精算" description="誰が誰にいくら払うか" href="#" />
      <ListItem title="グループ設定" description="メンバー・招待リンク" href="#" />
    </List>
  ),
};
