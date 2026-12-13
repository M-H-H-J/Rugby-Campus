// Loaded on demand by CollegeMap when WebGL2 is available. MapLibre finds its web worker next to its own script,
// which a bundler moves, so point it at the bundled copy of the worker explicitly.
import { Map as GLMap, Marker, Popup, NavigationControl, AttributionControl, setWorkerUrl } from 'maplibre-gl';
import type { ErrorEvent as GLErrorEvent, GeoJSONSource, MapSourceDataEvent, PopupOptions } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { College } from '@/data/colleges';
import { visibleTimeout } from '@/lib/basemap';
import { BASEMAP_ATTRIBUTION, CLUSTER_MAX_ZOOM, CLUSTER_RADIUS, US_CENTER, clusterElement, pinBounds, pinLabel, pinSpec, popupNode, syncPopup, type MapHandle, type MapView } from '@/lib/mapMarkup';

setWorkerUrl(workerUrl);

export interface VectorMapOptions {
  style: string;
  onSelect: (slug: string) => void;
  /** How long to wait for the style and first tiles before giving up. */
  timeoutMs: number;
  /** Receives the map as soon as it exists, so pins show while the style loads. */
  onCreated: (handle: MapHandle) => void;
  /** Called if the map fails after it has loaded (e.g. the WebGL context is lost and not restored). */
  onLateFailure: (reason: string) => void;
}

// MapLibre tiles are 512px, Leaflet's 256px: the same view is one zoom level lower here.
const ZOOM_OFFSET = 1;

function popupOffset(width: number, height: number): PopupOptions['offset'] {
  const above: [number, number] = [0, -height + 4];
  return {
    center: [0, -height / 2], top: [0, 0], 'top-left': [0, 0], 'top-right': [0, 0],
    bottom: above, 'bottom-left': above, 'bottom-right': above,
    left: [width / 2, -height / 2], right: [-width / 2, -height / 2],
  };
}

function pinElement(c: College) {
  const spec = pinSpec(c);
  const el = document.createElement('div');
  el.className = 'rc-pin';
  el.innerHTML = spec.html;
  el.style.width = `${spec.width}px`;
  el.style.height = `${spec.height}px`;
  el.title = pinLabel(c);
  el.setAttribute('aria-label', pinLabel(c));
  return { el, spec };
}

const SOURCE = 'rc-colleges';

function toGeoJSON(colleges: College[]): GeoJSON.FeatureCollection<GeoJSON.Point, { slug: string }> {
  return {
    type: 'FeatureCollection',
    features: colleges.map((c) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [c.lng, c.lat] }, properties: { slug: c.slug } })),
  };
}

/** A constructor that throws can leave MapLibre's classes and children behind; Leaflet needs a clean container. */
function clearContainer(container: HTMLElement) {
  container.replaceChildren();
  for (const cls of [...container.classList]) if (cls.startsWith('maplibregl-')) container.classList.remove(cls);
}

/**
 * Mounts a native MapLibre map and resolves once it has drawn. Rejects (after destroying the map) if MapLibre throws,
 * the style or worker fails, or nothing loads in time, so the caller can fall back to Leaflet raster tiles.
 */
