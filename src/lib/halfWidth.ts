/**
 * 全角で入力された英数字・記号を半角にそろえる(NFKC正規化)。
 * 例: "１２３" → "123"、"ｔａｎａｋａ＠ｅｘａｍｐｌｅ．ｃｏｍ" → "tanaka@example.com"
 */
export function toHalfWidth(value: string): string {
  return value.normalize("NFKC");
}

/** 全角数字も受け付けて、数字だけを取り出す(例: "１，２００円" → "1200") */
export function toDigits(value: string): string {
  return toHalfWidth(value).replace(/[^0-9]/g, "");
}

/** メールアドレスを半角・前後空白なしにそろえる */
export function normalizeEmail(value: string): string {
  return toHalfWidth(value).trim();
}
