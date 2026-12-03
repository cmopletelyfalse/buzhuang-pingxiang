/* =========================================================
   不装萍乡 · 演示地图引擎
   一个不依赖第三方地图 SDK 的可交互地图。地图底图为本地
   SVG 示意，点位使用自定义投影；接口保持独立，后续可替换为
   高德/腾讯地图适配器。
   ========================================================= */

const WORLD = { width: 1600, height: 1140 };
const MIN_ZOOM = 0.9;
const MAX_ZOOM = 4.8;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

function smoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`;
  const d = [`M ${points[0][0]} ${points[0][1]}`];
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d.push(`C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p2[0]} ${p2[1]}`);
  }
  return d.join(' ');
}

export class DemoMap {
  constructor(container, options = {}) {
    this.container = container;
    this.mode = options.mode || 'explore';
    this.route = options.route || null;
    this.routePoints = options.routePoints || [];
    this.onMarkerClick = options.onMarkerClick || (() => {});
    this.onViewChange = options.onViewChange || (() => {});
    this.points = options.points || [];
    this.markers = new Map();
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.fitScale = 1;
    this.baseX = 0;
    this.baseY = 0;
    this.dragging = false;
    this.moved = false;
    this.pointers = new Map();
    this.pinch = null;
    this.raf = 0;

    this.render();
    this.observe();
    this.bind();
    this.resize();
    if (this.mode === 'route' && this.routePoints.length) {
      requestAnimationFrame(() => this.fitToPoints(this.routePoints, 150, false));
    }
  }

  render() {
    this.container.innerHTML = `
      <div class="map-stage" tabindex="0" role="application" aria-label="萍乡示意地图，可拖动、缩放并点击点位">
        <div class="map-canvas">
          <img class="map-base" src="assets/map/pingxiang-demo.svg" alt="" draggable="false" />
          ${this.mode === 'route' ? '<svg class="route-overlay" viewBox="0 0 1600 1140" aria-hidden="true"></svg>' : ''}
        </div>
        <div class="map-markers" aria-live="off"></div>
        <div class="map-clusters" aria-live="off"></div>
      </div>
    `;
    this.stage = this.container.querySelector('.map-stage');
    this.canvas = this.container.querySelector('.map-canvas');
    this.markersRoot = this.container.querySelector('.map-markers');
    this.clustersRoot = this.container.querySelector('.map-clusters');
    this.routeOverlay = this.container.querySelector('.route-overlay');

    if (this.routeOverlay) {
      const pts = this.routePoints.map((p) => p.pos);
      if (pts.length) {
        const d = smoothPath(pts);
        this.routeOverlay.appendChild(svgEl('path', { d, class: 'route-line-shadow' }));
        this.routeOverlay.appendChild(svgEl('path', { d, class: 'route-line' }));
      }
    }

    this.renderMarkers();
  }

  renderMarkers() {
    this.markersRoot.innerHTML = '';
    this.markers.clear();

    const points = this.mode === 'route' ? this.routePoints : this.points;
    points.forEach((point, index) => {
      const marker = document.createElement('button');
      marker.type = 'button';
      marker.className = `map-marker${this.mode === 'route' ? ' is-route' : ''}${point.status === 'pending' ? ' is-pending' : ''}`;
      marker.dataset.pointId = point.id;
      marker.setAttribute('aria-label', `第 ${index + 1} 个点位：查看 ${point.name}`);
      marker.style.setProperty('--marker-color', point.layerColor || '#173d31');
      marker.innerHTML = `
        <span class="marker-pin"><span>${index + 1}</span></span>
        <span class="marker-label"><strong>${point.name}</strong><em>${point.district || ''}</em></span>
      `;
      marker.addEventListener('click', (event) => {
        event.stopPropagation();
        this.onMarkerClick(point.id);
      });
      this.markersRoot.appendChild(marker);
      this.markers.set(point.id, marker);
    });

    this.positionMarkers();
  }

  setPoints(points) {
    this.points = points;
    this.renderMarkers();
  }

  setActive(pointId) {
    this.markers.forEach((marker, id) => {
      marker.classList.toggle('is-active', id === pointId);
    });
  }

  highlightRouteStop(pointId) {
    this.markers.forEach((marker, id) => {
      marker.classList.toggle('is-current', id === pointId);
    });
  }

  observe() {
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    this.width = Math.max(rect.width, 1);
    this.height = Math.max(rect.height, 1);
    this.fitScale = Math.min(this.width / WORLD.width, this.height / WORLD.height);
    this.baseX = (this.width - WORLD.width * this.fitScale) / 2;
    this.baseY = (this.height - WORLD.height * this.fitScale) / 2;
    if (this.mode === 'route' && this.routePoints.length && !this.hasFit) {
      this.hasFit = true;
      this.fitToPoints(this.routePoints, 150, false);
    } else {
      this.apply();
    }
  }

  totalScale() {
    return this.fitScale * this.zoom;
  }

  apply() {
    const total = this.totalScale();
    this.canvas.style.transform = `translate(${this.baseX + this.panX}px, ${this.baseY + this.panY}px) scale(${total})`;
    this.positionMarkers();
    this.onViewChange({ zoom: this.zoom, panX: this.panX, panY: this.panY });
  }

  positionMarkers() {
    const total = this.totalScale();
    const offsetX = this.baseX + this.panX;
    const offsetY = this.baseY + this.panY;
    const points = this.mode === 'route' ? this.routePoints : this.points;
    const screens = [];
    points.forEach((point) => {
      const marker = this.markers.get(point.id);
      if (!marker) return;
      const left = offsetX + point.pos[0] * total;
      const top = offsetY + point.pos[1] * total;
      marker.style.left = `${left}px`;
      marker.style.top = `${top}px`;
      marker.style.visibility = 'visible';
      screens.push({ point, marker, x: left, y: top });
    });
    this.markersRoot.style.setProperty('--map-zoom', this.zoom.toFixed(3));
    if (this.mode === 'explore') this.updateClusters(screens);
    else if (this.clustersRoot) this.clustersRoot.innerHTML = '';
  }

  updateClusters(screens) {
    if (!this.clustersRoot) return;
    const threshold = 40;
    const used = new Set();
    const groups = [];
    screens.forEach((screen, index) => {
      if (used.has(index)) return;
      const group = [screen];
      used.add(index);
      screens.forEach((other, otherIndex) => {
        if (used.has(otherIndex)) return;
        if (Math.hypot(screen.x - other.x, screen.y - other.y) < threshold) {
          group.push(other);
          used.add(otherIndex);
        }
      });
      groups.push(group);
    });

    this.clustersRoot.innerHTML = '';
    groups.forEach((group) => {
      if (group.length === 1) return;
      group.forEach(({ marker }) => { marker.style.visibility = 'hidden'; });
      const x = group.reduce((sum, item) => sum + item.x, 0) / group.length;
      const y = group.reduce((sum, item) => sum + item.y, 0) / group.length;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'map-cluster';
      button.style.left = `${x}px`;
      button.style.top = `${y}px`;
      button.setAttribute('aria-label', `${group.length} 个点位在此重叠，点击放大查看`);
      button.innerHTML = `<span>${group.length}</span><small>点位</small>`;
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const rect = this.stage.getBoundingClientRect();
        this.zoomAt(1.9, rect.left + x, rect.top + y);
      });
      this.clustersRoot.appendChild(button);
    });
  }

  clampPan() {
    const total = this.totalScale();
    const mapW = WORLD.width * total;
    const mapH = WORLD.height * total;
    const margin = 70;
    const minX = this.width - this.baseX - mapW - margin;
    const maxX = -this.baseX + margin;
    const minY = this.height - this.baseY - mapH - margin;
    const maxY = -this.baseY + margin;
    this.panX = clamp(this.panX, Math.min(minX, maxX), Math.max(minX, maxX));
    this.panY = clamp(this.panY, Math.min(minY, maxY), Math.max(minY, maxY));
  }

  zoomAt(factor, clientX, clientY) {
    const rect = this.stage.getBoundingClientRect();
    const px = clientX == null ? this.width / 2 : clientX - rect.left;
    const py = clientY == null ? this.height / 2 : clientY - rect.top;
    const oldTotal = this.totalScale();
    const worldX = (px - this.baseX - this.panX) / oldTotal;
    const worldY = (py - this.baseY - this.panY) / oldTotal;
    const next = clamp(this.zoom * factor, MIN_ZOOM, MAX_ZOOM);
    if (next === this.zoom) return;
    this.zoom = next;
    const newTotal = this.totalScale();
    this.panX = px - this.baseX - worldX * newTotal;
    this.panY = py - this.baseY - worldY * newTotal;
    this.clampPan();
    this.apply();
  }

  zoomIn() {
    this.zoomAt(1.35);
  }

  zoomOut() {
    this.zoomAt(1 / 1.35);
  }

  reset() {
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.apply();
  }

  fitToPoints(points, padding = 130, animate = true) {
    if (!points.length) return;
    const xs = points.map((p) => p.pos[0]);
    const ys = points.map((p) => p.pos[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = Math.max(maxX - minX, 90);
    const spanY = Math.max(maxY - minY, 90);
    const desired = Math.min((this.width - padding * 2) / spanX, (this.height - padding * 2) / spanY);
    this.zoom = clamp(desired / this.fitScale, MIN_ZOOM, 3.1);
    const total = this.totalScale();
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    this.panX = this.width / 2 - this.baseX - centerX * total;
    this.panY = this.height / 2 - this.baseY - centerY * total;
    this.clampPan();
    if (animate) {
      this.stage.classList.add('is-animating');
      this.apply();
      clearTimeout(this._animTimer);
      this._animTimer = setTimeout(() => this.stage.classList.remove('is-animating'), 500);
    } else {
      this.apply();
    }
  }

  focusPoint(point, zoom = 2.5, animate = true) {
    if (!point) return;
    this.zoom = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
    const total = this.totalScale();
    this.panX = this.width / 2 - this.baseX - point.pos[0] * total;
    this.panY = this.height / 2 - this.baseY - point.pos[1] * total;
    this.clampPan();
    if (animate) {
      this.stage.classList.add('is-animating');
      this.apply();
      clearTimeout(this._animTimer);
      this._animTimer = setTimeout(() => this.stage.classList.remove('is-animating'), 500);
    } else {
      this.apply();
    }
  }

  bind() {
    this.onWheel = (event) => {
      event.preventDefault();
      const factor = event.deltaY > 0 ? 0.9 : 1.1;
      this.zoomAt(factor, event.clientX, event.clientY);
    };
    this.stage.addEventListener('wheel', this.onWheel, { passive: false });

    this.onPointerDown = (event) => {
      if (event.target.closest('.map-marker')) return;
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      this.stage.setPointerCapture(event.pointerId);
      if (this.pointers.size === 2) {
        const pts = [...this.pointers.values()];
        this.pinch = {
          distance: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
          zoom: this.zoom,
        };
        this.dragging = false;
      } else {
        this.dragging = true;
        this.moved = false;
        this.startX = event.clientX;
        this.startY = event.clientY;
        this.startPanX = this.panX;
        this.startPanY = this.panY;
        this.stage.classList.add('is-dragging');
      }
      this.stage.focus({ preventScroll: true });
    };

    this.onPointerMove = (event) => {
      if (!this.pointers.has(event.pointerId)) return;
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (this.pointers.size === 2 && this.pinch) {
        const pts = [...this.pointers.values()];
        const distance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (!this.pinch.distance) return;
        const factor = distance / this.pinch.distance;
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const target = clamp(this.pinch.zoom * factor, MIN_ZOOM, MAX_ZOOM);
        const ratio = target / this.zoom;
        this.zoomAt(ratio, midX, midY);
        this.pinch.zoom = this.zoom;
        this.pinch.distance = distance;
        return;
      }

      if (!this.dragging) return;
      const dx = event.clientX - this.startX;
      const dy = event.clientY - this.startY;
      if (Math.abs(dx) + Math.abs(dy) > 3) this.moved = true;
      this.panX = this.startPanX + dx;
      this.panY = this.startPanY + dy;
      this.clampPan();
      this.apply();
    };

    this.onPointerUp = (event) => {
      this.pointers.delete(event.pointerId);
      if (this.pointers.size < 2) this.pinch = null;
      if (this.pointers.size === 0) {
        this.dragging = false;
        this.stage.classList.remove('is-dragging');
      }
    };

    this.stage.addEventListener('pointerdown', this.onPointerDown);
    this.stage.addEventListener('pointermove', this.onPointerMove);
    this.stage.addEventListener('pointerup', this.onPointerUp);
    this.stage.addEventListener('pointercancel', this.onPointerUp);

    this.onKeyDown = (event) => {
      const step = 70;
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '_', '0'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'ArrowLeft') this.panX += step;
      if (event.key === 'ArrowRight') this.panX -= step;
      if (event.key === 'ArrowUp') this.panY += step;
      if (event.key === 'ArrowDown') this.panY -= step;
      if (event.key === '+' || event.key === '=') this.zoomIn();
      if (event.key === '-' || event.key === '_') this.zoomOut();
      if (event.key === '0') this.reset();
      this.clampPan();
      this.apply();
    };
    this.stage.addEventListener('keydown', this.onKeyDown);
  }

  destroy() {
    this.resizeObserver?.disconnect();
    clearTimeout(this._animTimer);
    this.container.innerHTML = '';
  }
}

/* 后续替换为真实地图时，保持以下适配器接口即可：
   init(container, options)
   setPoints(points)
   focusPoint(point)
   fitToPoints(points)
   destroy()
   高德/腾讯适配器负责把 GCJ-02 坐标、图层与标记事件映射到同一接口。 */

