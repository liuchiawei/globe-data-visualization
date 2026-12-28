import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { JicaDashboard } from "@/components/jica-dashboard";
import { routing } from "@/i18n/routing";
import { loadJicaData } from "@/lib/jica/load-data";

async function DashboardData() {
  const result = await loadJicaData();
  const t = await getTranslations("Empty");
  const tErrors = await getTranslations("Errors");

  if (!result.data || result.data.countries.length === 0) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#071018] px-6 text-center text-slate-200">
        <div>
          <h1 className="text-2xl text-teal-50">{t("title")}</h1>
          <p className="mt-2 text-sm text-slate-400">
            {result.errorCode === "read-failed"
              ? tErrors("readFailed")
              : (result.error ?? t("fallbackHint"))}
          </p>
        </div>
      </main>
    );
  }

  return (
    <JicaDashboard data={result.data} error={result.error} unmapped={result.unmapped} />
  );
}

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations("Empty");

  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-[#071018] text-sm text-teal-100/70">
          {t("loading")}
        </main>
      }
    >
      <DashboardData />
    </Suspense>
  );
}
