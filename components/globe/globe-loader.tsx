"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import type { JicaGlobeProps } from "@/components/globe/jica-globe";

function GlobeLoading() {
  const t = useTranslations("Globe");
  return (
    <div className="flex h-full items-center justify-center bg-background text-sm text-muted-foreground">
      {t("loading")}
    </div>
  );
}

const JicaGlobe = dynamic(() => import("@/components/globe/jica-globe"), {
  ssr: false,
  loading: GlobeLoading,
});

export function GlobeLoader(props: JicaGlobeProps) {
  return (
    <div className="absolute inset-0">
      <JicaGlobe {...props} />
    </div>
  );
}
