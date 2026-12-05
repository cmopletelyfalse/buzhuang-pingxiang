/* =========================================================
   不装萍乡 · 地图引擎选择层
   优先使用 Leaflet + OpenStreetMap 真实底图；
   若 Leaflet 未加载，则退回本地 SVG 示意地图，保证仍可交互。
   ========================================================= */

import { DemoMap } from './map.js';

const OSM_TILES = 'https://tile.openstreetmap.de/{z}/{x}/{y}.png';
const OSM_COPYRIGHT = 'https://www.openstreetmap.org/copyright';
const BOUNDARY_URL = 'assets/map/pingxiang-boundary.json';
const DXF_URL = 'assets/map/pingxiang-dxf.geojson';
let boundaryDataPromise = null;
let dxfDataPromise = null;

function loadDxfData() {
  if (!dxfDataPromise) {
    dxfDataPromise = fetch(DXF_URL).then((response) => {
      if (!response.ok) throw new Error(`dxf ${response.status}`);
      return response.json();
    });
  }
  return dxfDataPromise;
}

function loadBoundaryData() {
  if (!boundaryDataPromise) {
    boundaryDataPromise = fetch(BOUNDARY_URL).then((response) => {
      if (!response.ok) throw new Error(`boundary ${response.status}`);
      return response.json();
    });
  }
  return boundaryDataPromise;
}

function latLng(point) {
  if (!point.geo || point.geo.length < 2) return null;
  return [point.geo[1], point.geo[0]];
}

