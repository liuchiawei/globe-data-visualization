import { formatNumber } from "@/lib/jica/format";
import { countryLabel } from "@/lib/jica/metrics";
import { PROGRAM_LABELS, PROGRAMS, type JicaCountry } from "@/lib/jica/types";

export function CountryDetail({
  country,
  hoverCountry,
}: {
  country: JicaCountry | null;
  hoverCountry: JicaCountry | null;
}) {
  const current = country ?? hoverCountry;

  if (!current) {
    return (
      <div className="border border-white/10 bg-white/4 p-3 text-sm text-slate-400">
        將游標移到國家或弧線，或點選排行榜，即可查看詳情。
      </div>
    );
  }

  return (
    <div className="border border-white/10 bg-white/4 p-3">
      <p className="text-[11px] tracking-[0.16em] text-teal-100/60 uppercase">國家詳情</p>
      <h2 className="mt-1 text-lg text-teal-50">{countryLabel(current)}</h2>
      <p className="text-sm text-slate-300">{current.region}</p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-slate-400">派遣中</dt>
          <dd className="font-mono text-teal-50">
            {formatNumber(current.active)}
            <span className="ml-1 text-xs text-slate-400">女性 {formatNumber(current.activeFemale)}</span>
          </dd>
        </div>
        <div>
          <dt className="text-slate-400">累計</dt>
          <dd className="font-mono text-teal-50">
            {formatNumber(current.cumulative)}
            <span className="ml-1 text-xs text-slate-400">女性 {formatNumber(current.cumulativeFemale)}</span>
          </dd>
        </div>
      </dl>
      <div className="mt-3 space-y-2">
        {PROGRAMS.map((program) => {
          const slice = current.byProgram[program];
          return (
            <div key={program} className="border-t border-white/8 pt-2 text-sm">
              <p className="text-slate-300">{PROGRAM_LABELS[program]}</p>
              <p className="font-mono text-xs text-teal-100">
                派遣中 {formatNumber(slice.active)} · 累計 {formatNumber(slice.cumulative)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
