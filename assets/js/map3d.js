/* =========================================================
   寻味萍乡 · 三维行政区地图
   Three.js + ExtrudeGeometry
   - 使用真实 DXF 转出的萍乡区县边界
   - 经纬度统一投影到局部米制坐标
   - 区县可选、点位可点击、密集点位聚合
   ========================================================= */

import * as THREE from '../vendor/three/three.module.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { mapPointCategories, getPointCategory } from './data.js';

const GEOJSON_URL = 'assets/map/pingxiang-dxf.geojson';
const EXTRUDE_HEIGHT = 4200;
const METERS_PER_LAT = 111320;

const DISTRICT_META = {
  安源区: {
    intro: '萍乡中心城区，安源路矿、秋收起义广场和城市生活点位集中在这里。',
    color: '#33586d',
  },
  湘东区: {
    intro: '萍乡西部，工业与乡村混合。现有公开点位较少，适合作为区域线索。',
    color: '#3c6072',
  },
  芦溪县: {
    intro: '武功山、孽龙洞等自然与户外地点所在区域；山区天气和开放情况需单独核对。',
    color: '#3f6b50',
  },
  上栗县: {
    intro: '萍乡北部，花炮产业和花炮文化博览园所在区域。',
    color: '#4b6372',
  },
  莲花县: {
    intro: '萍乡南部山区，莲花一枝枪纪念馆等红色历史地点所在区域。',
    color: '#8a5a38',
  },
};

let geoDataPromise = null;

function loadGeoData() {
  if (!geoDataPromise) {
    geoDataPromise = fetch(GEOJSON_URL).then((response) => {
      if (!response.ok) throw new Error(`行政区边界加载失败 ${response.status}`);
      return response.json();
    });
  }
  return geoDataPromise;
}

function polygonParts(feature) {
  const geometry = feature?.geometry;
  if (!geometry) return [];
  if (geometry.type === 'Polygon') return [geometry.coordinates];
  if (geometry.type === 'MultiPolygon') return geometry.coordinates;
  return [];
}

function allCoords(features) {
  const coords = [];
  const walk = (value) => {
    if (!Array.isArray(value)) return;
    if (typeof value[0] === 'number' && typeof value[1] === 'number') {
      coords.push(value);
      return;
    }
    value.forEach(walk);
  };
  features.forEach((feature) => polygonParts(feature).forEach((poly) => poly.forEach(walk)));
  return coords;
}

function createProjection(features) {
  const coords = allCoords(features);
  const lons = coords.map((p) => p[0]);
  const lats = coords.map((p) => p[1]);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const centerLon = (minLon + maxLon) / 2;
  const centerLat = (minLat + maxLat) / 2;
  const scaleX = METERS_PER_LAT * Math.cos((centerLat * Math.PI) / 180);
  return {
    centerLon,
    centerLat,
    bounds: { minLon, maxLon, minLat, maxLat },
    project([lon, lat]) {
      return {
        x: (lon - centerLon) * scaleX,
        z: -(lat - centerLat) * METERS_PER_LAT,
      };
    },
  };
}

function ringToShape(ring, projection, path = null) {
  const shape = path || new THREE.Shape();
  ring.forEach((coord, index) => {
    const point = projection.project(coord);
    if (index === 0) shape.moveTo(point.x, -point.z);
    else shape.lineTo(point.x, -point.z);
  });
  shape.closePath();
  return shape;
}

function makeTextSprite(text, color = '#fff7e8', background = 'rgba(20,35,30,0.5)', width = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = background;
  const radius = 22;
  const x = 16;
  const y = 20;
  const w = canvas.width - 32;
  const h = canvas.height - 40;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = '600 46px "Songti SC", "SimSun", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(6200, 1550, 1);
  sprite.renderOrder = 20;
  return sprite;
}

function makeCountSprite(count) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.38, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(27, 48, 58, 0.96)';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#f3eee2';
  ctx.stroke();
  ctx.fillStyle = '#f7efe0';
  ctx.font = '600 90px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(count), size / 2, size / 2 + 4);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(3600, 3600, 1);
  sprite.renderOrder = 15;
  return sprite;
}

