const DEFAULT_PATH = "/dashboard";

/**
 * ログイン後の移動先として安全なパスだけを通す(オープンリダイレクト対策)。
 * - 自サイト内の絶対パス("/" で始まる)だけを許可する
 * - "//evil.com" や "/\evil.com" はブラウザが別サイトとして解釈するので拒否する
 * - それ以外は既定の /dashboard にする
 */
export function sanitizeNextPath(value: string | null | undefined, fallback = DEFAULT_PATH): string {
  if (!value || typeof value !== "string") return fallback;
  if (!value.startsWith("/")) return fallback;
  if (value.startsWith("//") || value.startsWith("/\\")) return fallback;
  // 制御文字(改行など)を含むものも拒否する
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
  return value;
}
