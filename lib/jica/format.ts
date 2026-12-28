export function formatNumber(value: number) {
  return new Intl.NumberFormat("zh-TW").format(value);
}

export function formatAsOf(asOf: string) {
  const [year, month, day] = asOf.split("-");
  if (!year || !month || !day) return asOf;
  return `${year}年${Number(month)}月${Number(day)}日`;
}
