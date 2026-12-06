import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Crosshair } from 'lucide-react';
import type { DistrictForecast, RiskLevel } from '../types';

const BD_BOUNDS: L.LatLngBoundsExpression = [
  [20.6, 88.0],
  [26.7, 92.7]
];

const BD_POLYGON: L.LatLngExpression[] =
  '88.1,26.2 88.5,26.5 89.0,26.3 89.7,26.2 89.8,25.3 90.5,25.2 91.2,25.2 91.8,25.1 92.3,24.6 92.2,24.1 91.8,23.9 91.9,23.2 91.5,23.0 92.0,22.4 92.4,21.5 92.1,20.8 91.8,21.5 91.4,22.4 90.9,22.5 90.6,22.1 90.2,21.8 89.4,21.8 89.0,22.1 88.8,22.7 88.7,23.2 88.3,23.7 88.1,24.4 88.6,24.5 88.1,25.0'
    .split(' ')
    .map((p) => {
      const [lng, lat] = p.split(',');
      return [Number(lat), Number(lng)] as L.LatLngExpression;
    });

const riskColor = (lvl: RiskLevel) =>
  lvl === 'high' ? '#ff3b3b' : lvl === 'medium' ? '#ff9f1a' : '#2f7bff';

interface FloodMapProps {
  districts: DistrictForecast[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  theme: 'dark' | 'light';
}

export function FloodMap({ districts, selectedIndex, onSelect, theme }: FloodMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { zoomControl: true }).fitBounds(BD_BOUNDS);
    L.polygon(BD_POLYGON, { color: '#3aa0ff', weight: 2, fill: false, dashArray: '4 4' }).addTo(map);
    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      tileRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) {
      map.removeLayer(tileRef.current);
    }
    const url =
      theme === 'dark'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
    tileRef.current = L.tileLayer(url, {
      attribution: theme === 'dark' ? '© Esri World Imagery' : '© Esri World Street Map',
      maxZoom: 12,
      className: theme === 'dark' ? 'sat-tiles' : ''
    }).addTo(map);
  }, [theme]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    districts.forEach((d, idx) => {
      const color = riskColor(d.lvl);
      const isSelected = idx === selectedIndex;

      L.circleMarker([d.la, d.lo], {
        radius: isSelected ? 22 : 14,
        weight: 0,
        fillColor: color,
        fillOpacity: isSelected ? 0.45 : 0.3,
        interactive: false
      }).addTo(group);

      L.circleMarker([d.la, d.lo], {
        radius: isSelected ? 9 : 6,
        color: '#ffffff',
        weight: isSelected ? 3 : 1.5,
        fillColor: color,
        fillOpacity: 0.95
      })
        .bindTooltip(
          `<div style="font-weight:700">${d.n}</div><div>Risk: <b>${d.p}%</b> · ${d.temp}°C</div>`,
          { direction: 'top', offset: [0, -6] }
        )
        .on('click', () => onSelect(idx))
        .addTo(group);
    });
  }, [districts, selectedIndex, onSelect]);

  return (
    <div className="relative">
      <div ref={containerRef} className="h-[340px] w-full rounded-xl overflow-hidden border border-fg-border" />
      <button
        type="button"
        onClick={() => mapRef.current?.fitBounds(BD_BOUNDS)}
        title="Fit Bangladesh"
        className="absolute left-3 top-20 z-[450] flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-slate-800 shadow-md hover:bg-white transition"
      >
        <Crosshair className="h-4 w-4" />
      </button>
    </div>
  );
}
