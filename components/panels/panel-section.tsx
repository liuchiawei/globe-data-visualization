import type { ReactNode } from "react";

export function PanelSectionLabel({ children }: { children: ReactNode }) {
  return (
    <span className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
      {children}
    </span>
  );
}
