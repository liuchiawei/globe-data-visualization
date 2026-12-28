"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import { MeshPhongMaterial } from "three";
import { feature } from "topojson-client";
import { scaleSequential, scaleSqrt } from "d3-scale";
import { interpolateYlGnBu } from "d3-scale-chromatic";
import countriesAtlas from "world-atlas/countries-50m.json";
import { JAPAN_ORIGIN } from "@/lib/jica/country-geo";
import { formatNumber } from "@/lib/jica/format";
import { countryLabel, isVisibleForMetric, metricValue, regionLabel } from "@/lib/jica/metrics";
import type { JicaCountry, MetricId } from "@/lib/jica/types";

export type JicaGlobeProps = {
  countries: JicaCountry[];
  metric: MetricId;
  selectedIso3: string | null;
  reducedMotion: boolean;
  resetToken: number;
  onHoverCountry: (country: JicaCountry | null) => void;
  onSelectCountry: (country: JicaCountry) => void;
  onClearSelection: () => void;
};

type PolygonFeature = {
  id?: string | number;
  properties: { name?: string };
  geometry: object;
};

type ArcDatum = {
  country: JicaCountry;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  value: number;
};

const DEFAULT_POV = { lat: 22, lng: 118, altitude: 2.45 };
const CLICK_MOVE_THRESHOLD = 6;
const DEFAULT_POLYGON_CAP = "rgba(56, 72, 84, 0.72)";
const DEFAULT_POLYGON_SIDE = "rgba(8, 18, 26, 0.65)";
const DEFAULT_POLYGON_STROKE = "rgba(148, 163, 184, 0.28)";
const SELECTED_POLYGON_STROKE = "rgba(253, 230, 138, 0.95)";
const SELECTED_POLYGON_SIDE = "rgba(253, 230, 138, 0.45)";

function padNumeric(id: string | number | undefined) {
  return String(id ?? "").padStart(3, "0");
}

function parseColor(color: string) {
  const value = color.trim();
  if (value.startsWith("#")) {
    const raw = value.slice(1);
    const full = raw.length === 3 ? raw.split("").map((part) => part + part).join("") : raw;
    if (full.length !== 6) return null;
    return {
      r: Number.parseInt(full.slice(0, 2), 16),
      g: Number.parseInt(full.slice(2, 4), 16),
      b: Number.parseInt(full.slice(4, 6), 16),
      a: 1,
    };
  }

  const rgb = value.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i,
  );
  if (!rgb) return null;
  return {
    r: Number(rgb[1]),
    g: Number(rgb[2]),
    b: Number(rgb[3]),
    a: rgb[4] === undefined ? 1 : Number(rgb[4]),
  };
}

function dimColor(color: string, alphaScale = 0.62, darken = 0.72) {
  const parsed = parseColor(color);
  if (!parsed) return color;
  return `rgba(${Math.round(parsed.r * darken)}, ${Math.round(parsed.g * darken)}, ${Math.round(parsed.b * darken)}, ${parsed.a * alphaScale})`;
}

