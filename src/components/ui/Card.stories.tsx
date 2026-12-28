import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Button from "./Button";
import Card from "./Card";
import { List, ListItem } from "./List";

const meta = {
  title: "UI/Card",
  component: Card,
  tags: ["autodocs"],
  args: {
    title: "基本情報",
    description: "グループのメンバーに表示される情報です",
    children: <p className="text-sm text-slate-600">カードの本文がここに入ります。</p>,
  },
  decorators: [(Story) => <div className="max-w-xl"><Story /></div>],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithActionsAndFooter: Story = {
  args: {
    actions: <Button size="sm" variant="outline">編集</Button>,
    footer: (
      <>
        <Button variant="outline">キャンセル</Button>
        <Button>変更を保存</Button>
      </>
    ),
  },
};

export const WithList: Story = {
  args: {
    title: "メンバー",
    description: "3人が参加しています",
    padding: "none",
    children: (
      <List>
        <ListItem title="田中 太郎" description="tanaka@example.com" />
        <ListItem title="鈴木 花子" description="suzuki@example.com" />
        <ListItem title="佐藤 次郎" description="sato@example.com" />
      </List>
    ),
  },
};

export const BodyOnly: Story = { args: { title: undefined, description: undefined } };
