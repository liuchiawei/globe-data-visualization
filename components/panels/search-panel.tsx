"use client";

import { useTranslations } from "next-intl";
import { PanelSectionLabel } from "@/components/panels/panel-section";
import { Button } from "@/components/ui/button";

export function SearchPanel({
  query,
  onQueryChange,
  onResetView,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  onResetView: () => void;
}) {
  const t = useTranslations("Controls");

  return (
    <div className="border border-border bg-card p-3 rounded-sm">
      <p>
        <PanelSectionLabel>{t("search")}</PanelSectionLabel>
      </p>
      <div className="mt-2 space-y-3">
        <label className="block space-y-1 text-sm">
          <span className="sr-only">{t("search")}</span>
          <input
            className="h-9 w-full border border-input bg-card px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            value={query}
            placeholder={t("searchPlaceholder")}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </label>
        <Button type="button" variant="outline" className="w-full normal-case tracking-normal" onClick={onResetView}>
          {t("resetView")}
        </Button>
      </div>
    </div>
  );
}
