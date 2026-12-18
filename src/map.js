// MapLibre GL：真實地圖與立體地形（需要網路）
import places from './data/places.js';
import { THEMES } from './island.js';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
let map, ml;
const raster = (u, a, max = 19) => ({ type: 'raster', tiles: [u], tileSize: 256, maxzoom: max, attribution: a });
export const LAYERS = [['emap', '電子地圖'], ['photo', '正射影像'], ['old', '1904 堡圖']];
export async function openMap(el, pl, onPick, onErr) {
  if (!map) {
    [ml] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl.css')]); ml = ml.Map ? ml : ml.default; ml.setWorkerUrl(new URL(workerUrl, location.href).href);
    map = new ml.Map({ container: el, center: [121, 23.8], zoom: 7, pitch: 45, maxPitch: 78, attributionControl: { compact: true }, style: { version: 8, sources: {
      emap: raster('https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}', '內政部國土測繪中心'), photo: raster('https://wmts.nlsc.gov.tw/wmts/PHOTO2/default/GoogleMapsCompatible/{z}/{y}/{x}', '內政部國土測繪中心'), old: raster('https://gis.sinica.edu.tw/tileserver/file-exists.php?img=JM20K_1904-jpg-{z}-{x}-{y}', '中央研究院人社中心 GIS 專題中心', 16),
      dem: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 13, attribution: 'Terrain Tiles on AWS' } },
      layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#b9d3dc' } }, { id: 'photo', type: 'raster', source: 'photo', layout: { visibility: 'none' } }, { id: 'old', type: 'raster', source: 'old', layout: { visibility: 'none' } }, { id: 'emap', type: 'raster', source: 'emap' }, { id: 'hs', type: 'hillshade', source: 'dem', paint: { 'hillshade-exaggeration': .35 } }], terrain: { source: 'dem', exaggeration: 1.5 } } });
    map.addControl(new ml.NavigationControl({ visualizePitch: true }), 'bottom-right'); let bad = 0; map.on('error', e => { if (++bad === 4) onErr?.(); });
    for (const p of places) { const b = document.createElement('button'); b.className = 'mpin'; b.style.setProperty('--c', THEMES[p.theme][1]); b.innerHTML = `<i></i><span>${p.name}</span>`; b.onclick = e => { e.stopPropagation(); onPick(p); }; new ml.Marker({ element: b, anchor: 'bottom' }).setLngLat([p.lon, p.lat]).addTo(map); }
  }
  map.resize(); pl ? map.flyTo({ center: [pl.lon, pl.lat], zoom: 14.6, pitch: 62, bearing: 20, duration: 3200 }) : map.flyTo({ center: [120.95, 23.75], zoom: innerWidth < 700 ? 6.3 : 7.2, pitch: 40, bearing: 0, duration: 1600 });
}
export function mapLayer(id) { for (const [k] of LAYERS) map?.setLayoutProperty(k, 'visibility', k === id ? 'visible' : 'none'); }
