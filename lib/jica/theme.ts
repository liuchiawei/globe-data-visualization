export type ThemeName = "light" | "dark";

export type FadeTarget = {
  r: number;
  g: number;
  b: number;
};

export type GlobeTheme = {
  background: string;
  surface: string;
  foreground: string;
  mutedForeground: string;
  primary: string;
  primaryDeep: string;
  wash: string;
  ocean: string;
  oceanEmissive: string;
  land: string;
  landSide: string;
  stroke: string;
  strokeFaded: string;
  atmosphere: string;
  selectedStroke: string;
  selectedSide: string;
  fadeTarget: FadeTarget;
  tooltipBackground: string;
  tooltipBorder: string;
  tooltipForeground: string;
  tooltipMuted: string;
  flagBorder: string;
  markerBackground: string;
  markerForeground: string;
  genderEmpty: string;
  arcFrom: string;
  arcTo: string;
};

export const THEME: GlobeTheme = {
  background: "#F7F5F4",
  surface: "#FFFFFF",
  foreground: "#2C2424",
  mutedForeground: "#6B5E5E",
  primary: "#C4454D",
  primaryDeep: "#9B2C38",
  wash: "#F8E8EA",
  ocean: "#E4EAEF",
  oceanEmissive: "#D5DEE6",
  land: "rgba(214, 206, 200, 0.92)",
  landSide: "rgba(196, 186, 180, 0.7)",
  stroke: "rgba(120, 104, 104, 0.28)",
  strokeFaded: "rgba(120, 104, 104, 0.12)",
  atmosphere: "#F0C8CC",
  selectedStroke: "rgba(155, 44, 56, 0.95)",
  selectedSide: "rgba(196, 69, 77, 0.55)",
  fadeTarget: { r: 228, g: 220, b: 216 },
  tooltipBackground: "rgba(255, 255, 255, 0.7)",
  tooltipBorder: "rgba(196, 69, 77, 0.28)",
  tooltipForeground: "#2C2424",
  tooltipMuted: "#6B5E5E",
  flagBorder: "rgba(230, 220, 220, 1)",
  markerBackground: "rgba(255, 255, 255, 0.94)",
  markerForeground: "#9B2C38",
  genderEmpty: "#D4D0CE",
  arcFrom: "196, 69, 77",
  arcTo: "155, 44, 56",
};

export const THEME_DARK: GlobeTheme = {
  background: "#1C1616",
  surface: "#261E1E",
  foreground: "#F4ECEC",
  mutedForeground: "#B5A6A6",
  primary: "#D45A64",
  primaryDeep: "#F0A0A6",
  wash: "#3A282A",
  ocean: "#152028",
  oceanEmissive: "#302424",
  land: "rgba(78, 70, 68, 0.95)",
  landSide: "rgba(58, 52, 50, 0.78)",
  stroke: "rgba(196, 176, 176, 0.38)",
  strokeFaded: "rgba(196, 176, 176, 0.16)",
  atmosphere: "#8A3A44",
  selectedStroke: "rgba(240, 160, 166, 0.95)",
  selectedSide: "rgba(212, 90, 100, 0.62)",
  fadeTarget: { r: 58, g: 50, b: 48 },
  tooltipBackground: "rgba(38, 30, 30, 0.88)",
  tooltipBorder: "rgba(212, 90, 100, 0.42)",
  tooltipForeground: "#F4ECEC",
  tooltipMuted: "#B5A6A6",
  flagBorder: "rgba(244, 236, 236, 0.18)",
  markerBackground: "rgba(38, 30, 30, 0.94)",
  markerForeground: "#F0A0A6",
  genderEmpty: "#5A4E4E",
  arcFrom: "212, 90, 100",
  arcTo: "240, 160, 166",
};

export const CHOROPLETH_STOPS = ["#F8E4E6", "#E8A0A6", "#D45A64", "#C4454D", "#8F2430"] as const;

export const CHOROPLETH_STOPS_DARK = ["#4A2A2E", "#7A3A42", "#B04A54", "#D45A64", "#F0A0A6"] as const;

export const CHOROPLETH_GRADIENT = choroplethGradient(CHOROPLETH_STOPS);

export const CHOROPLETH_GRADIENT_DARK = choroplethGradient(CHOROPLETH_STOPS_DARK);

export function resolveThemeName(resolvedTheme: string | undefined): ThemeName {
  return resolvedTheme === "dark" ? "dark" : "light";
}

export function getGlobeTheme(resolvedTheme: string | undefined): GlobeTheme {
  return resolveThemeName(resolvedTheme) === "dark" ? THEME_DARK : THEME;
}

export function getChoroplethStops(resolvedTheme: string | undefined) {
  return resolveThemeName(resolvedTheme) === "dark" ? CHOROPLETH_STOPS_DARK : CHOROPLETH_STOPS;
}

export function getChoroplethGradient(resolvedTheme: string | undefined) {
  return resolveThemeName(resolvedTheme) === "dark"
    ? CHOROPLETH_GRADIENT_DARK
    : CHOROPLETH_GRADIENT;
}

export function choroplethGradient(stops: readonly string[]) {
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

function hexToRgb(hex: string) {
  const raw = hex.replace("#", "");
  return {
    r: Number.parseInt(raw.slice(0, 2), 16),
    g: Number.parseInt(raw.slice(2, 4), 16),
    b: Number.parseInt(raw.slice(4, 6), 16),
  };
}

function mixChannel(start: number, end: number, t: number) {
  return Math.round(start + (end - start) * t);
}

export function interpolateChoropleth(
  t: number,
  stops: readonly string[] = CHOROPLETH_STOPS,
) {
  const clamped = Math.min(1, Math.max(0, t));
  const scaled = clamped * (stops.length - 1);
  const index = Math.min(stops.length - 2, Math.floor(scaled));
  const localT = scaled - index;
  const start = hexToRgb(stops[index]);
  const end = hexToRgb(stops[index + 1]);
  return `rgb(${mixChannel(start.r, end.r, localT)}, ${mixChannel(start.g, end.g, localT)}, ${mixChannel(start.b, end.b, localT)})`;
}
