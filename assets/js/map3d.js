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
const SATELLITE_URL = 'assets/map/pingxiang-satellite.jpg';
const SATELLITE_LOW_URL = 'assets/map/pingxiang-satellite-low.jpg';
const ROADS_URL = 'assets/map/pingxiang-roads.png';
const SATELLITE_META_URL = 'assets/map/pingxiang-satellite-meta.json';
const CITY_LABEL_IDS = new Set([
  'wugongshan-summit',
  'nielong-cave',
  'yangshimu',
  'qiushou-square',
  'shangli-fireworks-expo',
  'lotus-memorial',
  'nanzheng-street',
]);

const MAJOR_LABEL_IDS = new Set([
  'wugongshan-summit',
  'wugongshan-meadow',
  'fayunjie',
  'nielong-cave',
  'yangshimu',
  'qiushou-square',
  'anyuan-memorial',
  'shangli-fireworks-expo',
  'lotus-memorial',
  'nanzheng-street',
  'pingxiang-museum',
  'yangqi-temple',
]);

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
    scaleX,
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

function mercator01(lon, lat) {
  const x = (lon + 180) / 360;
  const sin = Math.sin((Math.max(Math.min(lat, 85.05112878), -85.05112878) * Math.PI) / 180);
  const y = 0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI);
  return { x, y };
}

function makePointLabel(text, color = '#fff7e8') {
  const label = String(text || '未命名点位');
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(18, 31, 26, 0.88)';
  ctx.beginPath();
  ctx.roundRect(12, 22, canvas.width - 24, 84, 16);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(12, 22, 5, 84);
  ctx.fillStyle = '#fff7e8';
  ctx.font = '600 38px "Songti SC", "SimSun", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const shown = label.length > 14 ? `${label.slice(0, 13)}…` : label;
  ctx.fillText(shown, canvas.width / 2 + 4, canvas.height / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.renderOrder = 30;
  sprite.scale.set(4200, 840, 1);
  sprite.userData = { text: label };
  return sprite;
}

function makeMarkerDisc(color) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.beginPath();
  ctx.arc(64, 64, 48, 0, Math.PI * 2);
  ctx.fillStyle = '#fff8ea';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(64, 64, 37, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(64, 64, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#fff8ea';
  ctx.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false }));
  sprite.scale.set(1900, 1900, 1);
  sprite.renderOrder = 12;
  return sprite;
}

function makeHaloTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,0.95)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

let haloTexture = null;

function loadTexture(url) {
  return new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        resolve(texture);
      },
      undefined,
      () => reject(new Error(`影像加载失败：${url}`)),
    );
  });
}

