import { describe, expect, it } from "vitest";
import { formatSignedYen } from "@/lib/format";
import { getMyBalance } from "@/lib/myBalance";
import type { SettlementResult } from "@/types";

const settlement: SettlementResult = {
  transactions: [
    { fromUserId: "b", fromUserName: "B", fromUserColor: "#000", toUserId: "c", toUserName: "C", toUserColor: "#000", amount: 800 },
    { fromUserId: "a", fromUserName: "A", fromUserColor: "#000", toUserId: "c", toUserName: "C", toUserColor: "#000", amount: 200 },
  ],
  memberBalances: [
    { userId: "c", userName: "C", userColor: "#000", balance: 1000 },
    { userId: "a", userName: "A", userColor: "#000", balance: -200 },
    { userId: "b", userName: "B", userColor: "#000", balance: -800 },
  ],
  totalExpenseAmount: 3000,
  expenseCount: 2,
};

describe("getMyBalance", () => {
  it("支払う側は負の残高と支払先だけを返す", () => {
    const me = getMyBalance(settlement, "a");
    expect(me.balance).toBe(-200);
    expect(me.pays.map((tx) => tx.toUserId)).toEqual(["c"]);
    expect(me.receives).toEqual([]);
  });

  it("受け取る側は複数の受取元を返す", () => {
    const me = getMyBalance(settlement, "c");
    expect(me.balance).toBe(1000);
    expect(me.receives.map((tx) => tx.fromUserId)).toEqual(["b", "a"]);
  });

  it("グループにいない・精算対象外なら0", () => {
    expect(getMyBalance(settlement, "z")).toEqual({ balance: 0, pays: [], receives: [] });
  });
});

describe("formatSignedYen", () => {
  it("符号を¥の前に付ける", () => {
    expect(formatSignedYen(1234)).toBe("+¥1,234");
    expect(formatSignedYen(-2310)).toBe("-¥2,310");
    expect(formatSignedYen(0)).toBe("¥0");
  });
});
