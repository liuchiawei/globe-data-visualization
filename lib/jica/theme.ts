export const THEME = {
  background: "#F7F5F4",
  surface: "#FFFFFF",
  foreground: "#2C2424",
  primary: "#C4454D",
  primaryDeep: "#9B2C38",
  wash: "#F8E8EA",
  ocean: "#E4EAEF",
  land: "rgba(214, 206, 200, 0.92)",
  landSide: "rgba(196, 186, 180, 0.7)",
  stroke: "rgba(120, 104, 104, 0.28)",
  atmosphere: "#F0C8CC",
} as const;

export const CHOROPLETH_STOPS = ["#F8E4E6", "#E8A0A6", "#D45A64", "#C4454D", "#8F2430"] as const;

export const CHOROPLETH_GRADIENT = `linear-gradient(90deg, ${CHOROPLETH_STOPS.join(", ")})`;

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

export function interpolateChoropleth(t: number) {
  const clamped = Math.min(1, Math.max(0, t));
  const scaled = clamped * (CHOROPLETH_STOPS.length - 1);
  const index = Math.min(CHOROPLETH_STOPS.length - 2, Math.floor(scaled));
  const localT = scaled - index;
  const start = hexToRgb(CHOROPLETH_STOPS[index]);
  const end = hexToRgb(CHOROPLETH_STOPS[index + 1]);
  return `rgb(${mixChannel(start.r, end.r, localT)}, ${mixChannel(start.g, end.g, localT)}, ${mixChannel(start.b, end.b, localT)})`;
}