export function mountVectorMap(container: HTMLElement, { style, onSelect, timeoutMs, onCreated, onLateFailure }: VectorMapOptions): Promise<void> {
  let map: GLMap;
  try {
    map = new GLMap({
      container,
      style,
      center: [US_CENTER[1], US_CENTER[0]],
      zoom: 4 - ZOOM_OFFSET,
      minZoom: 3 - ZOOM_OFFSET,
      maxZoom: 18 - ZOOM_OFFSET,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
    });
  } catch (err) {
    clearContainer(container);
    return Promise.reject(err);
  }
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new NavigationControl({ showCompass: false }), 'top-left');
  map.addControl(new AttributionControl({ customAttribution: BASEMAP_ATTRIBUTION }), 'bottom-right');

  // Pins stay HTML markers (same markup, popups and keyboard access as before). A clustered GeoJSON source decides
  // which pins are visible on their own and where the numbered group circles go.
  let colleges: College[] = [];
  type Pin = { marker: Marker; popup: Popup; key: string };
  let pins = new Map<string, Pin>();
  const pinKey = (c: College) => [c.name, c.tier, c.affiliation, c.location, c.lat, c.lng].join('|');
  const clusters = new Map<number, Marker>();
  const shown = new Set<string>();
  let sourceReady = false;
  let destroyed = false;

  const makePin = (c: College) => {
    const { el, spec } = pinElement(c);
    // MapLibre's own focusAfterOpen runs before the popup is positioned (scrolling the page) and rings the button
    // on every tap; move focus only when the pin was opened from the keyboard.
    const node = popupNode(c, onSelect);
    const popup = new Popup({ maxWidth: '260px', closeButton: true, focusAfterOpen: false, offset: popupOffset(spec.width, spec.height) })
      .setDOMContent(node);
    popup.on('open', () => {
      syncPopup(node, c.slug);
      if (el.matches(':focus-visible')) popup.getElement()?.querySelector<HTMLElement>('[data-slug]')?.focus({ preventScroll: true });
    });
    return { marker: new Marker({ element: el, anchor: 'bottom' }).setLngLat([c.lng, c.lat]), popup, key: pinKey(c) };
  };

  const clearClusters = () => { clusters.forEach((m) => m.remove()); clusters.clear(); };

  const update = () => {
    if (destroyed) return;
    const visible = new Set<string>();
    const groups = new Map<number, { count: number; at: [number, number] }>();
    if (!sourceReady) {
      for (const c of colleges) visible.add(c.slug);
    } else {
      for (const f of map.querySourceFeatures(SOURCE)) {
        const p = f.properties as { cluster?: boolean; cluster_id?: number; point_count?: number; slug?: string };
        const at = (f.geometry as GeoJSON.Point).coordinates as [number, number];
        if (p.cluster && p.cluster_id != null) groups.set(p.cluster_id, { count: p.point_count ?? 0, at });
        else if (p.slug) visible.add(p.slug);
      }
    }
    for (const slug of [...shown]) {
      if (!visible.has(slug)) { pins.get(slug)?.marker.remove(); shown.delete(slug); }
    }
    for (const slug of visible) {
      const pin = pins.get(slug);
      if (shown.has(slug) || !pin) continue;
      // addTo() first, every time: it calls remove(), which drops the Enter/Space listener setPopup() adds.
      pin.marker.addTo(map).setPopup(pin.popup);
      shown.add(slug);
    }
    for (const [id, m] of clusters) if (!groups.has(id)) { m.remove(); clusters.delete(id); }
    for (const [id, g] of groups) {
      if (clusters.has(id)) continue;
      const el = clusterElement(g.count);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        (map.getSource(SOURCE) as GeoJSONSource | undefined)?.getClusterExpansionZoom(id)
          .then((z) => { if (!destroyed) map.easeTo({ center: g.at, zoom: z + 0.25 }); })
          .catch(() => map.easeTo({ center: g.at, zoom: map.getZoom() + 2 }));
      });
      clusters.set(id, new Marker({ element: el, anchor: 'center' }).setLngLat(g.at).addTo(map));
    }
  };

  const syncSource = () => {
    if (destroyed || !map.isStyleLoaded()) return;
    const data = toGeoJSON(colleges);
    const src = map.getSource(SOURCE) as GeoJSONSource | undefined;
    if (src) { src.setData(data); return; }
    map.addSource(SOURCE, { type: 'geojson', data, cluster: true, clusterRadius: CLUSTER_RADIUS, clusterMaxZoom: CLUSTER_MAX_ZOOM - ZOOM_OFFSET - 1 });
    // querySourceFeatures only sees tiles some layer has asked for; this one draws nothing.
    map.addLayer({ id: `${SOURCE}-index`, type: 'circle', source: SOURCE, paint: { 'circle-radius': 0, 'circle-opacity': 0 } });
  };

  // The last styledata event can fire before isStyleLoaded() is true, so keep trying on each frame until the source exists.
  const addSourceWhenReady = () => {
    if (destroyed || map.getSource(SOURCE)) { map.off('render', addSourceWhenReady); map.off('styledata', addSourceWhenReady); return; }
    syncSource();
  };
  map.on('styledata', addSourceWhenReady);
  map.on('render', addSourceWhenReady);
  map.on('sourcedata', (e: MapSourceDataEvent) => {
    if (e.sourceId !== SOURCE || !e.isSourceLoaded) return;
    if (!sourceReady) sourceReady = true;
    clearClusters();
    update();
  });
  map.on('move', update);
  map.on('moveend', update);

  const handle: MapHandle = {
    setColleges(next) {
      if (destroyed) return;
      colleges = next;
      // A pin is rebuilt only when what it shows changed (e.g. the live table replaced the bundled row).
      const keep = new Map<string, Pin>();
      for (const c of next) {
        const old = pins.get(c.slug);
        keep.set(c.slug, old && old.key === pinKey(c) ? old : makePin(c));
      }
      for (const [slug, p] of pins) if (keep.get(slug) !== p) { p.marker.remove(); shown.delete(slug); }
      pins = keep;
      clearClusters();
      syncSource();
      update();
    },
    fit(colleges) {
      if (destroyed || colleges.length === 0) return;
      const [[s, w], [n, e]] = pinBounds(colleges);
      map.fitBounds([[w, s], [e, n]], { padding: 40, maxZoom: 6 - ZOOM_OFFSET, animate: false });
    },
    setView({ center, zoom }: MapView) {
      if (!destroyed) map.jumpTo({ center: [center[1], center[0]], zoom: zoom - ZOOM_OFFSET });
    },
    getView() {
      if (destroyed) return null;
      const c = map.getCenter();
      return { center: [c.lat, c.lng], zoom: map.getZoom() + ZOOM_OFFSET };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      pins.forEach((p) => p.marker.remove());
      pins.clear();
      shown.clear();
      clearClusters();
      try { map.remove(); } catch (err) { console.warn('[map] MapLibre did not tear down cleanly', err); }
      clearContainer(container);
    },
  };
  onCreated(handle);

  return new Promise<void>((resolve, reject) => {
    let settled = false;
    let cancelRestore = () => {};
    const fail = (err: unknown) => {
      if (settled) return;
      settled = true;
      cancelTimeout();
      cancelRestore();
      handle.destroy();
      reject(err instanceof Error ? err : new Error(String(err)));
    };
    // Only visible time counts: a background tab can't draw, which is not a failure.
    const cancelTimeout = visibleTimeout(timeoutMs, () => fail(new Error(`style did not load and draw within ${timeoutMs / 1000}s of visible time`)));
    // Ready once the style has loaded and a frame has drawn. Not `load`, which also waits for every tile in view:
    // slow tiles fill in on their own, and the raster fallback would be no faster.
    const onRender = () => {
      if (settled || !map.isStyleLoaded()) return;
      settled = true;
      cancelTimeout();
      map.off('render', onRender);
      resolve();
    };
    map.on('render', onRender);
    // Tile, glyph and sprite errors leave a usable map; only a style that can't be fetched or parsed is fatal now.
    // Anything else is logged, and the visible-time timeout still catches a style that never loads.
    map.on('error', (e: GLErrorEvent & { tile?: unknown; sourceId?: string }) => {
      if (e.tile || e.sourceId) { console.warn('[map] basemap tile failed to load', e.error); return; }
      const url = (e.error as { url?: string } | undefined)?.url;
      if (!settled && url === style) fail(e.error);
      else console.warn('[map] basemap error', e.error);
    });
    // MapLibre also fires a lost/restored pair itself when it restarts its workers after the tab returns to the
    // foreground, so give every loss the same chance to recover, before and after the first draw.
    map.on('webglcontextlost', () => {
      cancelRestore();
      cancelRestore = visibleTimeout(5000, () => {
        if (destroyed) return;
        if (!settled) fail(new Error('WebGL context lost and not restored'));
        else onLateFailure('WebGL context lost and not restored');
      });
    });
    map.on('webglcontextrestored', () => cancelRestore());
  });
}
