import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { SettlementTransaction } from "@/types";
import BalanceCard from "./BalanceCard";

const toSato: SettlementTransaction = {
  fromUserId: "u1", fromUserName: "田中 太郎", fromUserColor: "#1f3a68",
  toUserId: "u3", toUserName: "佐藤 次郎", toUserColor: "#16a34a", amount: 2310,
};
const fromSuzuki: SettlementTransaction = {
  fromUserId: "u2", fromUserName: "鈴木 花子", fromUserColor: "#db2777",
  toUserId: "u3", toUserName: "佐藤 次郎", toUserColor: "#16a34a", amount: 8420,
};

const meta = {
  title: "UI/BalanceCard",
  component: BalanceCard,
  tags: ["autodocs"],
  args: { groupName: "渋谷シェアハウス", href: "/groups/g1/settlement" },
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
} satisfies Meta<typeof BalanceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 自分が支払う側 */
export const Pay: Story = { args: { myBalance: { balance: -2310, pays: [toSato], receives: [] } } };

/** 自分が受け取る側(複数人から) */
export const Receive: Story = {
  args: { myBalance: { balance: 10730, pays: [], receives: [fromSuzuki, toSato] } },
};

/** 貸し借りなし(精算済み・支出0件) */
export const Settled: Story = { args: { myBalance: { balance: 0, pays: [], receives: [] } } };

/** 2人グループ(同棲・夫婦): 今月どちらが多く立て替えたかの比較つき */
export const Couple: Story = {
  args: {
    groupName: "ふたりの生活費",
    myBalance: { balance: -6200, pays: [{ ...toSato, toUserId: "u2", toUserName: "鈴木 花子", toUserColor: "#db2777", amount: 6200 }], receives: [] },
    paidComparison: {
      caption: "12月の立て替え",
      people: [
        { id: "u1", name: "あなた", color: "#1f3a68", amount: 41800 },
        { id: "u2", name: "鈴木 花子", color: "#db2777", amount: 54200 },
      ],
    },
  },
};

/** 読み込み中 */
export const Loading: Story = { args: { myBalance: undefined } };

/** グループ未参加の新規ユーザー */
export const NoGroup: Story = { args: { noGroup: true, href: undefined } };
