import type { SettlementResult, SettlementTransaction } from "@/types";

export type MyBalance = {
  /** 正: 受け取る額、負: 支払う額、0: 精算済み */
  balance: number;
  /** 自分が支払う相手ごとの送金 */
  pays: SettlementTransaction[];
  /** 自分が受け取る相手ごとの送金 */
  receives: SettlementTransaction[];
};

/**
 * グループ全体の精算結果から「自分がいくら払う/もらうか」だけを取り出す。
 * ホームと精算画面で、利用者本人の立場をいちばん大きく見せるために使う。
 */
export function getMyBalance(settlement: SettlementResult, userId: string): MyBalance {
  const balance = settlement.memberBalances.find((mb) => mb.userId === userId)?.balance ?? 0;
  return {
    balance,
    pays: settlement.transactions.filter((tx) => tx.fromUserId === userId),
    receives: settlement.transactions.filter((tx) => tx.toUserId === userId),
  };
}
