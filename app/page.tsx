import { Suspense } from "react";
import { JicaDashboard } from "@/components/jica-dashboard";
import { loadJicaData } from "@/lib/jica/load-data";

async function DashboardData() {
  const result = await loadJicaData();

  if (!result.data || result.data.countries.length === 0) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#071018] px-6 text-center text-slate-200">
        <div>
          <h1 className="text-2xl text-teal-50">目前沒有可顯示的派遣資料</h1>
          <p className="mt-2 text-sm text-slate-400">
            {result.error ?? "請先執行 pnpm data:fetch 產生已保存 JSON。"}
          </p>
        </div>
      </main>
    );
  }

  return <JicaDashboard data={result.data} error={result.error} unmapped={result.unmapped} />;
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-[#071018] text-sm text-teal-100/70">
          正在讀取派遣資料…
        </main>
      }
    >
      <DashboardData />
    </Suspense>
  );
}
