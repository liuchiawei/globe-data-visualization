"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import { MeshPhongMaterial, type Object3D } from "three";
import { feature } from "topojson-client";
import { scaleSequential, scaleSqrt } from "d3-scale";
import countriesAtlas from "world-atlas/countries-50m.json";
import { JAPAN_ORIGIN } from "@/lib/jica/country-geo";
import { formatNumber } from "@/lib/jica/format";
import { iso3ToIso2 } from "@/lib/jica/iso";
import {
  countryLabel,
  isVisibleForMetric,
  metricValue,
  regionLabel,
} from "@/lib/jica/metrics";
import {
  getChoroplethStops,
  getGlobeTheme,
  interpolateChoropleth,
  type FadeTarget,
  type GlobeTheme,
} from "@/lib/jica/theme";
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

type HtmlMarker =
  | { kind: "japan"; lat: number; lng: number; palette: GlobeTheme }
  | {
      kind: "country";
      iso3: string;
      lat: number;
      lng: number;
      name: string;
      palette: GlobeTheme;
    };

const DEFAULT_POV = { lat: 22, lng: 118, altitude: 2.45 };
const CLICK_MOVE_THRESHOLD = 6;

function padNumeric(id: string | number | undefined) {
  return String(id ?? "").padStart(3, "0");
}

function parseColor(color: string) {
  const value = color.trim();
  if (value.startsWith("#")) {
    const raw = value.slice(1);
    const full =
      raw.length === 3
        ? raw
            .split("")
            .map((part) => part + part)
            .join("")
        : raw;
    if (full.length !== 6) return null;
    return {
      r: Number.parseInt(full.slice(0, 2), 16),
      g: Number.parseInt(full.slice(2, 4), 16),
      b: Number.parseInt(full.slice(4, 6), 16),
      a: 1,
    };
  }

  const rgb = value.match(
    /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i,
  );
  if (!rgb) return null;
  return {
    r: Number(rgb[1]),
    g: Number(rgb[2]),
    b: Number(rgb[3]),
    a: rgb[4] === undefined ? 1 : Number(rgb[4]),
  };
}

function deepenColor(color: string) {
  const parsed = parseColor(color);
  if (!parsed) return color;
  const drop = (channel: number) => Math.max(0, Math.round(channel * 0.78));
  return `rgba(${drop(parsed.r)}, ${drop(parsed.g)}, ${drop(parsed.b)}, 1)`;
}

