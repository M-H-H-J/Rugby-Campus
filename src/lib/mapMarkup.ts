// Pin and popup markup shared by both /map engines (native MapLibre GL and the Leaflet raster fallback).
// Kept free of either library so the component can choose one at runtime and load only that one.
import { escHtml } from '@/lib/escHtml';
import type { College } from '@/data/colleges';
import { TIER_COLORS, TIER_HOLLOW, TIER_LABELS } from '@/data/colleges';
import { loadShortlist, SHORTLIST_MAX, toggleShortlist } from '@/lib/search/urlState';

/**
 * Basemap: OpenFreeMap vector tiles (free, no API key, no usage limits; OSM data via OpenMapTiles), drawn by native
 * MapLibre GL. Not OpenStreetMap's own tile servers (not for app traffic), and not CARTO's basemaps (they now need an
 * API key). The credit below is OpenFreeMap's required attribution. The Bright style is used because Positron read as
 * dark grey behind the pins; Liberty is busier (dense green landcover, darker ocean).
 *
 * MapLibre GL 5+ needs WebGL2. Without it, or if the chunk, worker or style fails, the map falls back to Leaflet with
 * the USGS National Map topo tiles (US public domain, no key, no watermark, fine on a commercial site), lifted by one
 * `brightness` filter on `.basemap-raster` in index.css. Topo is the only cached USGS layer with state names, towns
 * and roads at every zoom; the hydrography layer alone showed only water. Not Esri's server.arcgisonline.com tiles:
 * without an ArcGIS subscription they aren't licensed for commercial use. Every fallback logs a console warning
 * saying why.
 */
export const BASEMAP_STYLE = 'https://tiles.openfreemap.org/styles/bright';
// Byte-for-byte the attribution in OpenFreeMap's TileJSON, so MapLibre shows the credit once instead of twice.
export const BASEMAP_ATTRIBUTION = '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank">&copy; OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>';
export const RASTER_TILES = 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/{z}/{y}/{x}';
export const RASTER_ATTRIBUTION = 'Tiles: <a href="https://www.usgs.gov/programs/national-geospatial-program/national-map" target="_blank" rel="noopener noreferrer">USGS The National Map</a>';

/** Centre of the contiguous US, as [lat, lng]. */
export const US_CENTER: [number, number] = [39.5, -98.35];
/** Where phones (under 768px) start: the eastern US, where most programs are. Leaflet zoom units. */
export const PHONE_START: MapView = { center: [38.6, -80.5], zoom: 5 };
export const PHONE_MAX_WIDTH = 767;
/** Pins closer than this (in screen pixels) join a numbered cluster until the map is zoomed in. */
export const CLUSTER_RADIUS = 40;
/** Leaflet zoom from which every pin is shown on its own. */
export const CLUSTER_MAX_ZOOM = 8;

const navy = TIER_COLORS.playoff;

export interface PinSpec {
  html: string;
  width: number;
  height: number;
}

const PIN_PATH = 'M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22c0-7.732-6.268-14-14-14z';
/** `dark` (#071B33) at about 40%: a thin outer edge so gold pins stand out on a light basemap. */
const PIN_OUTLINE = `<path d="${PIN_PATH}" fill="none" stroke="rgba(7,27,51,0.4)" stroke-width="3.5"/>`;

/** "Dartmouth College, Tier 2": the pin's accessible name and tooltip, so tier isn't shown by colour alone. */
export function pinLabel(c: Pick<College, 'name' | 'tier'>): string {
  return `${c.name}, ${TIER_LABELS[c.tier]}`;
}

