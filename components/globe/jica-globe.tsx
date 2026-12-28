"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import { MeshPhongMaterial } from "three";
import { feature } from "topojson-client";
import { scaleSequential, scaleSqrt } from "d3-scale";
import { interpolateYlGnBu } from "d3-scale-chromatic";
import countriesAtlas from "world-atlas/countries-50m.json";
import { JAPAN_ORIGIN } from "@/lib/jica/country-geo";
import { formatNumber } from "@/lib/jica/format";
import { countryLabel, isVisibleForMetric, metricValue } from "@/lib/jica/metrics";
import type { JicaCountry, MetricId } from "@/lib/jica/types";

export type JicaGlobeProps = {
  countries: JicaCountry[];
  metric: MetricId;
  selectedIso3: string | null;
  reducedMotion: boolean;
  resetToken: number;
  onHoverCountry: (country: JicaCountry | null) => void;
  onSelectCountry: (country: JicaCountry) => void;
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

function padNumeric(id: string | number | undefined) {
  return String(id ?? "").padStart(3, "0");
}

function tooltipHtml(country: JicaCountry) {
  return `<div style="padding:8px 10px;background:rgba(7,16,24,.92);border:1px solid rgba(94,234,212,.25);color:#e7fbf7;font:12px/1.5 sans-serif">
    <div style="font-weight:700">${countryLabel(country)}</div>
    <div>派遣中 ${formatNumber(country.active)}（女性 ${formatNumber(country.activeFemale)}）</div>
    <div>累計 ${formatNumber(country.cumulative)}（女性 ${formatNumber(country.cumulativeFemale)}）</div>
    <div>地區 ${country.region}</div>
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
}: JicaGlobeProps) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 800, height: 640 });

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

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden bg-[#071018]">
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
          if (!country) return "rgba(56, 72, 84, 0.72)";
          const value = metricValue(country, metric);
          if (value <= 0) return "rgba(56, 72, 84, 0.72)";
          return colorScale(value);
        }}
        polygonSideColor={() => "rgba(8, 18, 26, 0.65)"}
        polygonStrokeColor={() => "rgba(148, 163, 184, 0.28)"}
        polygonAltitude={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          if (country && country.iso3 === selectedIso3) return 0.018;
          return 0.006;
        }}
        polygonLabel={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          return country ? tooltipHtml(country) : "";
        }}
        onPolygonHover={(polygon: object | null) => onHoverCountry(countryFromPolygon(polygon))}
        onPolygonClick={(polygon: object) => {
          const country = countryFromPolygon(polygon);
          if (country) onSelectCountry(country);
        }}
        arcsData={arcs}
        arcStartLat="startLat"
        arcStartLng="startLng"
        arcEndLat="endLat"
        arcEndLng="endLng"
        arcColor={(arc: object) => {
          const value = (arc as ArcDatum).value;
          const t = value / maxValue;
          const alpha = 0.28 + t * 0.5;
          return [`rgba(45, 212, 191, ${alpha})`, `rgba(165, 243, 252, ${0.35 + t * 0.4})`];
        }}
        arcStroke={(arc: object) => strokeScale((arc as ArcDatum).value)}
        arcDashLength={0.45}
        arcDashGap={0.18}
        arcDashAnimateTime={reducedMotion ? 0 : 2800}
        arcLabel={(arc: object) => tooltipHtml((arc as ArcDatum).country)}
        onArcHover={(arc: object | null) => onHoverCountry(arc ? (arc as ArcDatum).country : null)}
        onArcClick={(arc: object) => onSelectCountry((arc as ArcDatum).country)}
        pointsData={visibleCountries}
        pointLat="lat"
        pointLng="lng"
        pointAltitude={0.012}
        pointRadius={(point: object) => radiusScale(metricValue(point as JicaCountry, metric))}
        pointColor={(point: object) =>
          (point as JicaCountry).iso3 === selectedIso3 ? "#fde68a" : "#99f6e4"
        }
        pointLabel={(point: object) => tooltipHtml(point as JicaCountry)}
        onPointHover={(point: object | null) => onHoverCountry((point as JicaCountry | null) ?? null)}
        onPointClick={(point: object) => onSelectCountry(point as JicaCountry)}
        htmlElementsData={[{ lat: JAPAN_ORIGIN.lat, lng: JAPAN_ORIGIN.lng }]}
        htmlLat="lat"
        htmlLng="lng"
        htmlAltitude={0.04}
        htmlElement={() => {
          const el = document.createElement("div");
          el.innerHTML =
            '<div style="display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none"><div style="width:12px;height:12px;border-radius:999px;background:#fbbf24;box-shadow:0 0 0 6px rgba(251,191,36,.22)"></div><div style="padding:2px 6px;border-radius:999px;background:rgba(7,16,24,.86);color:#fde68a;font:11px/1.2 sans-serif;letter-spacing:.08em">日本</div></div>';
          return el;
        }}
      />
    </div>
  );
}