function fadeColor(color: string, fadeTarget: FadeTarget, mix = 0.55) {
  const parsed = parseColor(color);
  if (!parsed) return color;
  const toward = (channel: number, target: number) =>
    Math.round(channel + (target - channel) * mix);
  return `rgba(${toward(parsed.r, fadeTarget.r)}, ${toward(parsed.g, fadeTarget.g)}, ${toward(parsed.b, fadeTarget.b)}, ${Math.max(0.28, parsed.a * 0.7)})`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const DONUT_SIZE = 54;
const DONUT_RADIUS = 18;
const DONUT_STROKE = 6;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

type GenderSlice = {
  total: number;
  female: number;
};

type TooltipLabels = {
  active: string;
  cumulative: string;
  region: string;
  country: string;
  flagSrc: string | null;
  activeTitle: string;
  cumulativeTitle: string;
  femaleLabel: string;
  maleLabel: string;
  emptyLabel: string;
  locale: string;
  activeGender: GenderSlice;
  cumulativeGender: GenderSlice;
};

function genderCounts(slice: GenderSlice) {
  const total = Math.max(0, slice.total);
  const female = Math.min(total, Math.max(0, slice.female));
  return { total, female, male: total - female };
}

function genderDonutHtml(
  title: string,
  slice: GenderSlice,
  labels: Pick<
    TooltipLabels,
    "femaleLabel" | "maleLabel" | "emptyLabel" | "locale"
  >,
  theme: GlobeTheme,
) {
  const { total, female, male } = genderCounts(slice);
  const femaleLen = total > 0 ? (female / total) * DONUT_CIRCUMFERENCE : 0;
  const maleLen = total > 0 ? (male / total) * DONUT_CIRCUMFERENCE : 0;
  const femalePct = total > 0 ? Math.round((female / total) * 100) : null;
  const femaleText = formatNumber(female, labels.locale);
  const maleText = formatNumber(male, labels.locale);
  const femaleA11y = escapeHtml(labels.femaleLabel);
  const maleA11y = escapeHtml(labels.maleLabel);
  const femaleColor = theme.primary;
  const maleColor = theme.mutedForeground;
  const center =
    femalePct === null
      ? `<text x="24" y="27" text-anchor="middle" fill="${theme.tooltipMuted}" font-size="10">—</text>`
      : `<text x="24" y="27" text-anchor="middle" fill="${theme.tooltipForeground}" font-size="10" font-weight="700">${femalePct}%</text>`;
  const maleArc =
    maleLen > 0
      ? `<circle cx="24" cy="24" r="${DONUT_RADIUS}" fill="none" stroke="${maleColor}" stroke-width="${DONUT_STROKE}" stroke-dasharray="${maleLen} ${DONUT_CIRCUMFERENCE - maleLen}" stroke-dashoffset="${-femaleLen}" transform="rotate(-90 24 24)" />`
      : "";
  const femaleArc =
    femaleLen > 0
      ? `<circle cx="24" cy="24" r="${DONUT_RADIUS}" fill="none" stroke="${femaleColor}" stroke-width="${DONUT_STROKE}" stroke-dasharray="${femaleLen} ${DONUT_CIRCUMFERENCE - femaleLen}" transform="rotate(-90 24 24)" />`
      : "";
  const arcs =
    total > 0
      ? `${maleArc}${femaleArc}`
      : `<circle cx="24" cy="24" r="${DONUT_RADIUS}" fill="none" stroke="${theme.genderEmpty}" stroke-width="${DONUT_STROKE}" />`;
  const summary =
    total > 0
      ? `${labels.femaleLabel} ${femaleText} / ${labels.maleLabel} ${maleText}`
      : labels.emptyLabel;

  return `<div style="display:flex;flex-direction:column;align-items:center;gap:2px;min-width:80px">
    <div style="font-size:10px;color:${theme.tooltipMuted}">${escapeHtml(title)}</div>
    <svg width="${DONUT_SIZE}" height="${DONUT_SIZE}" viewBox="0 0 48 48" role="img" aria-label="${escapeHtml(`${title} ${summary}`)}">
      ${arcs}
      ${center}
    </svg>
    <div style="display:flex;gap:6px;font-size:10px;line-height:1.2">
      <span title="${maleA11y}" aria-label="${maleA11y} ${escapeHtml(maleText)}" style="color:${maleColor}">♂ ${escapeHtml(maleText)}</span>
      <span title="${femaleA11y}" aria-label="${femaleA11y} ${escapeHtml(femaleText)}" style="color:${femaleColor}">♀ ${escapeHtml(femaleText)}</span>
    </div>
  </div>`;
}

function tooltipHtml(labels: TooltipLabels, theme: GlobeTheme) {
  const flag = labels.flagSrc
    ? `<img src="${escapeHtml(labels.flagSrc)}" alt="" width="20" height="15" style="display:block;width:20px;height:15px;object-fit:contain;border:1px solid ${theme.flagBorder};flex-shrink:0" />`
    : "";
  return `<div style="padding:8px 10px;background:${theme.tooltipBackground};border:1px solid ${theme.tooltipBorder};border-radius:4px;color:${theme.tooltipForeground};font:12px/1.5 sans-serif">
    <div style="font-size:8px;">${escapeHtml(labels.region)}</div>
    <div style="display:flex;justify-content:center;align-items:center;gap:6px;font-size:16px;font-weight:700">${flag}<span>${escapeHtml(labels.country)}</span></div>
    <div style="display:flex;justify-content:space-between;gap:10px;margin-top:6px">
      ${genderDonutHtml(labels.activeTitle, labels.activeGender, labels, theme)}
      ${genderDonutHtml(labels.cumulativeTitle, labels.cumulativeGender, labels, theme)}
    </div>
  </div>`;
}

function markerHtml(
  marker: HtmlMarker,
  japanLabel: string,
  theme: GlobeTheme,
) {
  if (marker.kind === "japan") {
    return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none"><div style="width:12px;height:12px;border-radius:999px;background:${theme.primary};box-shadow:0 0 0 6px rgba(${theme.arcFrom},.22)"></div><div style="padding:2px 6px;border-radius:999px;background:${theme.markerBackground};color:${theme.markerForeground};font:11px/1.2 sans-serif;letter-spacing:.08em">${escapeHtml(japanLabel)}</div></div>`;
  }
  return `<div style="padding:2px 6px;border-radius:999px;background:${theme.markerBackground};color:${theme.markerForeground};font:11px/1.2 sans-serif;letter-spacing:.04em;pointer-events:none;white-space:nowrap">${escapeHtml(marker.name)}</div>`;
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
  const tMetrics = useTranslations("Metrics");
  const tRegions = useTranslations("Regions");
  const { resolvedTheme } = useTheme();
  const theme = getGlobeTheme(resolvedTheme);
  const choroplethStops = getChoroplethStops(resolvedTheme);
  const japanLabel = t("japan");
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, moved: false });
  const clickHandledRef = useRef(false);
  const [size, setSize] = useState({ width: 800, height: 640 });
  const [hoveredIso3, setHoveredIso3] = useState<string | null>(null);

  function labelsFor(country: JicaCountry) {
    const iso2 = iso3ToIso2(country.iso3);
    return {
      country: countryLabel(country, locale),
      flagSrc: iso2 ? `/flags/${iso2.toLowerCase()}.svg` : null,
      active: t("tooltipActive", {
        active: formatNumber(country.active, locale),
        female: formatNumber(country.activeFemale, locale),
      }),
      cumulative: t("tooltipCumulative", {
        cumulative: formatNumber(country.cumulative, locale),
        female: formatNumber(country.cumulativeFemale, locale),
      }),
      region: regionLabel(country, locale, (region) =>
        tRegions(region as "大洋洲"),
      ),
      activeTitle: tMetrics("active"),
      cumulativeTitle: tMetrics("cumulative"),
      femaleLabel: t("tooltipFemale"),
      maleLabel: t("tooltipMale"),
      emptyLabel: t("tooltipGenderEmpty"),
      locale,
      activeGender: { total: country.active, female: country.activeFemale },
      cumulativeGender: {
        total: country.cumulative,
        female: country.cumulativeFemale,
      },
    };
  }

  const countryByNumeric = useMemo(() => {
    return new Map(
      countries.map((country) => [
        country.isoNumeric.padStart(3, "0"),
        country,
      ]),
    );
  }, [countries]);

  const polygons = useMemo(() => {
    const collection = feature(
      countriesAtlas,
      countriesAtlas.objects.countries,
    );
    return (collection.features as PolygonFeature[]).filter(
      (item) =>
        item.geometry && (item.geometry as { type?: string }).type !== "Sphere",
    );
  }, []);

  const visibleCountries = useMemo(
    () => countries.filter((country) => isVisibleForMetric(country, metric)),
    [countries, metric],
  );

  const maxValue = useMemo(
    () =>
      Math.max(
        1,
        ...visibleCountries.map((country) => metricValue(country, metric)),
      ),
    [visibleCountries, metric],
  );

  const colorScale = useMemo(
    () =>
      scaleSequential((value: number) =>
        interpolateChoropleth(value, choroplethStops),
      ).domain([0, maxValue]),
    [choroplethStops, maxValue],
  );
  const strokeScale = useMemo(
    () => scaleSqrt().domain([0, maxValue]).range([0.1, 0.95]),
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
        color: theme.ocean,
        emissive: theme.oceanEmissive,
        shininess: 6,
      }),
    [theme.ocean, theme.oceanEmissive],
  );

  const htmlMarkers = useMemo<HtmlMarker[]>(() => {
    const markers: HtmlMarker[] = [
      {
        kind: "japan",
        lat: JAPAN_ORIGIN.lat,
        lng: JAPAN_ORIGIN.lng,
        palette: theme,
      },
    ];
    const labeled = new Map<string, JicaCountry>();
    for (const iso3 of [hoveredIso3, selectedIso3]) {
      if (!iso3 || labeled.has(iso3)) continue;
      const country = countries.find((item) => item.iso3 === iso3);
      if (country) labeled.set(iso3, country);
    }
    for (const country of labeled.values()) {
      markers.push({
        kind: "country",
        iso3: country.iso3,
        lat: country.lat,
        lng: country.lng,
        name: countryLabel(country, locale),
        palette: theme,
      });
    }
    return markers;
  }, [countries, hoveredIso3, locale, selectedIso3, theme]);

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
    globe.controls().autoRotateSpeed = 0.35;
  }, [reducedMotion, resetToken]);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    globe.controls().autoRotate = !reducedMotion && !selectedIso3;
  }, [reducedMotion, selectedIso3]);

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
      className="absolute inset-0 overflow-hidden bg-background"
      onPointerDown={(event) => {
        pointerRef.current = {
          x: event.clientX,
          y: event.clientY,
          moved: false,
        };
        clickHandledRef.current = false;
      }}
      onPointerMove={(event) => {
        const pointer = pointerRef.current;
        if (pointer.moved) return;
        const distance = Math.hypot(
          event.clientX - pointer.x,
          event.clientY - pointer.y,
        );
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
        backgroundColor={theme.background}
        globeMaterial={globeMaterial}
        showAtmosphere
        atmosphereColor={theme.atmosphere}
        atmosphereAltitude={0.16}
        polygonsData={polygons}
        polygonGeoJsonGeometry="geometry"
        polygonCapColor={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          const value = country ? metricValue(country, metric) : 0;
          const base =
            !country || value <= 0 ? theme.land : colorScale(value);
          if (!selectedIso3) return base;
          return isSelected(country?.iso3)
            ? deepenColor(base)
            : fadeColor(base, theme.fadeTarget);
        }}
        polygonSideColor={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          if (!selectedIso3) return theme.landSide;
          return isSelected(country?.iso3)
            ? theme.selectedSide
            : fadeColor(theme.landSide, theme.fadeTarget, 0.35);
        }}
        polygonStrokeColor={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          if (!selectedIso3) return theme.stroke;
          return isSelected(country?.iso3)
            ? theme.selectedStroke
            : theme.strokeFaded;
        }}
        polygonAltitude={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          if (isSelected(country?.iso3)) return 0.022;
          return selectedIso3 ? 0.004 : 0.006;
        }}
        polygonLabel={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          return country ? tooltipHtml(labelsFor(country), theme) : "";
        }}
        onPolygonHover={(polygon: object | null) => {
          const country = countryFromPolygon(polygon);
          setHoveredIso3(country?.iso3 ?? null);
          onHoverCountry(country);
        }}
        onPolygonClick={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          if (country) selectFromMap(country);
          else clearFromMap();
        }}
        onGlobeClick={() => clearFromMap()}
        pointerEventsFilter={(object) => {
          const type = (object as Object3D & { __globeObjType?: string })
            .__globeObjType;
          return type !== "arc" && type !== "point" && type !== "html";
        }}
        arcsData={arcs}
        arcStartLat="startLat"
        arcStartLng="startLng"
        arcEndLat="endLat"
        arcEndLng="endLng"
        arcColor={(arc: object) => {
          const datum = arc as ArcDatum;
          const t = datum.value / maxValue;
          const colors = [
            `rgba(${theme.arcFrom}, ${0.28 + t * 0.5})`,
            `rgba(${theme.arcTo}, ${0.35 + t * 0.4})`,
          ];
          if (!selectedIso3) return colors;
          if (isSelected(datum.country.iso3))
            return colors.map((color) => deepenColor(color));
          return colors.map((color) => fadeColor(color, theme.fadeTarget, 0.45));
        }}
        arcStroke={(arc: object) => strokeScale((arc as ArcDatum).value)}
        arcDashLength={0.45}
        arcDashGap={0.18}
        arcDashAnimateTime={reducedMotion ? 0 : 2800}
        pointsData={visibleCountries}
        pointLat="lat"
        pointLng="lng"
        pointAltitude={0.012}
        pointRadius={(point: object) =>
          radiusScale(metricValue(point as JicaCountry, metric))
        }
        pointColor={(point: object) => {
          const country = point as JicaCountry;
          if (!selectedIso3) return theme.primary;
          return isSelected(country.iso3)
            ? theme.primaryDeep
            : fadeColor(theme.primary, theme.fadeTarget, 0.5);
        }}
        htmlElementsData={htmlMarkers}
        htmlLat="lat"
        htmlLng="lng"
        htmlAltitude={0.04}
        htmlElement={(datum: object) => {
          const marker = datum as HtmlMarker;
          const el = document.createElement("div");
          el.style.pointerEvents = "none";
          el.innerHTML = markerHtml(marker, japanLabel, marker.palette);
          return el;
        }}
        htmlElementVisibilityModifier={(el, isVisible) => {
          el.style.opacity = isVisible ? "1" : "0";
        }}
      />
    </div>
  );
}
