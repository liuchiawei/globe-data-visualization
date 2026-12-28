import { formatAsOf } from "@/lib/jica/format";

export function SourceNote({
  asOf,
  sourceUrl,
  usedFallback,
  error,
}: {
  asOf: string;
  sourceUrl: string;
  usedFallback: boolean;
  error: string | null;
}) {
  return (
    <div className="space-y-1 text-[12px] leading-5 text-slate-300">
      <p>
        出典：JICA海外協力隊 事業実績／派遣実績（{formatAsOf(asOf)}現在）
      </p>
      <p>
        <a className="text-teal-200 underline underline-offset-2" href={sourceUrl} target="_blank" rel="noreferrer">
          官方派遣實績頁
        </a>
      </p>
      {usedFallback ? (
        <p className="text-amber-200">即時抓取失敗，目前使用已保存資料（資料日期 {formatAsOf(asOf)}）。</p>
      ) : null}
      {error && usedFallback ? <p className="text-slate-400">原因：{error}</p> : null}
    </div>
  );
}
