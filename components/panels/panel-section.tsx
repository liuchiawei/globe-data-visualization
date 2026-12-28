"use client";

import { ChevronDownIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function PanelSection({
  title,
  children,
  defaultOpen = true,
  open,
  onOpenChange,
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const t = useTranslations("Panel");
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;

  return (
    <Collapsible
      defaultOpen={open === undefined ? defaultOpen : undefined}
      open={open}
      onOpenChange={(nextOpen) => {
        if (open === undefined) {
          setUncontrolledOpen(nextOpen);
        }
        onOpenChange?.(nextOpen);
      }}
      className="border border-border"
    >
      <CollapsibleTrigger
        render={
          <Button
            type="button"
            className="bg-card hover:bg-primary/10 h-auto min-h-10 w-full justify-between gap-2 px-3 py-3 font-normal normal-case tracking-normal"
          />
        }
      >
        <span className="min-w-0 flex-1 text-left">{title}</span>
        <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-data-panel-open/button:rotate-180" />
        <span className="sr-only">{isOpen ? t("collapse") : t("expand")}</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="px-3 pb-3 bg-card">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function PanelSectionLabel({ children }: { children: ReactNode }) {
  return (
    <span className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
      {children}
    </span>
  );
}