export function pinSpec(c: Pick<College, 'tier'>): PinSpec {
  const size = c.tier === 'championship' ? 32 : 28;
  const color = TIER_COLORS[c.tier];
  const h = size * 1.3;
  const mark = TIER_HOLLOW[c.tier]
    ? `${PIN_OUTLINE}<path d="${PIN_PATH}" fill="#fff" stroke="${color}" stroke-width="2.5"/>`
    : `${PIN_OUTLINE}<path d="${PIN_PATH}" fill="${color}" stroke="white" stroke-width="1.5"/><circle cx="14" cy="14" r="5" fill="white"/>`;
  return {
    // The map engine positions the outer .rc-pin; hover/press scale goes on the inner span so the pin stays on its anchor.
    // The viewBox leaves room for the outline, which would otherwise be clipped at the edges.
    html: `<span class="rc-pin-inner"><svg width="${size}" height="${h}" viewBox="-2 -1.5 32 39" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${mark}</svg></span>`,
    width: size,
    height: h,
  };
}

/** Popup body with its button already wired to `onSelect`, and an "Add to my shortlist" box. */
export function popupNode(c: College, onSelect: (slug: string) => void): HTMLElement {
  const node = document.createElement('div');
  // Name, location and affiliation come from Supabase rows: escape them before they go into HTML.
  node.innerHTML = `
    <div style="font-family:'Libre Franklin',sans-serif;min-width:190px">
      <p style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.1em;color:#00458c;margin:0 0 4px">${escHtml(c.affiliation)} · ${escHtml(TIER_LABELS[c.tier])}</p>
      <p style="font-family:'Newsreader',Georgia,serif;font-weight:600;font-size:15px;color:#071B33;line-height:1.25;margin:0 0 2px">${escHtml(c.name)}</p>
      <p style="font-size:12.5px;color:#5b6b7d;margin:0 0 10px">${escHtml(c.location)}</p>
      <button type="button" data-slug="${escHtml(c.slug)}" style="width:100%;text-align:center;font-size:13px;font-weight:600;background:${navy};color:white;padding:9px 12px;border-radius:6px;border:none;cursor:pointer;font-family:inherit">View profile · Coach contact</button>
      <label style="display:flex;align-items:center;gap:8px;min-height:44px;font-size:13px;color:#101E30;cursor:pointer">
        <input type="checkbox" data-shortlist style="width:18px;height:18px;accent-color:${navy}" /> Add to my shortlist
      </label>
    </div>
  `;
  const btn = node.querySelector<HTMLButtonElement>('[data-slug]');
  if (btn) btn.onclick = () => onSelect(c.slug);
  const box = node.querySelector<HTMLInputElement>('[data-shortlist]');
  if (box) box.onchange = () => { box.checked = toggleShortlist(c.slug).includes(c.slug); };
  syncPopup(node, c.slug);
  return node;
}

/** Refreshes the popup's shortlist box (call when the popup opens: the list may have changed in another popup or tab). */
export function syncPopup(node: HTMLElement, slug: string): void {
  const box = node.querySelector<HTMLInputElement>('[data-shortlist]');
  if (!box) return;
  const list = loadShortlist();
  box.checked = list.includes(slug);
  box.disabled = !box.checked && list.length >= SHORTLIST_MAX;
}

/** A numbered circle for a group of nearby pins. Tapping it zooms in until they separate. */
export function clusterElement(count: number): HTMLElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'rc-cluster';
  const size = count >= 10 ? 44 : count >= 5 ? 38 : 32;
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.textContent = String(count);
  el.setAttribute('aria-label', `${count} programs here. Zoom in`);
  return el;
}

/** [[south, west], [north, east]] around the pins. */
export function pinBounds(colleges: Pick<College, 'lat' | 'lng'>[]): [[number, number], [number, number]] {
  const lats = colleges.map((c) => c.lat);
  const lngs = colleges.map((c) => c.lng);
  return [[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]];
}

/** Where the visitor is looking, in Leaflet zoom units (MapLibre's 512px tiles are one level lower). */
export interface MapView {
  center: [number, number];
  zoom: number;
}

/** What the React component needs from either engine. */
export interface MapHandle {
  setColleges(colleges: College[]): void;
  fit(colleges: College[]): void;
  setView(view: MapView): void;
  getView(): MapView | null;
  destroy(): void;
}
