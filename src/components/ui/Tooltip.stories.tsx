import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Pencil, Trash2 } from "lucide-react";
import Button from "./Button";
import Card from "./Card";
import IconButton from "./IconButton";
import InfoTip from "./InfoTip";
import StatCard from "./StatCard";
import Tooltip from "./Tooltip";

const meta = {
  title: "UI/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  args: { content: "この内容で登録します", children: <Button>登録する</Button> },
  decorators: [(Story) => <div className="flex min-h-40 items-end gap-6 p-6"><Story /></div>],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Bottom: Story = { args: { side: "bottom" }, decorators: [(Story) => <div className="pb-24"><Story /></div>] };

/** IconButton は aria-label(または tooltip に渡した文言)を自動でツールチップに出す */
export const OnIconButtons: Story = {
  render: () => (
    <div className="flex gap-1">
      <IconButton aria-label="この支出を編集" tooltip="編集" icon={<Pencil size={16} />} />
      <IconButton aria-label="この支出を削除" tooltip="削除" tone="danger" icon={<Trash2 size={16} />} />
    </div>
  ),
};

/** 見出し・指標の横の「ⓘ」 */
export const Info: Story = {
  render: () => (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <StatCard label="1人あたり" info="合計をメンバー数で割った金額" value="¥13,043" />
      <Card title="残高" info="プラスは受け取る額、マイナスは支払う額です">
        <p className="text-sm text-slate-600">
          ラベルの横にも置けます <InfoTip content="単体でも使えます" />
        </p>
      </Card>
    </div>
  ),
};
