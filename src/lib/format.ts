/** 金額を「¥1,234」形式で表示する */
export function formatYen(amount: number): string {
  return `¥${amount.toLocaleString("ja-JP")}`;
}

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

/** ISO文字列を「12/28(月)」形式で表示する */
export function formatMonthDayWithWeekday(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}（${WEEKDAYS[d.getDay()]}）`;
}

/** ISO文字列を「09:05」形式で表示する */
export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export { WEEKDAYS };

/**
 * 増減のある金額を「+¥1,234」「-¥1,234」形式で表示する。
 * formatYen にマイナスを渡すと「¥-1,234」となり読みにくいため、符号を¥の前に出す。
 */
export function formatSignedYen(amount: number): string {
  if (amount === 0) return formatYen(0);
  return `${amount > 0 ? "+" : "-"}${formatYen(Math.abs(amount))}`;
}
