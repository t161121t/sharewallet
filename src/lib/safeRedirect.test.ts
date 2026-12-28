import { describe, expect, it } from "vitest";
import { sanitizeNextPath } from "./safeRedirect";

describe("sanitizeNextPath", () => {
  it("自サイト内のパスはそのまま通す", () => {
    expect(sanitizeNextPath("/invite/abc?x=1")).toBe("/invite/abc?x=1");
  });

  it("空・未指定なら /dashboard", () => {
    expect(sanitizeNextPath(null)).toBe("/dashboard");
    expect(sanitizeNextPath("")).toBe("/dashboard");
  });

  it("別サイトへのURLは拒否する(オープンリダイレクト対策)", () => {
    expect(sanitizeNextPath("https://evil.example.com")).toBe("/dashboard");
    expect(sanitizeNextPath("//evil.example.com")).toBe("/dashboard");
    expect(sanitizeNextPath("/\\evil.example.com")).toBe("/dashboard");
    expect(sanitizeNextPath("javascript:alert(1)")).toBe("/dashboard");
  });

  it("改行などの制御文字を含むものは拒否する", () => {
    expect(sanitizeNextPath("/dashboard\r\nSet-Cookie: x=1")).toBe("/dashboard");
  });
});
