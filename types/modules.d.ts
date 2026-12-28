declare module "@/scripts/jica/fetch-and-build.mjs" {
  import type { JicaDataset } from "@/lib/jica/types";

  export function loadSavedPayload(): Promise<JicaDataset>;
  export function fetchLivePayload(options?: { persist?: boolean }): Promise<JicaDataset>;
}

declare module "world-atlas/countries-50m.json" {
  import type { Topology, GeometryCollection } from "topojson-specification";

  const topology: Topology<{
    countries: GeometryCollection<{ name: string }>;
    land: GeometryCollection;
  }>;
  export default topology;
}
