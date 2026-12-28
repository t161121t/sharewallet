import { describe, expect, it } from "vitest";
import { normalizeEmail, toDigits, toHalfWidth } from "./halfWidth";

describe("halfWidth", () => {
  it("全角英数字を半角にする", () => {
    expect(toHalfWidth("ＡＢＣ１２３")).toBe("ABC123");
  });

  it("全角の数字・カンマ・単位から数字だけを取り出す", () => {
    expect(toDigits("１，２００円")).toBe("1200");
    expect(toDigits("3,480")).toBe("3480");
    expect(toDigits("あいう")).toBe("");
  });

  it("全角のメールアドレスを半角にして前後の空白を除く", () => {
    expect(normalizeEmail("　ｔａｎａｋａ＠ｅｘａｍｐｌｅ．ｃｏｍ ")).toBe("tanaka@example.com");
  });
});