function esc(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export class LeafletMap {
  constructor(container, options = {}) {
    this.container = container;
    this.L = window.L;
    this.mode = options.mode || 'explore';
    this.routePoints = options.routePoints || [];
    this.points = options.points || [];
    this.basemap = options.basemap || 'osm';
    this.initialBounds = options.bounds || null;
    this.onMarkerClick = options.onMarkerClick || (() => {});
    this.onViewChange = options.onViewChange || (() => {});
    this.markers = new Map();
    this.tileErrors = 0;

    this.map = this.L.map(container, {
      zoomControl: false,
      attributionControl: false,
      minZoom: 8,
      maxZoom: 18,
      zoomSnap: 0.5,
      wheelPxPerZoomLevel: 90,
      preferCanvas: this.basemap !== 'dxf',
      keyboard: true,
      dragging: this.mode !== 'preview',
      scrollWheelZoom: this.mode !== 'preview',
      doubleClickZoom: this.mode !== 'preview',
      touchZoom: this.mode !== 'preview',
      boxZoom: this.mode !== 'preview',
    });

    this.routeLayer = this.L.layerGroup().addTo(this.map);
    this.pointsLayer = this.createPointsLayer();
    this.pointsLayer.addTo(this.map);

    if (this.basemap === 'dxf') {
      this.tileLayer = null;
      this.map.getContainer().classList.add('is-vector-map');
      this.loadDxfBasemap();
    } else {
      this.tileLayer = this.L.tileLayer(OSM_TILES, {
        maxZoom: 18,
        crossOrigin: true,
        keepBuffer: 2,
        attribution: `&copy; <a href="${OSM_COPYRIGHT}">OpenStreetMap</a> contributors`,
      }).addTo(this.map);
      this.tileLayer.on('tileerror', () => {
        this.tileErrors += 1;
        if (this.tileErrors === 6) this.showTileError();
      });
    }

    this.boundaryVisible = this.basemap === 'osm' && options.boundary !== false;
    this.boundaryLayer = null;
    if (this.boundaryVisible) this.loadBoundary();

    this.renderMarkers();

    this.applyInitialView(false);

    this.resizeObserver = new ResizeObserver(() => this.map.invalidateSize());
    this.resizeObserver.observe(container);
    setTimeout(() => {
      this.map.invalidateSize();
      this.applyInitialView(false);
    }, 180);
    setTimeout(() => this.map.invalidateSize(), 500);
  }

  applyInitialView(animate = false) {
    if (this.initialBounds) {
      this.map.fitBounds(this.initialBounds, { padding: [16, 16], animate });
      return;
    }
    this.map.setView([27.622, 113.86], 11, { animate });
    if (this.mode === 'route' && this.routePoints.length) {
      this.fitToPoints(this.routePoints, 52, animate);
    } else if (this.points.length) {
      this.fitToPoints(this.points, 46, animate);
    }
  }

  async loadDxfBasemap() {
    try {
      const data = await loadDxfData();
      if (!this.map || !this.L?.geoJSON) return;
      const districtStyle = {
        className: 'dxf-poly dxf-district',
        color: '#f6efe2',
        weight: 1.2,
        opacity: 1,
        fillColor: '#33586d',
        fillOpacity: 0.94,
      };
      const highlightStyle = {
        className: 'dxf-poly dxf-highlight',
        color: '#fff8ec',
        weight: 1.7,
        opacity: 1,
        fillColor: '#c6382e',
        fillOpacity: 0.97,
      };
      const landmarkStyle = {
        className: 'dxf-poly dxf-landmark',
        color: '#fff8ec',
        weight: 1.2,
        opacity: 1,
        fillColor: '#a92b22',
        fillOpacity: 0.98,
      };
      this.basemapLayer = this.L.geoJSON(data, {
        style: (feature) => {
          const kind = feature?.properties?.kind;
          if (kind === 'highlight') return highlightStyle;
          if (kind === 'landmark') return landmarkStyle;
          return districtStyle;
        },
        onEachFeature: (feature, layer) => {
          if (feature.properties?.kind === 'district') {
            layer.bindTooltip(feature.properties.name, {
              permanent: true,
              direction: 'center',
              className: 'dxf-label',
              opacity: 1,
            });
          }
        },
      }).addTo(this.map);
    } catch {
      /* If the custom basemap is unavailable, leave the surface blank rather than faking a map. */
    }
  }

  async loadBoundary() {
    try {
      const data = await loadBoundaryData();
      if (!this.map || !this.L?.geoJSON) return;
      this.boundaryLayer = this.L.geoJSON(data, {
        style: {
          color: '#7b4f2c',
          weight: 1.8,
          opacity: 0.92,
          fillColor: '#c9a36a',
          fillOpacity: 0.05,
          dashArray: '5 4',
        },
        interactive: false,
      }).addTo(this.map);
    } catch {
      /* Boundary is an optional reference layer; keep the map usable if it fails. */
    }
  }

  setBoundaryVisible(visible) {
    this.boundaryVisible = !!visible;
    if (!this.boundaryLayer) {
      if (visible) this.loadBoundary();
      return;
    }
    if (visible) this.boundaryLayer.addTo(this.map);
    else this.map.removeLayer(this.boundaryLayer);
  }

  createPointsLayer() {
    if ((this.mode === 'explore' || this.mode === 'preview') && this.L.markerClusterGroup) {
      return this.L.markerClusterGroup({
        showCoverageOnHover: false,
        spiderfyOnMaxZoom: true,
        zoomToBoundsOnClick: true,
        maxClusterRadius: 42,
        spiderfyDistanceMultiplier: 1.5,
        iconCreateFunction: (cluster) => {
          const count = cluster.getChildCount();
          return this.L.divIcon({
            className: 'real-cluster-wrap',
            html: `<div class="real-cluster"><span>${count}</span><small>点位</small></div>`,
            iconSize: [46, 46],
            iconAnchor: [23, 23],
          });
        },
      });
    }
    return this.L.layerGroup();
  }

  createMarker(point, index) {
    const coords = latLng(point);
    if (!coords) return null;
    const statusClass = point.status === 'pending' ? ' is-pending' : '';
    const icon = this.L.divIcon({
      className: 'real-marker-wrap',
      html: `<div class="real-marker${statusClass}" style="--marker-color:${point.layerColor || '#173d31'}"><span>${index + 1}</span></div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      tooltipAnchor: [0, -18],
    });
    const marker = this.L.marker(coords, {
      icon,
      riseOnHover: true,
      keyboard: true,
      title: `${index + 1}. ${point.name}`,
      alt: point.name,
    });
    marker.on('click', () => this.onMarkerClick(point.id));
    marker.bindTooltip(
      `<strong>${esc(point.name)}</strong><em>${esc(point.district || '')}</em>`,
      { direction: 'top', offset: [0, -12], opacity: 1, className: 'real-map-tooltip' },
    );
    marker.pointId = point.id;
    return marker;
  }

  renderMarkers() {
    this.pointsLayer.clearLayers();
    this.routeLayer.clearLayers();
    this.markers.clear();

    const points = this.mode === 'route' ? this.routePoints : this.points;

    if (this.mode === 'route' && points.length) {
      const latlngs = points.map(latLng).filter(Boolean);
      this.L.polyline(latlngs, {
        color: '#f3eee2',
        weight: 9,
        opacity: 0.8,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(this.routeLayer);
      this.L.polyline(latlngs, {
        color: '#c3422c',
        weight: 3.2,
        opacity: 0.95,
        dashArray: '10 9',
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(this.routeLayer);
    }

    const markers = [];
    points.forEach((point, index) => {
      const marker = this.createMarker(point, index);
      if (!marker) return;
      this.markers.set(point.id, marker);
      markers.push(marker);
    });
    if (typeof this.pointsLayer.addLayers === 'function') {
      this.pointsLayer.addLayers(markers);
    } else {
      markers.forEach((marker) => this.pointsLayer.addLayer(marker));
    }
  }

  setPoints(points) {
    this.points = points;
    this.renderMarkers();
  }

  setRouteLines(lines = []) {
    if (!this.routeLinesGroup) {
      this.routeLinesGroup = this.L.layerGroup().addTo(this.map);
    }
    this.routeLinesGroup.clearLayers();
    this.container.dataset.routeLines = String(lines.length);
    lines.forEach((line) => {
      const coords = (line.coords || []).filter((coord) => Array.isArray(coord) && coord.length === 2);
      if (coords.length < 2) return;
      const polyline = this.L.polyline(coords, {
        color: line.color || '#c3422c',
        weight: 3,
        opacity: 0.88,
        dashArray: '7 7',
        lineCap: 'round',
        lineJoin: 'round',
      });
      polyline.bindTooltip(line.title || '路线', { sticky: true, className: 'real-map-tooltip' });
      polyline.addTo(this.routeLinesGroup);
    });
  }

  setActive(pointId) {
    this.markers.forEach((marker, id) => {
      const element = marker.getElement?.();
      const pin = element?.querySelector?.('.real-marker');
      if (pin) pin.classList.toggle('is-active', id === pointId);
    });
  }

  highlightRouteStop(pointId) {
    this.markers.forEach((marker, id) => {
      const element = marker.getElement?.();
      const pin = element?.querySelector?.('.real-marker');
      if (pin) pin.classList.toggle('is-current', id === pointId);
    });
    const active = this.markers.get(pointId);
    if (active && this.mode === 'route') {
      this.onViewChange({ activePoint: pointId });
    }
  }

  fitToPoints(points, padding = 50, animate = true) {
    const coords = points.map(latLng).filter(Boolean);
    if (!coords.length) return;
    const bounds = this.L.latLngBounds(coords);
    const maxZoom = this.mode === 'route' ? 14 : 11;
    this.map.fitBounds(bounds, {
      padding: [padding, padding],
      maxZoom,
      animate,
      duration: 0.6,
    });
  }

  focusPoint(point, zoom = 14, animate = true) {
    const coords = latLng(point);
    if (!coords) return;
    if (animate) this.map.flyTo(coords, zoom, { duration: 0.7 });
    else this.map.setView(coords, zoom, { animate: false });
  }

  zoomIn() {
    this.map.zoomIn();
  }

  zoomOut() {
    this.map.zoomOut();
  }

  reset() {
    if (this.initialBounds) {
      this.map.fitBounds(this.initialBounds, { padding: [16, 16], animate: true });
      return;
    }
    if (this.mode === 'route' && this.routePoints.length) {
      this.fitToPoints(this.routePoints, 52, true);
    } else if (this.points.length) {
      this.fitToPoints(this.points, 46, true);
    } else {
      this.map.setView([27.622, 113.86], 11);
    }
  }

  showTileError() {
    if (this.container.querySelector('.map-tile-error')) return;
    const el = document.createElement('div');
    el.className = 'map-tile-error';
    el.innerHTML = `真实底图加载失败。请检查网络，或直接打开 <a href="${OSM_COPYRIGHT}" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> 核对位置。`;
    this.container.appendChild(el);
  }

  destroy() {
    this.resizeObserver?.disconnect();
    this.map?.remove();
    this.container.innerHTML = '';
  }
}

export function createMap(container, options = {}) {
  if (window.L) {
    try {
      return new LeafletMap(container, options);
    } catch (error) {
      console.warn('Leaflet map failed, falling back to demo basemap:', error);
      try {
        container.removeAttribute('_leaflet_id');
        container.className = '';
      } catch {
        /* noop */
      }
      container.innerHTML = '';
    }
  }
  return new DemoMap(container, options);
}