export class Map3D {
  constructor(container, options = {}) {
    this.container = container;
    this.mode = options.mode || 'explore';
    this.points = options.points || [];
    this.onPointClick = options.onPointClick || (() => {});
    this.onDistrictClick = options.onDistrictClick || (() => {});
    this.onEmptyClick = options.onEmptyClick || (() => {});
    this.quality = options.quality || 'high';
    this.category = options.category || 'all';
    this.basemap = options.basemap || 'satellite';
    this.onPointHover = options.onPointHover || (() => {});
    this.onBasemapChange = options.onBasemapChange || (() => {});
    this.onBasemapError = options.onBasemapError || (() => {});
    this.selectedDistrict = null;
    this.hoveredPointId = null;
    this.lockedPointId = null;
    this.hoveredDistrict = null;
    this.satelliteReady = false;
    this.satelliteError = false;
    this.labelMode = '';
    this.themePointIds = null;
    this.themeAccent = null;
    this.themeDistricts = null;
    this.forceThemeLabels = false;
    this.isVisible = true;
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

    this.renderer.setPixelRatio(this.quality === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2));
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
    this.controls.addEventListener('start', () => {
      this.userInteracted = true;
      this.cameraGoal = null;
    });
    this.onPointerDownCancelFocus = () => {
      this.userInteracted = true;
      this.cameraGoal = null;
    };
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDownCancelFocus);

    this.districtGroup = new THREE.Group();
    this.overlayGroup = new THREE.Group();
    this.markerGroup = new THREE.Group();
    this.labelGroup = new THREE.Group();
    this.satelliteGroup = new THREE.Group();
    this.roadGroup = new THREE.Group();
    this.satelliteOutlineGroup = new THREE.Group();
    this.districtOverlayGroup = new THREE.Group();
    this.scene.add(this.districtGroup, this.overlayGroup, this.satelliteGroup, this.roadGroup, this.satelliteOutlineGroup, this.districtOverlayGroup, this.markerGroup, this.labelGroup);
    this.satelliteGroup.visible = false;
    this.roadGroup.visible = false;
    this.satelliteOutlineGroup.visible = false;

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
    this.visibilityObserver = new IntersectionObserver(([entry]) => { this.isVisible = !!entry?.isIntersecting; }, { threshold: 0.01 });
    this.visibilityObserver.observe(this.container);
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
      this.buildDistrictInteractionOverlays();
      this.setCityView();
      this.buildMarkers();
      if (this.pendingTheme) {
        const pendingTheme = this.pendingTheme;
        this.pendingTheme = null;
        this.setTheme(pendingTheme);
      }
      await this.buildSatelliteLayer();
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

  buildDistrictInteractionOverlays() {
    this.districtInteractionMeshes = new Map();
    this.districts.forEach((feature) => {
      const name = feature.properties.name;
      polygonParts(feature).forEach((poly) => {
        const outer = ringToShape(poly[0], this.projection);
        poly.slice(1).forEach((hole) => {
          const path = new THREE.Path();
          ringToShape(hole, this.projection, path);
          outer.holes.push(path);
        });
        const geometry = new THREE.ShapeGeometry(outer, 2);
        geometry.rotateX(-Math.PI / 2);
        geometry.translate(0, EXTRUDE_HEIGHT + 300, 0);
        const material = new THREE.MeshBasicMaterial({
          color: 0xc6382e,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.renderOrder = 6;
        mesh.visible = false;
        this.districtOverlayGroup.add(mesh);
        if (!this.districtInteractionMeshes.has(name)) this.districtInteractionMeshes.set(name, []);
        this.districtInteractionMeshes.get(name).push(mesh);
      });
    });
  }

  updateDistrictOverlays() {
    if (!this.districtInteractionMeshes) return;
    this.districtInteractionMeshes.forEach((meshes, name) => {
      const selected = name === this.selectedDistrict;
      const hovered = name === this.hoveredDistrict && !selected;
      const themed = !!this.themeDistricts?.has(name);
      meshes.forEach((mesh) => {
        mesh.visible = selected || hovered || themed;
        mesh.material.color.set(selected ? 0xc6382e : hovered ? 0xfff2da : (this.themeAccent || 0xfff2da));
        mesh.material.opacity = selected ? 0.32 : hovered ? 0.13 : themed ? 0.28 : 0;
      });
    });
  }

  setHoverDistrict(name) {
    if (this.hoveredDistrict === name) return;
    this.hoveredDistrict = name;
    this.updateDistrictOverlays();
  }

  async buildSatelliteLayer() {
    try {
      const response = await fetch(SATELLITE_META_URL);
      if (!response.ok) throw new Error(`影像元数据加载失败 ${response.status}`);
      this.satelliteMeta = await response.json();
      const satelliteTexture = await loadTexture(this.quality === 'low' ? SATELLITE_LOW_URL : SATELLITE_URL);
      const roadTexture = this.quality === 'low' ? null : await loadTexture(ROADS_URL);
      if (this.disposed) return;
      this.satelliteTexture = satelliteTexture;
      this.roadTexture = roadTexture;
      const satelliteMaterial = new THREE.MeshBasicMaterial({ map: satelliteTexture, toneMapped: false });
      const roadMaterial = roadTexture ? new THREE.MeshBasicMaterial({
        map: roadTexture,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
        toneMapped: false,
      }) : null;
      this.districts.forEach((feature) => {
        polygonParts(feature).forEach((poly) => {
          const geometry = this.createTexturedGeometry(poly, EXTRUDE_HEIGHT + 180);
          const satelliteMesh = new THREE.Mesh(geometry, satelliteMaterial);
          satelliteMesh.renderOrder = 2;
          this.satelliteGroup.add(satelliteMesh);
          if (roadMaterial) {
            const roadMesh = new THREE.Mesh(geometry.clone(), roadMaterial);
            roadMesh.renderOrder = 3;
            this.roadGroup.add(roadMesh);
          }
          const outline = this.createRingLines(poly, EXTRUDE_HEIGHT + 250, 0xfff6e7, 0.86);
          this.satelliteOutlineGroup.add(outline);
        });
      });
      this.satelliteReady = true;
      this.setBasemap(this.basemap);
    } catch (error) {
      this.satelliteError = true;
      this.onBasemapError?.('卫星影像加载失败，已切换到简洁行政区地图。影像与地名均未伪造。');
      this.setBasemap('clean');
    }
  }

  createTexturedGeometry(poly, y) {
    const outer = ringToShape(poly[0], this.projection);
    poly.slice(1).forEach((hole) => {
      const path = new THREE.Path();
      ringToShape(hole, this.projection, path);
      outer.holes.push(path);
    });
    const geometry = new THREE.ShapeGeometry(outer, 2);
    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, y, 0);
    this.applyMercatorUVs(geometry);
    return geometry;
  }

  applyMercatorUVs(geometry) {
    const meta = this.satelliteMeta;
    if (!meta) return;
    const nw = mercator01(meta.west, meta.north);
    const se = mercator01(meta.east, meta.south);
    const spanX = se.x - nw.x;
    const spanY = se.y - nw.y;
    const position = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    for (let i = 0; i < position.count; i += 1) {
      const lon = this.projection.centerLon + position.getX(i) / this.projection.scaleX;
      const lat = this.projection.centerLat - position.getZ(i) / METERS_PER_LAT;
      const m = mercator01(lon, lat);
      uv.setXY(i, (m.x - nw.x) / spanX, 1 - (m.y - nw.y) / spanY);
    }
    uv.needsUpdate = true;
  }

  createRingLines(poly, y, color, opacity) {
    const group = new THREE.Group();
    poly.forEach((ring) => {
      const points = ring.map((coord) => {
        const point = this.projection.project(coord);
        return new THREE.Vector3(point.x, y, point.z);
      });
      if (points.length && !points[0].equals(points[points.length - 1])) points.push(points[0].clone());
      group.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
      ));
    });
    return group;
  }

  setBasemap(style) {
    this.basemap = ['satellite', 'hybrid', 'clean'].includes(style) ? style : 'clean';
    const useImage = this.satelliteReady && this.basemap !== 'clean';
    this.satelliteGroup.visible = useImage;
    this.roadGroup.visible = useImage && this.basemap === 'hybrid' && !!this.roadTexture;
    this.satelliteOutlineGroup.visible = useImage;
    this.onBasemapChange?.(this.basemap, this.satelliteReady);
  }

  setHoverPoint(pointId) {
    if (this.hoveredPointId === pointId) return;
    this.hoveredPointId = pointId;
    this.applyMarkerStates();
    this.onPointHover?.(pointId);
  }

  setLockedPoint(pointId) {
    this.lockedPointId = pointId;
    this.applyMarkerStates();
  }

  clearLockedPoint() {
    this.lockedPointId = null;
    this.applyMarkerStates();
  }

  applyMarkerStates() {
    if (!this.markerGroups) return;
    this.markerGroups.forEach((group, id) => {
      const hovered = id === this.hoveredPointId;
      const locked = id === this.lockedPointId;
      const scale = locked ? 1.32 : hovered ? 1.2 : 1;
      group.scale.setScalar(scale);
      group.position.y = (group.userData.baseY || EXTRUDE_HEIGHT + 160) + (locked ? 420 : hovered ? 260 : 0);
      const label = group.userData.labelSprite;
      if (label) label.material.opacity = locked ? 1 : hovered ? 1 : 0.9;
    });
  }

  updateLabelDensity(force = false) {
    if (!this.labelSprites || !this.labelSprites.size || !this.cityView) return;
    const distance = this.camera.position.distanceTo(this.controls.target);
    const span = this.cityView.span;
    const mode = this.selectedDistrict
      ? distance < span * 0.32 ? 'street' : 'district'
      : distance > span * 0.6 ? 'city' : distance > span * 0.38 ? 'district' : 'street';
    if (!force && mode === this.labelMode) {
      this.labelSprites.forEach((sprite) => { sprite.visible = !!sprite.userData.allowed; });
      this.updateLabelScales(distance);
      this.applyLabelCollision();
      return;
    }
    this.labelMode = mode;
    this.labelSprites.forEach((sprite, id) => {
      const entry = sprite.userData.entry;
      if (!entry) return;
      const inDistrict = this.selectedDistrict && entry.point.district?.includes(this.selectedDistrict);
      const allowed = !!this.themePointIds || mode === 'street'
        || (mode === 'district' && (this.selectedDistrict ? inDistrict : MAJOR_LABEL_IDS.has(id)))
        || (mode === 'city' && CITY_LABEL_IDS.has(id));
      sprite.userData.allowed = !!allowed;
      sprite.visible = !!allowed;
    });
    this.updateLabelScales(distance);
    this.applyLabelCollision();
  }

  updateLabelScales(distance) {
    const width = THREE.MathUtils.clamp(distance * 0.22, 5200, 12000);
    this.labelSprites.forEach((sprite) => {
      sprite.scale.set(width, width / 4, 1);
    });
  }

  applyLabelCollision() {
    const candidates = [];
    const world = new THREE.Vector3();
    const rect = this.container.getBoundingClientRect();
    this.labelSprites.forEach((sprite, id) => {
      if (!sprite.visible) return;
      const priority = id === this.lockedPointId ? 0 : id === this.hoveredPointId ? 1 : MAJOR_LABEL_IDS.has(id) ? 2 : 3;
      sprite.getWorldPosition(world);
      const projected = world.clone().project(this.camera);
      candidates.push({
        id,
        sprite,
        priority,
        x: (projected.x + 1) * 0.5 * rect.width,
        y: (-projected.y + 1) * 0.5 * rect.height,
        visible: projected.z < 1,
      });
    });
    candidates.sort((a, b) => a.priority - b.priority);
    const boxes = [];
    candidates.forEach((item) => {
      const w = item.priority <= 1 ? 230 : 150;
      const h = item.priority <= 1 ? 44 : 32;
      const box = { left: item.x - w / 2, right: item.x + w / 2, top: item.y - h, bottom: item.y + 6 };
      const overlap = boxes.some((other) => !(box.right < other.left || box.left > other.right || box.bottom < other.top || box.top > other.bottom));
      const outside = item.x < 0 || item.x > rect.width || item.y < 0 || item.y > rect.height;
      if (!item.visible || outside || (overlap && item.priority > 1)) item.sprite.visible = false;
      else boxes.push(box);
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
    const aspect = (this.container.clientWidth || 1) / (this.container.clientHeight || 1);
    const portraitFactor = aspect < 0.86 ? 1.5 : aspect < 1.05 ? 1.18 : aspect < 1.25 ? 1.04 : 1;
    const wideView = aspect >= 1.05;
    this.cityView = {
      target: this.mapCenter.clone(),
      position: new THREE.Vector3(
        this.mapCenter.x,
        span * (wideView ? 0.62 : 0.52 * portraitFactor),
        this.mapCenter.z + span * (wideView ? 0.82 : 0.68 * portraitFactor),
      ),
      span,
    };
    this.cameraGoal = { position: this.cityView.position.clone(), target: this.cityView.target.clone() };
    this.controls.minDistance = span * 0.28;
    this.controls.maxDistance = span * 2.4;
    this.controls.target.copy(this.cityView.target);
    this.camera.position.copy(this.cityView.position);
    this.controls.update();
  }

  getClusterCell() {
    if (!this.cityView) return 5200;
    const distance = this.camera.position.distanceTo(this.controls.target);
    if (distance < this.cityView.span * 0.34) return 0;
    if (distance < this.cityView.span * 0.54) return 1600;
    return 2800;
  }

  buildMarkers() {
    this.markerGroup.clear();
    this.markerGroups = new Map();
    this.labelSprites = new Map();
    if (!this.projection) return;
    const points = this.points.filter((point) => {
      if (!point.geo || point.geo.length < 2) return false;
      if (this.themePointIds && !this.themePointIds.has(point.id)) return false;
      if (this.category !== 'all' && getPointCategory(point) !== this.category) return false;
      if (this.selectedDistrict && point.district && !point.district.includes(this.selectedDistrict)) return false;
      return true;
    });
    if (this.selectedDistrict) {
      points.forEach((point) => this.addPointMarker(point));
      this.updateLabelDensity(true);
      this.applyMarkerStates();
      return;
    }
    const cell = this.themePointIds ? 0 : this.getClusterCell();
    this.currentClusterCell = cell;
    if (cell === 0) {
      points.forEach((point) => this.addPointMarker(point));
      this.updateLabelDensity(true);
      this.applyMarkerStates();
      return;
    }
    const groups = new Map();
    points.forEach((point) => {
      const projected = this.projection.project(point.geo);
      const key = `${Math.floor(projected.x / cell)}:${Math.floor(projected.z / cell)}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ point, projected });
    });
    groups.forEach((items, key) => {
      if (items.length > 1 && !this.expandedCells.has(key)) {
        // 主要地标不隐藏进聚合点，保证全市视角始终能看到关键名称。
        const major = items.filter((item) => MAJOR_LABEL_IDS.has(item.point.id));
        const rest = items.filter((item) => !MAJOR_LABEL_IDS.has(item.point.id));
        major.forEach((item) => this.addPointMarker(item.point));
        if (rest.length > 1) {
          const avg = rest.reduce((acc, item) => ({ x: acc.x + item.projected.x / rest.length, z: acc.z + item.projected.z / rest.length }), { x: 0, z: 0 });
          this.addClusterMarker(avg, rest, `${key}:rest`);
        } else {
          rest.forEach((item) => this.addPointMarker(item.point));
        }
      } else {
        items.forEach((item) => this.addPointMarker(item.point));
      }
    });
    this.updateLabelDensity(true);
    this.applyMarkerStates();
  }

  addPointMarker(point) {
    const projected = this.projection.project(point.geo);
    const category = getPointCategory(point);
    const color = this.themeAccent || this.categoryColors[category] || '#33586d';
    const group = new THREE.Group();
    group.position.set(projected.x, EXTRUDE_HEIGHT + 160, projected.z);
    group.userData = { type: 'point', pointId: point.id, point };
    const exact = point.positionPrecision === 'exact';
    const stemHeight = exact ? 3000 : 2400;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(120, 170, stemHeight, 8),
      new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.12 }),
    );
    stem.position.y = stemHeight / 2;
    group.add(stem);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(390, 12, 8),
      new THREE.MeshStandardMaterial({ color: 0xfff3df, emissive: new THREE.Color(color), emissiveIntensity: 0.32, roughness: 0.45 }),
    );
    head.position.y = stemHeight + 260;
    group.add(head);
    haloTexture = haloTexture || makeHaloTexture();
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTexture,
      color: new THREE.Color(color),
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      depthTest: false,
    }));
    halo.scale.set(2600, 2600, 1);
    halo.position.y = stemHeight + 260;
    halo.renderOrder = 8;
    group.add(halo);
    if (!exact) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(280, 480, 24),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.44, side: THREE.DoubleSide, depthWrite: false }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 12;
      group.add(ring);
    }
    const disc = makeMarkerDisc(color);
    disc.position.y = stemHeight + 260;
    group.add(disc);
    this.markerGroup.add(group);
    group.userData.baseY = group.position.y;
    this.markerGroups.set(point.id, group);
    const label = makePointLabel(point.name, color);
    label.position.set(0, stemHeight + 980, 0);
    label.userData.entry = { point };
    group.add(label);
    group.userData.labelSprite = label;
    this.labelSprites.set(point.id, label);
  }

  addClusterMarker(position, items, key) {
    const sprite = makeCountSprite(items.length);
    sprite.position.set(position.x, EXTRUDE_HEIGHT + 1650, position.z);
    sprite.userData = { type: 'cluster', key, points: items.map((item) => item.point) };
    this.markerGroup.add(sprite);
  }

  setTheme(theme) {
    if (!this.projection) {
      this.pendingTheme = theme;
      return;
    }
    this.themePointIds = theme?.pointIds ? new Set(theme.pointIds) : null;
    this.themeAccent = theme?.accent || null;
    this.themeDistricts = null;
    this.overlayGroup.visible = !theme;
    if (this.themePointIds) {
      this.themeDistricts = new Set(this.points.filter((point) => this.themePointIds.has(point.id)).map((point) => String(point.district || '').split('·')[0].trim()));
    }
    this.buildMarkers();
    this.updateDistrictOverlays();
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
    this.updateDistrictOverlays();
    if (focus) this.focusDistrict(name);
    this.buildMarkers();
    this.onDistrictClick(name);
  }

  fitCityToViewport() {
    if (!this.cityView || !this.districtGroup) return;
    const target = this.cityView.target.clone();
    const direction = this.cityView.position.clone().sub(target).normalize();
    const points = [];
    this.districtGroup.updateMatrixWorld(true);
    this.districtGroup.traverse((object) => {
      const positions = object.geometry?.attributes?.position;
      if (!positions) return;
      const step = Math.max(1, Math.floor(positions.count / 260));
      for (let i = 0; i < positions.count; i += step) {
        points.push(object.localToWorld(new THREE.Vector3().fromBufferAttribute(positions, i)));
      }
    });
    if (!points.length) return;
    let distance = this.cityView.position.distanceTo(target);
    for (let i = 0; i < 14; i += 1) {
      this.camera.position.copy(target).add(direction.clone().multiplyScalar(distance));
      this.camera.lookAt(target);
      this.camera.updateMatrixWorld(true);
      let maxX = 0;
      let maxY = 0;
      points.forEach((point) => {
        const projected = point.clone().project(this.camera);
        maxX = Math.max(maxX, Math.abs(projected.x));
        maxY = Math.max(maxY, Math.abs(projected.y));
      });
      const excess = Math.max(maxX / 0.92, maxY / 0.88);
      if (excess <= 1.01) break;
      distance *= excess * 1.01;
    }
    const aspect = (this.container.clientWidth || 1) / (this.container.clientHeight || 1);
    if (aspect < 1.05) distance *= 0.82;
    this.cityView.position.copy(target).add(direction.multiplyScalar(distance));
    this.cameraGoal = { position: this.cityView.position.clone(), target: target.clone() };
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
    this.userInteracted = false;
    this.selectedDistrict = null;
    this.expandedCells.clear();
    this.districtMeshes.forEach((item) => {
      item.topMaterial.color.set(item.baseColor);
      item.sideMaterial.color.copy(new THREE.Color(item.baseColor).multiplyScalar(0.6));
    });
    this.hideDistrictInfo();
    this.updateDistrictOverlays();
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
    this.onPointerLeave = () => {
      this.setHoverPoint(null);
      this.setHoverDistrict(null);
      this.hideTooltip();
    };
    this.renderer.domElement.addEventListener('pointerleave', this.onPointerLeave);
  }

  updatePointer(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    const hit = this.raycast();
    if (hit?.type === 'point') {
      this.setHoverPoint(hit.point.id);
      this.setHoverDistrict(null);
      this.showTooltip(event, hit);
    } else if (hit?.type === 'cluster') {
      this.setHoverPoint(null);
      this.setHoverDistrict(null);
      this.showTooltip(event, hit);
    } else if (hit?.type === 'district') {
      this.setHoverPoint(null);
      this.setHoverDistrict(hit.name);
      this.showTooltip(event, hit);
    } else {
      this.setHoverPoint(null);
      this.setHoverDistrict(null);
      this.hideTooltip();
    }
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
    if (!execute) return hit;
    if (!hit) {
      this.onEmptyClick?.();
      return null;
    }
    if (hit.type === 'point') {
      this.setLockedPoint(hit.pointId);
      this.onPointClick(hit.pointId);
    }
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
    if (!this.isVisible || document.hidden) return;
    this.labelTick = (this.labelTick || 0) + 1;
    if (this.labelTick % 12 === 0) this.updateLabelDensity(false);
    if (!this.selectedDistrict && this.labelTick % 20 === 0 && this.currentClusterCell !== undefined && this.currentClusterCell !== this.getClusterCell()) this.buildMarkers();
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
    this.visibilityObserver?.disconnect();
    this.renderer?.domElement?.removeEventListener('pointerdown', this.onPointerDown);
    this.renderer?.domElement?.removeEventListener('pointerdown', this.onPointerDownCancelFocus);
    this.renderer?.domElement?.removeEventListener('pointerup', this.onPointerUp);
    this.renderer?.domElement?.removeEventListener('pointermove', this.onPointerMove);
    this.renderer?.domElement?.removeEventListener('dblclick', this.onDoubleClick);
    this.renderer?.domElement?.removeEventListener('pointerleave', this.onPointerLeave);
    const materials = new Set();
    const textures = new Set();
    this.scene?.traverse((object) => {
      object.geometry?.dispose?.();
      const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
      objectMaterials.filter(Boolean).forEach((material) => {
        if (materials.has(material)) return;
        materials.add(material);
        if (material.map) textures.add(material.map);
        material.dispose?.();
      });
    });
    textures.forEach((texture) => texture.dispose?.());
    this.controls?.dispose();
    this.renderer?.dispose();
    this.container.innerHTML = '';
  }
}

export function createMap3D(container, options = {}) {
  return new Map3D(container, options);
}
