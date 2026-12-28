"use client";

import dynamic from "next/dynamic";
import type { JicaGlobeProps } from "@/components/globe/jica-globe";

const JicaGlobe = dynamic(() => import("@/components/globe/jica-globe"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#071018] text-sm text-teal-100/70">
      正在載入 3D 地球…
    </div>
  ),
});

export function GlobeLoader(props: JicaGlobeProps) {
  return (
    <div className="absolute inset-0">
      <JicaGlobe {...props} />
    </div>
  );
}