export class Map3D {
  constructor(container, options = {}) {
    this.container = container;
    this.mode = options.mode || 'explore';
    this.points = options.points || [];
    this.onPointClick = options.onPointClick || (() => {});
    this.onDistrictClick = options.onDistrictClick || (() => {});
    this.category = options.category || 'all';
    this.selectedDistrict = null;
    this.expandedCells = new Set();
    this.disposed = false;
    this.tooltip = null;
    this.infoEl = null;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDown = null;
    this.categoryColors = Object.fromEntries(mapPointCategories.map((item) => [item.id, item.color]));

    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (error) {
      this.showWebGLError();
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = false;
    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 100, 260000);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.rotateSpeed = 0.55;
    this.controls.zoomSpeed = 0.8;
    this.controls.panSpeed = 0.6;
    this.controls.minPolarAngle = Math.PI * 0.10;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.enablePan = this.mode !== 'preview';
    this.controls.enabled = this.mode !== 'preview';

    this.districtGroup = new THREE.Group();
    this.overlayGroup = new THREE.Group();
    this.markerGroup = new THREE.Group();
    this.labelGroup = new THREE.Group();
    this.scene.add(this.districtGroup, this.overlayGroup, this.markerGroup, this.labelGroup);

    this.ambient = new THREE.AmbientLight(0xfff8eb, 2.1);
    this.hemi = new THREE.HemisphereLight(0xfff5e3, 0x607b72, 1.5);
    const sun = new THREE.DirectionalLight(0xfff3d8, 2.4);
    sun.position.set(-28000, 62000, 32000);
    this.scene.add(this.ambient, this.hemi, sun);

    this.clock = new THREE.Clock();
    this.cameraGoal = null;
    this.cityView = null;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);
    this.bindEvents();
    this.init();
    this.animate();
  }

  showWebGLError() {
    this.container.innerHTML = `<div class="map3d-error"><strong>当前浏览器无法启动 3D 地图</strong><p>请更换支持 WebGL 的浏览器，或先使用列表查看点位。</p></div>`;
  }

  async init() {
    try {
      this.geoData = await loadGeoData();
      if (this.disposed) return;
      this.features = this.geoData.features || [];
      this.districts = this.features.filter((feature) => feature.properties?.kind === 'district');
      this.overlays = this.features.filter((feature) => ['highlight', 'landmark'].includes(feature.properties?.kind));
      this.projection = createProjection(this.features);
      this.buildDistricts();
      this.buildOverlays();
      this.buildLabels();
      this.setCityView();
      this.buildMarkers();
      this.resize();
    } catch (error) {
      this.container.innerHTML = `<div class="map3d-error"><strong>行政区边界加载失败</strong><p>${String(error?.message || error).replaceAll('<', '&lt;')}</p></div>`;
    }
  }

  buildDistricts() {
    this.districtMeshes = new Map();
    this.districts.forEach((feature) => {
      const name = feature.properties.name;
      const meta = DISTRICT_META[name] || { intro: '', color: '#33586d' };
      const group = new THREE.Group();
      const topMaterial = new THREE.MeshStandardMaterial({
        color: meta.color,
        roughness: 0.84,
        metalness: 0.04,
      });
      const sideMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(meta.color).multiplyScalar(0.6),
        roughness: 0.92,
        metalness: 0.02,
      });
      polygonParts(feature).forEach((poly) => {
        const outer = ringToShape(poly[0], this.projection);
        poly.slice(1).forEach((hole) => {
          const path = new THREE.Path();
          ringToShape(hole, this.projection, path);
          outer.holes.push(path);
        });
        const geometry = new THREE.ExtrudeGeometry(outer, {
          depth: EXTRUDE_HEIGHT,
          bevelEnabled: true,
          bevelThickness: 80,
          bevelSize: 80,
          bevelSegments: 1,
          steps: 1,
          curveSegments: 2,
        });
        geometry.rotateX(-Math.PI / 2);
        const mesh = new THREE.Mesh(geometry, [topMaterial, sideMaterial]);
        mesh.userData = { type: 'district', name, feature };
        group.add(mesh);

        const outline = new THREE.LineSegments(
          new THREE.EdgesGeometry(geometry, 24),
          new THREE.LineBasicMaterial({ color: 0xfff7e9, transparent: true, opacity: 0.68 }),
        );
        group.add(outline);
      });
      group.userData = { type: 'district', name, feature };
      this.districtGroup.add(group);
      this.districtMeshes.set(name, { group, topMaterial, sideMaterial, baseColor: meta.color, feature });
    });
  }

  buildOverlays() {
    this.overlays.forEach((feature) => {
      const kind = feature.properties?.kind;
      polygonParts(feature).forEach((poly) => {
        const outer = ringToShape(poly[0], this.projection);
        poly.slice(1).forEach((hole) => {
          const path = new THREE.Path();
          ringToShape(hole, this.projection, path);
          outer.holes.push(path);
        });
        const geometry = new THREE.ShapeGeometry(outer, 2);
        geometry.rotateX(-Math.PI / 2);
        geometry.translate(0, EXTRUDE_HEIGHT + 220, 0);
        const material = new THREE.MeshBasicMaterial({
          color: kind === 'highlight' ? 0xc6382e : 0xa92b22,
          transparent: true,
          opacity: kind === 'highlight' ? 0.80 : 0.9,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.userData = { type: 'overlay', feature };
        this.overlayGroup.add(mesh);
      });
    });
  }

  buildLabels() {
    this.districts.forEach((feature) => {
      const name = feature.properties.name;
      const center = this.featureCenter(feature);
      if (!center) return;
      const sprite = makeTextSprite(name);
      sprite.position.set(center.x, EXTRUDE_HEIGHT + 920, center.z);
      sprite.raycast = () => {};
      this.labelGroup.add(sprite);
    });
  }

  featureCenter(feature) {
    const poly = polygonParts(feature)[0];
    if (!poly || !poly[0]?.length) return null;
    let x = 0;
    let z = 0;
    poly[0].forEach((coord) => {
      const point = this.projection.project(coord);
      x += point.x;
      z += point.z;
    });
    return { x: x / poly[0].length, z: z / poly[0].length };
  }

  featureBounds(feature) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    polygonParts(feature).forEach((poly) => {
      poly.forEach((ring) => {
        ring.forEach((coord) => {
          const point = this.projection.project(coord);
          minX = Math.min(minX, point.x);
          maxX = Math.max(maxX, point.x);
          minZ = Math.min(minZ, point.z);
          maxZ = Math.max(maxZ, point.z);
        });
      });
    });
    return { minX, maxX, minZ, maxZ, centerX: (minX + maxX) / 2, centerZ: (minZ + maxZ) / 2, span: Math.max(maxX - minX, maxZ - minZ) };
  }

  setCityView() {
    const all = this.features;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    all.forEach((feature) => {
      const b = this.featureBounds(feature);
      minX = Math.min(minX, b.minX); maxX = Math.max(maxX, b.maxX);
      minZ = Math.min(minZ, b.minZ); maxZ = Math.max(maxZ, b.maxZ);
    });
    this.mapCenter = new THREE.Vector3((minX + maxX) / 2, EXTRUDE_HEIGHT * 0.38, (minZ + maxZ) / 2);
    const span = Math.max(maxX - minX, maxZ - minZ);
    this.cityView = {
      target: this.mapCenter.clone(),
      position: new THREE.Vector3(this.mapCenter.x, span * 0.52, this.mapCenter.z + span * 0.68),
      span,
    };
    this.cameraGoal = { position: this.cityView.position.clone(), target: this.cityView.target.clone() };
    this.controls.minDistance = span * 0.28;
    this.controls.maxDistance = span * 2.4;
    this.controls.target.copy(this.cityView.target);
    this.camera.position.copy(this.cityView.position);
    this.controls.update();
  }

  buildMarkers() {
    this.markerGroup.clear();
    if (!this.projection) return;
    const points = this.points.filter((point) => {
      if (!point.geo || point.geo.length < 2) return false;
      if (this.category !== 'all' && getPointCategory(point) !== this.category) return false;
      if (this.selectedDistrict && point.district && !point.district.includes(this.selectedDistrict)) return false;
      return true;
    });
    if (this.selectedDistrict) {
      points.forEach((point) => this.addPointMarker(point));
      return;
    }
    const cell = 5200;
    const groups = new Map();
    points.forEach((point) => {
      const projected = this.projection.project(point.geo);
      const key = `${Math.floor(projected.x / cell)}:${Math.floor(projected.z / cell)}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ point, projected });
    });
    groups.forEach((items, key) => {
      if (items.length > 1 && !this.expandedCells.has(key)) {
        const avg = items.reduce((acc, item) => ({ x: acc.x + item.projected.x / items.length, z: acc.z + item.projected.z / items.length }), { x: 0, z: 0 });
        this.addClusterMarker(avg, items, key);
      } else {
        items.forEach((item) => this.addPointMarker(item.point));
      }
    });
  }

  addPointMarker(point) {
    const projected = this.projection.project(point.geo);
    const category = getPointCategory(point);
    const color = this.categoryColors[category] || '#33586d';
    const group = new THREE.Group();
    group.position.set(projected.x, EXTRUDE_HEIGHT + 160, projected.z);
    group.userData = { type: 'point', pointId: point.id, point };
    const exact = point.positionPrecision === 'exact';
    const stemHeight = exact ? 2200 : 1700;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(90, 120, stemHeight, 8),
      new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.12 }),
    );
    stem.position.y = stemHeight / 2;
    group.add(stem);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(300, 12, 8),
      new THREE.MeshStandardMaterial({ color: 0xfff3df, emissive: new THREE.Color(color), emissiveIntensity: 0.32, roughness: 0.45 }),
    );
    head.position.y = stemHeight + 220;
    group.add(head);
    if (!exact) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(280, 480, 24),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.44, side: THREE.DoubleSide, depthWrite: false }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 12;
      group.add(ring);
    }
    this.markerGroup.add(group);
  }

  addClusterMarker(position, items, key) {
    const sprite = makeCountSprite(items.length);
    sprite.position.set(position.x, EXTRUDE_HEIGHT + 1650, position.z);
    sprite.userData = { type: 'cluster', key, points: items.map((item) => item.point) };
    this.markerGroup.add(sprite);
  }

  setPoints(points) {
    this.points = points;
    this.buildMarkers();
  }

  setCategory(category) {
    this.category = category || 'all';
    this.buildMarkers();
  }

  selectDistrict(name, focus = true) {
    this.selectedDistrict = name;
    this.expandedCells.clear();
    this.districtMeshes.forEach((item, districtName) => {
      const selected = districtName === name;
      item.topMaterial.color.set(selected ? '#c6382e' : item.baseColor);
      item.sideMaterial.color.set(selected ? '#81231e' : new THREE.Color(item.baseColor).multiplyScalar(0.6));
    });
    const meta = DISTRICT_META[name];
    this.showDistrictInfo(name, meta?.intro || '');
    if (focus) this.focusDistrict(name);
    this.buildMarkers();
    this.onDistrictClick(name);
  }

  focusDistrict(name) {
    const feature = this.districts.find((item) => item.properties.name === name);
    if (!feature) return;
    const bounds = this.featureBounds(feature);
    const target = new THREE.Vector3(bounds.centerX, EXTRUDE_HEIGHT * 0.5, bounds.centerZ);
    const span = Math.max(bounds.span, 9000);
    this.cameraGoal = {
      target,
      position: new THREE.Vector3(bounds.centerX, span * 0.62, bounds.centerZ + span * 0.78),
    };
  }

  focusPoint(point) {
    if (!point?.geo) return;
    const projected = this.projection.project(point.geo);
    const target = new THREE.Vector3(projected.x, EXTRUDE_HEIGHT + 500, projected.z);
    this.cameraGoal = {
      target,
      position: new THREE.Vector3(projected.x + 5500, EXTRUDE_HEIGHT + 9000, projected.z + 9500),
    };
  }

  resetCity() {
    this.selectedDistrict = null;
    this.expandedCells.clear();
    this.districtMeshes.forEach((item) => {
      item.topMaterial.color.set(item.baseColor);
      item.sideMaterial.color.copy(new THREE.Color(item.baseColor).multiplyScalar(0.6));
    });
    this.hideDistrictInfo();
    if (this.cityView) this.cameraGoal = { position: this.cityView.position.clone(), target: this.cityView.target.clone() };
    this.buildMarkers();
  }

  zoomIn() {
    const offset = this.camera.position.clone().sub(this.controls.target);
    this.cameraGoal = {
      target: this.controls.target.clone(),
      position: this.controls.target.clone().add(offset.multiplyScalar(0.8)),
    };
  }

  zoomOut() {
    const offset = this.camera.position.clone().sub(this.controls.target);
    this.cameraGoal = {
      target: this.controls.target.clone(),
      position: this.controls.target.clone().add(offset.multiplyScalar(1.2)),
    };
  }

  setActive(pointId) {
    this.activePointId = pointId;
  }

  showDistrictInfo(name, intro) {
    if (this.mode === 'preview') return;
    if (!this.infoEl) {
      this.infoEl = document.createElement('div');
      this.infoEl.className = 'map3d-district-info';
      this.container.appendChild(this.infoEl);
    }
    this.infoEl.innerHTML = `<strong>${name}</strong><p>${intro}</p><button type="button" data-map3d-reset>返回全市</button>`;
    this.infoEl.hidden = false;
    this.infoEl.querySelector('[data-map3d-reset]')?.addEventListener('click', () => this.resetCity());
  }

  hideDistrictInfo() {
    if (this.infoEl) this.infoEl.hidden = true;
  }

  bindEvents() {
    this.onPointerDown = (event) => {
      this.pointerDown = { x: event.clientX, y: event.clientY, time: Date.now() };
    };
    this.onPointerUp = (event) => {
      if (!this.pointerDown) return;
      const moved = Math.hypot(event.clientX - this.pointerDown.x, event.clientY - this.pointerDown.y);
      const elapsed = Date.now() - this.pointerDown.time;
      this.pointerDown = null;
      if (moved < 7 && elapsed < 700) this.pick(event);
    };
    this.onPointerMove = (event) => {
      this.updatePointer(event);
    };
    this.onDoubleClick = (event) => {
      const hit = this.pick(event, false);
      if (!hit) return;
      if (hit.type === 'point') this.focusPoint(hit.point);
      if (hit.type === 'district') this.selectDistrict(hit.name);
    };
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.onPointerUp);
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.addEventListener('dblclick', this.onDoubleClick);
  }

  updatePointer(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    const hit = this.raycast();
    if (hit?.type === 'point' || hit?.type === 'cluster') this.showTooltip(event, hit);
    else if (hit?.type === 'district') this.showTooltip(event, hit);
    else this.hideTooltip();
  }

  raycast() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const markerHits = this.raycaster.intersectObjects(this.markerGroup.children, true);
    for (const hit of markerHits) {
      let node = hit.object;
      while (node && !node.userData?.type) node = node.parent;
      if (node?.userData?.type) return node.userData;
    }
    const districtHits = this.raycaster.intersectObjects(this.districtGroup.children, true);
    for (const hit of districtHits) {
      let node = hit.object;
      while (node && !node.userData?.type) node = node.parent;
      if (node?.userData?.type === 'district') return node.userData;
    }
    return null;
  }

  pick(event, execute = true) {
    this.updatePointer(event);
    const hit = this.raycast();
    if (!execute || !hit) return hit;
    if (hit.type === 'point') this.onPointClick(hit.pointId);
    else if (hit.type === 'cluster') {
      this.expandedCells.add(hit.key);
      this.buildMarkers();
      if (hit.points[0]) this.focusPoint(hit.points[0]);
    } else if (hit.type === 'district') this.selectDistrict(hit.name);
    return hit;
  }

  showTooltip(event, hit) {
    if (!this.tooltip) {
      this.tooltip = document.createElement('div');
      this.tooltip.className = 'map3d-tooltip';
      this.container.appendChild(this.tooltip);
    }
    const name = hit.type === 'district' ? hit.name : hit.type === 'cluster' ? `${hit.points.length} 个点位` : hit.point?.name;
    const category = hit.type === 'point' ? mapPointCategories.find((item) => item.id === getPointCategory(hit.point))?.label : '';
    this.tooltip.innerHTML = `<strong>${String(name || '').replaceAll('<', '&lt;')}</strong>${category ? `<span>${category}</span>` : ''}`;
    const rect = this.container.getBoundingClientRect();
    this.tooltip.style.left = `${event.clientX - rect.left + 14}px`;
    this.tooltip.style.top = `${event.clientY - rect.top + 14}px`;
    this.tooltip.hidden = false;
  }

  hideTooltip() {
    if (this.tooltip) this.tooltip.hidden = true;
  }

  resize() {
    if (!this.renderer) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  animate() {
    if (this.disposed) return;
    this.animationFrame = requestAnimationFrame(() => this.animate());
    this.controls.update();
    if (this.cameraGoal) {
      this.camera.position.lerp(this.cameraGoal.position, 0.08);
      this.controls.target.lerp(this.cameraGoal.target, 0.08);
      if (this.camera.position.distanceTo(this.cameraGoal.position) < 80) this.cameraGoal = null;
    }
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.disposed = true;
    cancelAnimationFrame(this.animationFrame);
    this.resizeObserver?.disconnect();
    this.renderer?.domElement?.removeEventListener('pointerdown', this.onPointerDown);
    this.renderer?.domElement?.removeEventListener('pointerup', this.onPointerUp);
    this.renderer?.domElement?.removeEventListener('pointermove', this.onPointerMove);
    this.renderer?.domElement?.removeEventListener('dblclick', this.onDoubleClick);
    this.controls?.dispose();
    this.renderer?.dispose();
    this.container.innerHTML = '';
  }
}

export function createMap3D(container, options = {}) {
  return new Map3D(container, options);
}