function brightenColor(color: string) {
  const parsed = parseColor(color);
  if (!parsed) return color;
  const lift = (channel: number) => Math.min(255, Math.round(channel + (255 - channel) * 0.35));
  return `rgba(${lift(parsed.r)}, ${lift(parsed.g)}, ${lift(parsed.b)}, 1)`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function tooltipHtml(labels: {
  active: string;
  cumulative: string;
  region: string;
  country: string;
}) {
  return `<div style="padding:8px 10px;background:rgba(7,16,24,.92);border:1px solid rgba(94,234,212,.25);color:#e7fbf7;font:12px/1.5 sans-serif">
    <div style="font-weight:700">${escapeHtml(labels.country)}</div>
    <div>${escapeHtml(labels.active)}</div>
    <div>${escapeHtml(labels.cumulative)}</div>
    <div>${escapeHtml(labels.region)}</div>
  </div>`;
}

export default function JicaGlobe({
  countries,
  metric,
  selectedIso3,
  reducedMotion,
  resetToken,
  onHoverCountry,
  onSelectCountry,
  onClearSelection,
}: JicaGlobeProps) {
  const locale = useLocale();
  const t = useTranslations("Globe");
  const tRegions = useTranslations("Regions");
  const japanLabel = t("japan");
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, moved: false });
  const clickHandledRef = useRef(false);
  const [size, setSize] = useState({ width: 800, height: 640 });

  function labelsFor(country: JicaCountry) {
    return {
      country: countryLabel(country, locale),
      active: t("tooltipActive", {
        active: formatNumber(country.active, locale),
        female: formatNumber(country.activeFemale, locale),
      }),
      cumulative: t("tooltipCumulative", {
        cumulative: formatNumber(country.cumulative, locale),
        female: formatNumber(country.cumulativeFemale, locale),
      }),
      region: t("tooltipRegion", {
        region: regionLabel(country, locale, (region) => tRegions(region as "大洋洲")),
      }),
    };
  }

  const countryByNumeric = useMemo(() => {
    return new Map(countries.map((country) => [country.isoNumeric.padStart(3, "0"), country]));
  }, [countries]);

  const polygons = useMemo(() => {
    const collection = feature(countriesAtlas, countriesAtlas.objects.countries);
    return (collection.features as PolygonFeature[]).filter(
      (item) => item.geometry && (item.geometry as { type?: string }).type !== "Sphere",
    );
  }, []);

  const visibleCountries = useMemo(
    () => countries.filter((country) => isVisibleForMetric(country, metric)),
    [countries, metric],
  );

  const maxValue = useMemo(
    () => Math.max(1, ...visibleCountries.map((country) => metricValue(country, metric))),
    [visibleCountries, metric],
  );

  const colorScale = useMemo(
    () => scaleSequential(interpolateYlGnBu).domain([0, maxValue]),
    [maxValue],
  );
  const strokeScale = useMemo(
    () => scaleSqrt().domain([0, maxValue]).range([0.18, 0.95]),
    [maxValue],
  );
  const radiusScale = useMemo(
    () => scaleSqrt().domain([0, maxValue]).range([0.22, 0.85]),
    [maxValue],
  );

  const arcs = useMemo<ArcDatum[]>(
    () =>
      visibleCountries.map((country) => ({
        country,
        startLat: JAPAN_ORIGIN.lat,
        startLng: JAPAN_ORIGIN.lng,
        endLat: country.lat,
        endLng: country.lng,
        value: metricValue(country, metric),
      })),
    [visibleCountries, metric],
  );

  const globeMaterial = useMemo(
    () =>
      new MeshPhongMaterial({
        color: "#07141c",
        emissive: "#041018",
        shininess: 8,
      }),
    [],
  );

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const updateSize = () => {
      const rect = node.getBoundingClientRect();
      setSize({
        width: Math.max(280, Math.floor(rect.width)),
        height: Math.max(280, Math.floor(rect.height)),
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    globe.pointOfView(DEFAULT_POV, reducedMotion ? 0 : 800);
    const controls = globe.controls();
    controls.autoRotate = !reducedMotion;
    controls.autoRotateSpeed = 0.35;
  }, [reducedMotion, resetToken]);

  useEffect(() => {
    if (!selectedIso3) return;
    const country = countries.find((item) => item.iso3 === selectedIso3);
    const globe = globeRef.current;
    if (!country || !globe) return;
    globe.pointOfView(
      { lat: country.lat, lng: country.lng, altitude: 1.55 },
      reducedMotion ? 0 : 900,
    );
  }, [countries, reducedMotion, selectedIso3]);

  function countryFromPolygon(polygon: object | null) {
    if (!polygon) return null;
    const numeric = padNumeric((polygon as PolygonFeature).id);
    return countryByNumeric.get(numeric) ?? null;
  }

  function isSelected(iso3: string | null | undefined) {
    return Boolean(selectedIso3 && iso3 === selectedIso3);
  }

  function markClickHandled() {
    clickHandledRef.current = true;
  }

  function selectFromMap(country: JicaCountry) {
    markClickHandled();
    onSelectCountry(country);
  }

  function clearFromMap() {
    markClickHandled();
    onClearSelection();
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden bg-[#071018]"
      onPointerDown={(event) => {
        pointerRef.current = { x: event.clientX, y: event.clientY, moved: false };
        clickHandledRef.current = false;
      }}
      onPointerMove={(event) => {
        const pointer = pointerRef.current;
        if (pointer.moved) return;
        const distance = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
        if (distance > CLICK_MOVE_THRESHOLD) pointer.moved = true;
      }}
      onPointerUp={() => {
        if (pointerRef.current.moved) return;
        // globe.gl emits object clicks on the next frame. Clear only after that, so a country click is not treated as empty space.
        window.setTimeout(() => {
          if (clickHandledRef.current) return;
          onClearSelection();
        }, 0);
      }}
    >
      <Globe
        ref={globeRef}
        width={size.width}
        height={size.height}
        backgroundColor="#071018"
        globeMaterial={globeMaterial}
        showAtmosphere
        atmosphereColor="#7dd3fc"
        atmosphereAltitude={0.16}
        polygonsData={polygons}
        polygonGeoJsonGeometry="geometry"
        polygonCapColor={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          const value = country ? metricValue(country, metric) : 0;
          const base = !country || value <= 0 ? DEFAULT_POLYGON_CAP : colorScale(value);
          if (!selectedIso3) return base;
          return isSelected(country?.iso3) ? brightenColor(base) : dimColor(base);
        }}
        polygonSideColor={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          if (!selectedIso3) return DEFAULT_POLYGON_SIDE;
          return isSelected(country?.iso3) ? SELECTED_POLYGON_SIDE : dimColor(DEFAULT_POLYGON_SIDE, 0.7, 0.85);
        }}
        polygonStrokeColor={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          if (!selectedIso3) return DEFAULT_POLYGON_STROKE;
          return isSelected(country?.iso3) ? SELECTED_POLYGON_STROKE : "rgba(148, 163, 184, 0.1)";
        }}
        polygonAltitude={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          if (isSelected(country?.iso3)) return 0.022;
          return selectedIso3 ? 0.004 : 0.006;
        }}
        polygonLabel={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          return country ? tooltipHtml(labelsFor(country)) : "";
        }}
        onPolygonHover={(polygon: object | null) => onHoverCountry(countryFromPolygon(polygon))}
        onPolygonClick={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          if (country) selectFromMap(country);
          else clearFromMap();
        }}
        onGlobeClick={() => clearFromMap()}
        arcsData={arcs}
        arcStartLat="startLat"
        arcStartLng="startLng"
        arcEndLat="endLat"
        arcEndLng="endLng"
        arcColor={(arc: object) => {
          const datum = arc as ArcDatum;
          const t = datum.value / maxValue;
          const colors = [
            `rgba(45, 212, 191, ${0.28 + t * 0.5})`,
            `rgba(165, 243, 252, ${0.35 + t * 0.4})`,
          ];
          if (!selectedIso3) return colors;
          if (isSelected(datum.country.iso3)) return colors.map((color) => brightenColor(color));
          return colors.map((color) => dimColor(color, 0.35, 0.55));
        }}
        arcStroke={(arc: object) => strokeScale((arc as ArcDatum).value)}
        arcDashLength={0.45}
        arcDashGap={0.18}
        arcDashAnimateTime={reducedMotion ? 0 : 2800}
        arcLabel={(arc: object) => {
          const country = (arc as ArcDatum).country;
          return tooltipHtml(labelsFor(country));
        }}
        onArcHover={(arc: object | null) => onHoverCountry(arc ? (arc as ArcDatum).country : null)}
        onArcClick={(arc: object) => selectFromMap((arc as ArcDatum).country)}
        pointsData={visibleCountries}
        pointLat="lat"
        pointLng="lng"
        pointAltitude={0.012}
        pointRadius={(point: object) => radiusScale(metricValue(point as JicaCountry, metric))}
        pointColor={(point: object) => {
          const country = point as JicaCountry;
          if (!selectedIso3) return "#99f6e4";
          return isSelected(country.iso3) ? "#fde68a" : dimColor("#99f6e4", 0.4, 0.55);
        }}
        pointLabel={(point: object) => {
          const country = point as JicaCountry;
          return tooltipHtml(labelsFor(country));
        }}
        onPointHover={(point: object | null) => onHoverCountry((point as JicaCountry | null) ?? null)}
        onPointClick={(point: object) => selectFromMap(point as JicaCountry)}
        htmlElementsData={[{ lat: JAPAN_ORIGIN.lat, lng: JAPAN_ORIGIN.lng }]}
        htmlLat="lat"
        htmlLng="lng"
        htmlAltitude={0.04}
        htmlElement={() => {
          const el = document.createElement("div");
          el.innerHTML =
            `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none"><div style="width:12px;height:12px;border-radius:999px;background:#fbbf24;box-shadow:0 0 0 6px rgba(251,191,36,.22)"></div><div style="padding:2px 6px;border-radius:999px;background:rgba(7,16,24,.86);color:#fde68a;font:11px/1.2 sans-serif;letter-spacing:.08em">${escapeHtml(japanLabel)}</div></div>`;
          return el;
        }}
      />
    </div>
  );
}
