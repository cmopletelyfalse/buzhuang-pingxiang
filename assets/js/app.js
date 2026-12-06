/* =========================================================
   寻味萍乡 · 应用层
   Hash 路由 + 原生组件模板 + 真实交互。无第三方运行时依赖。
   ========================================================= */

import {
  site, layers, mapLayers, mapPointCategories, getPointCategory, themes, statuses, ratingDimensions, sourceTypes, openStatuses, positionPrecisions, anyuanTopic,
  points, routes as routeData, stories, storyCategories,
  transportGuides, packingGroups, intensityLevels, dishes, rainyPlans,
  liveDataModules, photoCredits, verificationLegend,
  getPoint, getRoute, getStory, getLayer, getMapLayer, getTheme, pointOverall, routesForPoint, countByLayer, countByMapLayer,
  pointsForTheme, storiesForTheme, routesForTheme,
} from './data.js';
import { createMap } from './map-engine.js';
import { mountWeather } from './weather.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const app = $('#app');
const overlayRoot = $('#overlay-root');
const toastEl = $('#toast');

const FAV_KEY = 'bzp_favorites_v1';
const PACK_KEY = 'bzp_packing_v1';
const MAP_BOUNDS = [[26.90, 113.50], [28.10, 114.45]];
let map3dLoader = null;
function loadMap3D() {
  if (!map3dLoader) map3dLoader = import('./map3d.js').then((module) => module.createMap3D);
  return map3dLoader;
}

const state = {
  page: 'home',
  layer: 'all',
  status: 'all',
  sourceFilter: 'all',
  openFilter: 'all',
  visitOnly: false,
  boundaryVisible: true,
  query: '',
  activePointId: null,
  routeFilter: 'all',
  storyFilter: 'all',
  intensityIndex: 0,
  slideIndex: 0,
  activeTheme: null,
  slideTimer: null,
  map: null,
  map3d: null,
  homeMap: null,
  category: 'all',
  routeMap: null,
  routeLayerVisible: false,
  customRoute: [],
  currentRoute: null,
  journeyIndex: -1,
  favorites: loadJSON(FAV_KEY, { points: [], routes: [] }),
  packing: loadJSON(PACK_KEY, {}),
  lastFocus: null,
  revealObserver: null,
};

/* ---------------- storage & utilities ---------------- */

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode — keep the session usable */
  }
}

function esc(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function enrichPoint(point) {
  const layer = getLayer(point.layer);
  const mapLayer = getMapLayer(point.mapLayer);
  return {
    ...point,
    layerColor: mapLayer?.color || layer?.color || '#173d31',
    layerName: mapLayer?.name || layer?.name || '',
    layerIndex: mapLayer?.index || layer?.index || '',
    subLayerName: layer?.name || '',
    coordinate_system: point.coordinate_system || 'WGS84',
    description: point.description || point.tagline || '',
    subLayerShort: layer?.short || '',
  };
}

const enrichedPoints = points.map(enrichPoint);

function getEnrichedPoint(id) {
  return enrichedPoints.find((p) => p.id === id);
}

function pointImage(point, className = '', loading = 'lazy') {
  if (point.image) {
    return `<img class="${className}" src="${point.image}" alt="${esc(point.imageAlt || point.name)}" loading="${loading}" />`;
  }
  return `<div class="${className} no-photo" style="--layer-color:${point.layerColor || getMapLayer(point.mapLayer)?.color || '#173d31'}" aria-label="暂无可靠实拍">
    <span>${esc(point.name)}</span><small>暂无可靠实拍 · 待补图</small>
  </div>`;
}

function statusBadge(statusId, extra = '') {
  const status = statuses[statusId] || statuses.pending;
  const demo = status.demo && statusId !== 'pending' ? '<span class="badge-demo">演示</span>' : '';
  return `<span class="status-badge ${extra}" data-tone="${status.tone}"><span>${status.label}</span>${demo}</span>`;
}

function ratingMini(point) {
  const overall = pointOverall(point);
  if (!overall) return '<span class="rating-mini"><span>暂不评分</span></span>';
  return `<span class="rating-mini"><strong>${overall.toFixed(1)}</strong><span>/ 5 · 演示</span></span>`;
}

function ratingBlock(point) {
  const overall = pointOverall(point);
  if (!overall) {
    return `<div class="rating-empty">待核验点位暂不评分。<br />没有足够可靠的体验信息，就不制造一个看起来精确的分数。</div>`;
  }
  const dims = ratingDimensions[point.layer] || [];
  const bars = dims.map((dim) => {
    const val = point.rating.dims[dim] ?? 0;
    return `<div class="rating-bar">
      <span>${dim}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${(val / 5) * 100}%"></span></span>
      <span class="bar-val">${val.toFixed(1)}</span>
    </div>`;
  }).join('');
  const latest = point.reviews?.[0]?.date || point.checked;
  return `<div class="rating-block">
    <div class="rating-head">
      <div class="rating-score"><strong>${overall.toFixed(1)}</strong><span>/ 5</span></div>
      <div class="rating-meta">${point.rating.count} 条演示评价<br />最近评价 ${esc(latest)}<br /><span class="demo-tag">非真实游客反馈</span></div>
    </div>
    <div class="rating-bars">${bars}</div>
    <p style="margin-top:12px;color:var(--ink-3);font-size:8px;line-height:1.7">${point.ratingScope ? `${esc(point.ratingScope)}<br />` : ''}评分口径：各维度等权平均，仅用于界面演示，不代表真实游客评分。</p>
  </div>`;
}

function updateHeader() {
  $$('.primary-nav a, .mobile-nav a').forEach((link) => {
    const href = link.getAttribute('href');
    const isActive =
      (state.page === 'home' && href === '#/') ||
      (state.page === 'explore' && href === '#/explore') ||
      (state.page === 'routes' && href === '#/routes') ||
      (state.page === 'route' && href === '#/routes') ||
      (state.page === 'stories' && href === '#/stories') ||
      (state.page === 'story' && href === '#/stories') ||
      (state.page === 'tools' && href === '#/tools') ||
      (state.page === 'theme' && href.startsWith('#/theme/') && location.hash.startsWith(href));
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  updateFavoriteCount();
}

function updateFavoriteCount() {
  const count = state.favorites.points.length + state.favorites.routes.length;
  $$('.save-count').forEach((el) => { el.textContent = count; });
  $$('.save-btn').forEach((btn) => btn.setAttribute('aria-label', `我的收藏，${count} 项`));
}

function isFavorite(kind, id) {
  return state.favorites[kind]?.includes(id);
}

function toggleFavorite(kind, id) {
  const list = state.favorites[kind];
  const idx = list.indexOf(id);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(id);
  saveJSON(FAV_KEY, state.favorites);
  updateFavoriteCount();
  syncFavoriteButtons(kind, id);
  const name = kind === 'points' ? getPoint(id)?.name : getRoute(id)?.title;
  showToast(idx >= 0 ? `已取消收藏「${name}」` : `已收藏「${name}」`);
  if ($('#favorites-overlay')) renderFavoritesOverlay();
}

function syncFavoriteButtons(kind, id) {
  const saved = isFavorite(kind, id);
  $$(`[data-action="toggle-favorite"][data-kind="${kind}"][data-id="${id}"]`).forEach((btn) => {
    btn.classList.toggle('is-saved', saved);
    const label = btn.querySelector('[data-fav-label]');
    if (label) label.textContent = saved ? '已收藏' : (kind === 'points' ? '收藏点位' : '收藏路线');
  });
}

function showToast(message) {
  toastEl.innerHTML = `<span>${esc(message)}</span>`;
  toastEl.classList.add('is-visible');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
}

function copyLink() {
  const url = location.href;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(url).then(
      () => showToast('链接已复制'),
      () => showToast('复制失败，请手动复制地址栏链接'),
    );
  } else {
    showToast('请手动复制地址栏链接');
  }
}

/* ---------------- overlays ---------------- */

function openOverlay(inner, { align = 'align-right', id = '' } = {}) {
  state.lastFocus = document.activeElement;
  overlayRoot.innerHTML = `<div class="overlay ${align}" ${id ? `id="${id}"` : ''} data-overlay>
    ${inner}
  </div>`;
  const overlay = $('.overlay', overlayRoot);
  requestAnimationFrame(() => overlay.classList.add('is-open'));
  document.body.classList.add('is-locked');
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeOverlay();
  });
  setTimeout(() => {
    const focusTarget = overlay.querySelector('[data-autofocus]') || overlay.querySelector('.overlay-panel, .drawer') || overlay.querySelector('.overlay-close');
    focusTarget?.focus({ preventScroll: true });
  }, 80);
}

function closeOverlay() {
  const overlay = $('.overlay', overlayRoot);
  if (!overlay) return;
  overlay.classList.remove('is-open');
  document.body.classList.remove('is-locked');
  setTimeout(() => { overlayRoot.innerHTML = ''; }, 320);
  if (state.lastFocus?.focus) state.lastFocus.focus({ preventScroll: true });
}

const STATION_GEO = [113.835958, 27.650311];
const NORTH_STATION_GEO = [113.842300, 27.687454];

function haversineKm(a, b) {
  if (!a || !b) return null;
  const [lon1, lat1] = a;
  const [lon2, lat2] = b;
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

function travelEstimate(point, origin) {
  const km = haversineKm(origin, point.geo);
  if (km == null) return null;
  const roadKm = km * 1.35;
  const minutes = Math.max(6, Math.round(5 + (roadKm / 32) * 60));
  return { km: Math.round(km * 10) / 10, roadKm: Math.round(roadKm * 10) / 10, minutes };
}

function nearbyPoints(point, limit = 5) {
  return enrichedPoints
    .filter((item) => item.id !== point.id && item.geo)
    .map((item) => ({ point: item, km: haversineKm(point.geo, item.geo) }))
    .filter((item) => item.km != null && item.km <= 12)
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
}

function renderMapHoverPanel(pointId, locked = false) {
  const host = $('#map-hover-panel');
  if (!host) return;
  const point = pointId ? getEnrichedPoint(pointId) : null;
  if (!point) {
    host.classList.remove('is-locked');
    host.innerHTML = '<div class="map-hover-default"><strong>地图点位</strong><p>把鼠标移到标记上查看资料，点击标记可锁定；手机上点击标记打开底部详情。</p></div>';
    return;
  }
  const category = mapPointCategories.find((item) => item.id === getPointCategory(point)) || mapPointCategories[0];
  const image = point.image
    ? `<img src="${point.image}" alt="${esc(point.imageAlt || point.name)}" loading="lazy" />`
    : `<div class="map-hover-noimg" style="--cat-color:${category.color}">${esc(point.name)}<small>暂无可靠实拍</small></div>`;
  host.classList.toggle('is-locked', locked);
  host.innerHTML = `<div class="map-hover-card">
    <div class="map-hover-image">${image}</div>
    <div class="map-hover-body">
      <div class="map-hover-top"><span class="map-hover-cat"><i style="--cat-color:${category.color}"></i>${esc(category.label)}</span><span>${esc(point.district)}</span></div>
      <h3>${esc(point.name)}</h3>
      <p>${esc(point.tagline)}</p>
      <dl>
        <div><dt>来源</dt><dd>${esc(sourceTypes[point.sourceType]?.label || '未核实')}</dd></div>
        <div><dt>开放</dt><dd>${esc(openStatuses[point.openStatus]?.label || '未知')}</dd></div>
      </dl>
      <div class="map-hover-actions">
        <button type="button" class="btn btn-outline" data-action="open-point" data-point-id="${point.id}">查看完整详情 <span>↗</span></button>
        ${locked ? '<button type="button" class="map-hover-clear" data-action="clear-map-point">清除选择 ×</button>' : '<span class="map-hover-hint">点击标记可锁定</span>'}
      </div>
    </div>
  </div>`;
}

function handleMapPointClick(id) {
  const point = getEnrichedPoint(id);
  if (!point) return;
  state.activePointId = id;
  state.lockedPointId = id;
  state.map3d?.setLockedPoint(id);
  renderMapHoverPanel(id, true);
  $$('[data-map-point]').forEach((el) => el.classList.toggle('is-active', el.dataset.mapPoint === id));
  if (window.matchMedia('(max-width: 900px)').matches) {
    openPointPanel(id, { fromMap: true });
  }
}

function openPointPanel(id, { fromMap = false } = {}) {
  const point = getEnrichedPoint(id);
  if (!point) return;
  state.activePointId = id;
  state.map3d?.setActive?.(id);
  const related = routesForPoint(id);
  const theme = getTheme(point.themeId);
  const dims = ratingDimensions[point.layer] || [];
  const facts = [
    ['推荐停留', point.duration],
    ['适合人群', point.crowd.join(' · ')],
    ['交通方式', point.transport],
    ['门票 / 消费', point.cost],
  ].map(([k, v]) => `<div class="fact"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  const fromStation = point.access?.station ? { km: point.access.station.km, minutes: point.access.station.min } : travelEstimate(point, STATION_GEO);
  const fromNorth = point.access?.north ? { km: point.access.north.km, minutes: point.access.north.min } : travelEstimate(point, NORTH_STATION_GEO);
  const nearby = nearbyPoints(point, 5);
  const nearbyHtml = nearby.length
    ? nearby.map(({ point: item, km }) => `<button class="nearby-item" type="button" data-action="open-point" data-point-id="${item.id}">
        <span class="nearby-dot" style="--marker-color:${item.layerColor || getLayer(item.layer).color}"></span>
        <span class="nearby-copy"><strong>${esc(item.name)}</strong><em>${esc(item.layerName)} · ${esc(item.district)}</em></span>
        <span class="nearby-distance">${km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}</span>
      </button>`).join('')
    : '<p class="panel-source">这一带收录的点位还很少。我们宁可留白，也不硬凑“附近推荐”。</p>';

  const reviewHtml = point.reviews?.length
    ? point.reviews.map((review) => `<div class="panel-review">
        <div class="panel-review-head"><strong>${esc(review.name)}</strong><span>${esc(review.date)} · 演示评论</span></div>
        <p>${esc(review.text)}</p>
      </div>`).join('')
    : '<div class="rating-empty">暂无演示评价。正式版将只在有真实用户授权后展示评论。</div>';

  const routesHtml = related.length
    ? related.map((route) => `<button class="drawer-item" type="button" data-action="go-route" data-route-id="${route.id}">
        <img src="${route.cover}" alt="" loading="lazy" />
        <span class="drawer-copy"><h3>${esc(route.title)}</h3><p>${esc(route.duration)} · ${esc(route.typeLabel)}</p></span>
        <span class="drawer-arrow">↗</span>
      </button>`).join('')
    : '<div class="drawer-empty"><div class="empty-mark">—</div><h3>暂无串联路线</h3><p>我们不会为了“附近推荐”硬凑一条路线。等有了靠谱走法再放上来。</p></div>';

  const hero = point.image
    ? `<div class="point-panel-hero"><img src="${point.image}" alt="${esc(point.imageAlt || point.name)}" />${statusBadge(point.status)}<div class="point-panel-cat"><span class="layer-dot" style="--layer-color:${point.layerColor || getLayer(point.layer).color}"></span>${esc(point.layerName)}${point.mapTag ? ` · ${esc(point.mapTag)}` : ''}</div></div>`
    : `<div class="point-panel-hero"><div class="no-photo panel-no-photo" style="--layer-color:${point.layerColor || getLayer(point.layer).color}"><span>${esc(point.name)}</span><small>暂无可靠实拍 · 待补图</small></div>${statusBadge(point.status)}<div class="point-panel-cat"><span class="layer-dot" style="--layer-color:${point.layerColor || getLayer(point.layer).color}"></span>${esc(point.layerName)}${point.mapTag ? ` · ${esc(point.mapTag)}` : ''}</div></div>`;

  const html = `<div class="overlay-panel" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(point.name)}点位详情">
    <button class="overlay-close" type="button" data-action="close-overlay" aria-label="关闭">×</button>
    <div class="point-panel-scroll">
      ${hero}
      <div class="point-panel-body">
        <div class="point-panel-id"><span>POINT / ${String(points.findIndex((p) => p.id === id) + 1).padStart(2, '0')} · ${esc(point.district)}</span><span>三维矢量底图 · 位置近似</span></div>
        <h2>${esc(point.name)}</h2>
        <p class="panel-tagline">${esc(point.tagline)}</p>
        <div class="point-dimensions">
          <div><span>信息来源</span><strong>${esc(sourceTypes[point.sourceType]?.label || '未核实')}</strong><em>${esc(sourceTypes[point.sourceType]?.note || '')}</em></div>
          <div><span>开放状态</span><strong class="open-${esc(point.openStatus || 'unknown')}">${esc(openStatuses[point.openStatus]?.label || '未知')}</strong><em>${esc(openStatuses[point.openStatus]?.note || '')}</em></div>
          <div><span>位置精度</span><strong>${esc(positionPrecisions[point.positionPrecision]?.label || '近似位置')}</strong><em>${esc(positionPrecisions[point.positionPrecision]?.note || '')}</em></div>
        </div>
        ${!point.visit && point.geo ? `<div class="panel-location-row"><span>${esc(point.address || point.district)}</span><a class="visit-nav" href="https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=113.835958%2C27.650311%3B${point.geo[1]}%2C${point.geo[0]}" target="_blank" rel="noopener noreferrer">从萍乡站导航过去（OSM 路网）↗</a></div>` : ''}
        ${theme ? `<a class="point-theme-link" href="#/theme/${theme.id}">属于「${esc(theme.name)} · ${esc(theme.subtitle)}」主题 <span>↗</span></a>` : ''}
        ${point.visit ? `<div class="visit-card">
          <div class="visit-head"><span>到访信息 · VISIT</span><em>${esc(point.visit.checked || '')}</em></div>
          <dl>
            <div><dt>开放时间</dt><dd>${esc(point.visit.hours)}</dd></div>
            <div><dt>门票 / 预约</dt><dd>${esc(point.visit.ticket)}</dd></div>
            <div><dt>入口 / 交通</dt><dd>${esc(point.visit.entrance)}</dd></div>
            <div><dt>避坑</dt><dd>${esc(point.visit.avoid)}</dd></div>
          </dl>
          ${point.visit.sourceUrl ? `<a class="visit-source" href="${point.visit.sourceUrl}" target="_blank" rel="noopener noreferrer">${esc(point.visit.source)} ↗</a>` : `<span class="visit-source">${esc(point.visit.source)}</span>`}
          <p class="visit-photo">图片：${esc(point.imageNote)}</p>
          ${point.geo ? `<a class="visit-nav" href="https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=113.835958%2C27.650311%3B${point.geo[1]}%2C${point.geo[0]}" target="_blank" rel="noopener noreferrer">从萍乡站导航过去（OSM 路网）↗</a>` : ''}
        </div>` : ''}
        <div class="panel-section">
          <h3>为什么去，怎么去</h3>
          <p>${esc(point.reason)}</p>
        </div>
        <div class="panel-section">
          <h3>实用信息</h3>
          <dl class="panel-facts">${facts}</dl>
          <div class="travel-estimates">
            <div><span>从萍乡站出发</span><strong>${fromStation ? `约 ${fromStation.km} km` : '—'}</strong><em>${fromStation ? `驾车约 ${fromStation.minutes} 分钟` : '坐标待核验'}</em></div>
            <div><span>从萍乡北站出发</span><strong>${fromNorth ? `约 ${fromNorth.km} km` : '—'}</strong><em>${fromNorth ? `驾车约 ${fromNorth.minutes} 分钟` : '坐标待核验'}</em></div>
            <small>${point.access ? `${point.access.note ? `${esc(point.access.note)}；` : ''}OSM 路网距离与时间估算。` : '按直线距离 × 1.35 估算。'}不是实时路况。</small>
          </div>
        </div>
        <div class="panel-section">
          <div class="panel-note"><strong>实地体验与避坑</strong><p>${esc(point.fieldNote)}</p></div>
        </div>
        <div class="panel-section">
          <h3>旅行者笔记</h3>
          ${point.notes?.length ? `<div class="traveler-notes">${point.notes.map((note) => `<article class="traveler-note">
            <div class="traveler-note-head"><span>${esc(note.source || '公开笔记')}</span><span>${esc(note.date || '')}</span></div>
            <h4>${esc(note.title || '')}</h4>
            <p>${esc(note.text || '')}</p>
            <div class="traveler-note-foot"><span>${esc(note.author || '')}${note.rating ? ` · ${note.rating} 分` : ''}</span>${note.url ? `<a href="${note.url}" target="_blank" rel="noopener noreferrer">查看原文 ↗</a>` : ''}</div>
          </article>`).join('')}</div>` : `<p class="panel-source">还没有找到可引用的真实笔记。正式上线后，这里只展示获得授权或来源明确的游客内容。</p>`}
        </div>
        <div class="panel-section">
          <h3>信息来源与核验</h3>
          <p class="panel-source">${esc(point.source)}<br />最近核验：${esc(point.checked)}<br />${point.sourceUrl ? `<a href="${point.sourceUrl}" target="_blank" rel="noopener noreferrer">打开来源 ↗</a>` : '暂无可公开来源链接。'}<br />位置说明：${esc(point.geoNote || '坐标待正式核验。')}<br />图片来源：${esc(point.imageNote)}</p>
        </div>
        <div class="panel-section">
          <h3>附近发现</h3>
          <p class="panel-source" style="margin-bottom:8px">按两点距离排序，最多 5 个；开放状态各自独立，别把“近”当成“能进”。</p>
          <div class="nearby-list">${nearbyHtml}</div>
        </div>
        <div class="panel-section">
          <h3>附近路线</h3>
          <p class="panel-source">以下路线包含此点位。路线为编辑演示规划，出发前请再次核实开放状态。</p>
        </div>
      </div>
    </div>
    <div class="point-panel-actions">
      <button class="btn btn-outline ${isFavorite('points', id) ? 'is-saved' : ''}" type="button" data-action="toggle-favorite" data-kind="points" data-id="${id}"><span data-fav-label>${isFavorite('points', id) ? '已收藏' : '收藏点位'}</span></button>
      <button class="btn btn-outline ${state.customRoute.includes(id) ? 'is-saved' : ''}" type="button" data-action="toggle-custom-point" data-point-id="${id}"><span data-custom-label>${state.customRoute.includes(id) ? '已加入自选' : '加入自选路线'}</span></button>
      <button class="btn" type="button" data-action="open-nearby-routes" data-point-id="${id}">附近 ${related.length} 条路线 <span class="btn-arrow">↗</span></button>
    </div>
  </div>`;

  openOverlay(html, { id: 'point-overlay' });
  if (fromMap) {
    const overlay = $('#point-overlay');
    overlay?.addEventListener('click', (event) => {
      if (event.target === overlay) state.map3d?.setActive?.(null);
    });
  }
}

function openNearbyRoutes(pointId) {
  const point = pointId ? getEnrichedPoint(pointId) : null;
  const related = pointId ? routesForPoint(pointId) : routeData;
  const list = related.length
    ? related.map((route) => `<button class="drawer-item" type="button" data-action="go-route" data-route-id="${route.id}">
        <img src="${route.cover}" alt="" loading="lazy" />
        <span class="drawer-copy"><h3>${esc(route.title)}</h3><p>${esc(route.duration)} · ${route.stops.length} 站 · ${esc(route.typeLabel)}</p></span>
        <span class="drawer-arrow">↗</span>
      </button>`).join('')
    : '<div class="drawer-empty"><div class="empty-mark">—</div><h3>暂无串联路线</h3><p>不硬凑。等有一条真正顺路的走法，再把它放上来。</p></div>';
  openOverlay(`<div class="drawer" tabindex="-1" role="dialog" aria-modal="true" aria-label="附近路线">
    <div class="drawer-head">
      <div><span class="kicker">NEARBY ROUTES</span><h2>${point ? esc(point.name) : '区域内路线'}<br />附近的走法</h2></div>
      <button class="overlay-close drawer-close" type="button" data-action="close-overlay" aria-label="关闭">×</button>
    </div>
    <p style="margin-top:14px;color:var(--ink-3);font-size:11px;line-height:1.8">路线只串联同一片区、且有明确主题的点位。未核验点位不会被包装成“顺路惊喜”。</p>
    <div class="drawer-list">${list}</div>
  </div>`, { id: 'routes-overlay' });
}

function renderFavoritesOverlay() {
  if ($('#favorites-overlay')) openFavoritesOverlay();
}

function openFavoritesOverlay() {
  const pointItems = state.favorites.points.map(getPoint).filter(Boolean);
  const routeItems = state.favorites.routes.map(getRoute).filter(Boolean);
  const html = `<div class="drawer" tabindex="-1" role="dialog" aria-modal="true" aria-label="我的收藏">
    <div class="drawer-head">
      <div><span class="kicker">SAVED / 我的收藏</span><h2>我的收藏</h2></div>
      <button class="overlay-close drawer-close" type="button" data-action="close-overlay" aria-label="关闭">×</button>
    </div>
    <div class="drawer-list">
      ${pointItems.length + routeItems.length === 0 ? `<div class="drawer-empty"><div class="empty-mark">0</div><h3>还没有收藏</h3><p>收藏只保存在本机浏览器中，用于演示。它不会上传，也不会变成用户画像。</p><a class="btn btn-outline" href="#/explore" data-action="nav" style="margin-top:20px">去探索地图</a></div>` : ''}
      ${pointItems.map((point) => `<div class="drawer-item" style="grid-template-columns:64px 1fr auto">
        <img src="${point.image || 'assets/img/hero-wugongshan.jpg'}" alt="" loading="lazy" />
        <span class="drawer-copy"><h3>${esc(point.name)}</h3><p>${esc(point.layerName)} · ${esc(point.district)}</p>
          <button class="drawer-remove" type="button" data-action="remove-favorite" data-kind="points" data-id="${point.id}">移除收藏</button>
        </span>
        <button class="drawer-arrow" type="button" data-action="open-point" data-point-id="${point.id}" aria-label="查看 ${esc(point.name)}">↗</button>
      </div>`).join('')}
      ${routeItems.map((route) => `<div class="drawer-item" style="grid-template-columns:64px 1fr auto">
        <img src="${route.cover}" alt="" loading="lazy" />
        <span class="drawer-copy"><h3>${esc(route.title)}</h3><p>${esc(route.duration)} · ${route.stops.length} 站</p>
          <button class="drawer-remove" type="button" data-action="remove-favorite" data-kind="routes" data-id="${route.id}">移除收藏</button>
        </span>
        <button class="drawer-arrow" type="button" data-action="go-route" data-route-id="${route.id}" aria-label="打开 ${esc(route.title)}">↗</button>
      </div>`).join('')}
    </div>
    <p style="color:var(--ink-3);font-size:9px;line-height:1.8;border-top:1px solid var(--line);padding-top:16px">收藏、打包清单等轻量状态当前保存在 localStorage。接入账号系统后，应迁移到用户数据库并补上同步与隐私说明。</p>
  </div>`;
  openOverlay(html, { id: 'favorites-overlay' });
}


/* ---------------- global search ---------------- */

function openSearchOverlay() {
  openOverlay(`<div class="drawer search-drawer" tabindex="-1" role="dialog" aria-modal="true" aria-label="全站搜索">
    <div class="drawer-head">
      <div><span class="kicker">SEARCH / 全站搜索</span><h2>搜索</h2></div>
      <button class="overlay-close drawer-close" type="button" data-action="close-overlay" aria-label="关闭">×</button>
    </div>
    <label class="search-field">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
      <input id="site-search-input" type="search" placeholder="金顶、安源、血鸭、夜宵、雨天……" autocomplete="off" aria-label="搜索点位、路线和文章" />
    </label>
    <div id="site-search-results" class="search-results" aria-live="polite"></div>
  </div>`, { id: 'search-overlay' });
  const input = $('#site-search-input');
  input?.addEventListener('input', debounce(() => renderSiteSearch(input.value), 100));
  input?.focus({ preventScroll: true });
  renderSiteSearch('');
  setTimeout(() => input?.focus({ preventScroll: true }), 120);
}

function renderSiteSearch(rawQuery) {
  const root = $('#site-search-results');
  if (!root) return;
  const q = (rawQuery || '').trim().toLowerCase();
  if (!q) {
    root.innerHTML = `<div class="search-hint">
      <p>不知道搜什么？可以试试：</p>
      <div class="search-suggestions">
        ${['金顶', '安源', '血鸭', '夜宵', '雨天', '火车站'].map((term) => `<button type="button" data-action="fill-search" data-term="${term}">${term}</button>`).join('')}
      </div>
      <p class="search-small">搜索范围：${points.length} 个点位 · ${routeData.length} 条路线 · ${stories.length} 篇文章</p>
    </div>`;
    return;
  }
  const matchedPoints = enrichedPoints.filter((point) => [point.name, point.tagline, point.district, point.reason, getLayer(point.layer).full].join(' ').toLowerCase().includes(q)).slice(0, 6);
  const matchedRoutes = routeData.filter((route) => [route.title, route.subtitle, route.intro, route.theme, route.start, route.end].join(' ').toLowerCase().includes(q)).slice(0, 4);
  const matchedStories = stories.filter((story) => [story.title, story.subtitle, story.lead, story.categoryLabel].join(' ').toLowerCase().includes(q)).slice(0, 4);
  if (!matchedPoints.length && !matchedRoutes.length && !matchedStories.length) {
    root.innerHTML = `<div class="search-empty"><strong>没有找到“${esc(rawQuery)}”</strong><p>换一个词试试。我们不会为了搜索结果硬凑一个不相关的地点。</p></div>`;
    return;
  }
  const group = (label, count, html) => (count ? `<div class="search-group"><div class="search-group-head"><span>${label}</span><span>${count}</span></div>${html}</div>` : '');
  root.innerHTML = [
    group('点位 / PLACES', matchedPoints.length, matchedPoints.map((point) => `<button class="search-result" type="button" data-action="open-point" data-point-id="${point.id}">
      <span class="search-result-icon" style="--marker-color:${point.layerColor || getLayer(point.layer).color}"></span>
      <span class="search-result-copy"><strong>${esc(point.name)}</strong><em>${esc(point.district)} · ${esc(point.layerName)}</em></span>
      <span class="search-result-arrow">↗</span>
    </button>`).join('')),
    group('路线 / ROUTES', matchedRoutes.length, matchedRoutes.map((route) => `<a class="search-result" href="#/route/${route.id}">
      <span class="search-result-icon" style="--marker-color:#8a5c37"></span>
      <span class="search-result-copy"><strong>${esc(route.title)}</strong><em>${esc(route.duration)} · ${esc(route.typeLabel)}</em></span>
      <span class="search-result-arrow">↗</span>
    </a>`).join('')),
    group('故事 / STORIES', matchedStories.length, matchedStories.map((story) => `<a class="search-result" href="#/story/${story.id}">
      <span class="search-result-icon" style="--marker-color:#4b6372"></span>
      <span class="search-result-copy"><strong>${esc(story.title)}</strong><em>${esc(story.categoryLabel)} · ${esc(story.read)}</em></span>
      <span class="search-result-arrow">↗</span>
    </a>`).join('')),
  ].join('');
}

/* ---------------- home ---------------- */

const heroSlides = [
  { src: 'assets/img/shangli-fireworks.jpg', alt: '上栗夜空中的烟花', title: '上栗 · 花炮', credit: '人民网公开报道图', themeId: 'sound' },
  { src: 'assets/img/hero-food.jpg', alt: '铁锅中的辣椒炒肉', title: '萍乡 · 辣味', credit: 'N509FZ / CC BY-SA 4.0', themeId: 'taste' },
  { src: 'assets/img/hero-wugongshan.jpg', alt: '武功山高山草甸与云海', title: '武功山 · 高山草甸', credit: 'Wugongshan / eldridge / CC0', themeId: 'nature' },
  { src: 'assets/img/hero-anyuan.jpg', alt: '安源矿区工业建筑', title: '安源 · 工业记忆', credit: 'Zhangzhugang / CC BY-SA 4.0', themeId: 'memory' },
];

function renderHome() {
  const homeImages = {
    sound: 'assets/img/home-theme-sound.webp',
    taste: 'assets/img/home-theme-taste.webp',
    nature: 'assets/img/home-theme-nature.webp',
    memory: 'assets/img/home-theme-memory.webp',
  };
  const homeImageMeta = {
    sound: [1200, 801],
    taste: [1200, 750],
    nature: [1200, 800],
    memory: [1200, 644],
  };

  app.innerHTML = `
  <section class="home-theme-portal" aria-labelledby="home-theme-title">
    <div class="wrap">
      <div class="home-theme-head reveal">
        <span class="kicker">FOUR WAYS / 四种走法</span>
        <h1 id="home-theme-title">从四种方式，<br />认识萍乡。</h1>
        <p>选一个主题进入。每个主题有自己的地点、路线和文章，也有自己看萍乡的角度。</p>
      </div>
      <div class="home-theme-grid">
        ${themes.map((theme, index) => `<a class="home-theme-card home-theme-card-${theme.id} reveal" href="#/theme/${theme.id}" style="--theme:${theme.accent};--theme-soft:${theme.accent}22">
          <div class="home-theme-card-media">
            <img src="${homeImages[theme.id]}" width="${homeImageMeta[theme.id][0]}" height="${homeImageMeta[theme.id][1]}" alt="${esc(theme.imageAlt)}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} />
            <span class="home-theme-card-index">${theme.index}</span>
          </div>
          <div class="home-theme-card-copy">
            <span class="home-theme-card-en">${esc(theme.en)}</span>
            <h2>${esc(theme.name)}</h2>
            <em>${esc(theme.subtitle)}</em>
            <p>${esc(theme.intro)}</p>
            <span class="home-theme-card-link">进入主题 <span>↗</span></span>
          </div>
        </a>`).join('')}
      </div>
    </div>
  </section>

  <section class="home-theme-map-section" id="home-theme-map-section" aria-labelledby="home-theme-map-title">
    <div class="wrap">
      <div class="home-theme-map-head reveal">
        <div>
          <span class="kicker">THEME MAP / 一张地图</span>
          <h2 id="home-theme-map-title">四种看法，同一张地图。</h2>
        </div>
        <p>向下滚动，地图会跟着主题切换。只看当前主题的点位，其他点位退到后面；点击地图进入完整的综合探索地图。</p>
      </div>
      <div class="home-theme-map-stage">
        <div class="home-theme-map-sticky">
          <div id="home-theme-map" class="home-theme-map-canvas" aria-label="四大主题三维地图预览">
            <div class="home-theme-map-loading"><span>地图准备中</span><em>滚动到这里时再加载</em></div>
          </div>
          <div class="home-theme-map-overlay">
            <span id="home-theme-map-current">${esc(themes[0].name)} · ${esc(themes[0].subtitle)}</span>
            <a href="#/explore">进入综合地图 <span>↗</span></a>
          </div>
        </div>
        <div class="home-theme-map-steps">
          ${themes.map((theme) => `<article class="home-theme-map-step" data-home-theme-step="${theme.id}" style="--theme:${theme.accent}">
            <span class="home-theme-map-step-index">${theme.index} / ${esc(theme.en)}</span>
            <h3>${esc(theme.name)}<em>${esc(theme.subtitle)}</em></h3>
            <p>${esc(theme.intro)}</p>
            <div class="home-theme-map-tags">${pointsForTheme(theme.id).slice(0, 5).map((point) => `<span>${esc(point.name)}</span>`).join('')}</div>
            <a class="home-theme-map-step-link" href="#/theme/${theme.id}">进入${esc(theme.name)} <span>↗</span></a>
          </article>`).join('')}
        </div>
      </div>
    </div>
  </section>

  <section class="home-theme-notes" id="home-theme-notes" aria-labelledby="home-theme-notes-title">
    <div class="wrap">
      <div class="home-theme-notes-head reveal">
        <div><span class="kicker">THEMES / 主题简介</span><h2 id="home-theme-notes-title">四种线索</h2></div>
        <p>不是四份榜单，是四条可以继续往下走的线索。</p>
      </div>
      <div class="home-theme-notes-list">
        ${themes.map((theme) => `<article class="home-theme-note" style="--theme:${theme.accent}">
          <div class="home-theme-note-head">
            <span>${theme.index}</span>
            <h3>${esc(theme.name)}</h3>
            <em>${esc(theme.subtitle)}</em>
          </div>
          <div class="home-theme-note-copy">
            <p>${esc(theme.longIntro || theme.intro)}</p>
            <a href="#/theme/${theme.id}">继续看 ${esc(theme.name)} <span>↗</span></a>
          </div>
        </article>`).join('')}
      </div>
    </div>
  </section>
  `;
  setupHomeThemeMap();
}

function setupHomeThemeMap() {
  const section = $('#home-theme-map-section');
  const container = $('#home-theme-map');
  if (!section || !container) return;
  const stepItems = $$('[data-home-theme-step]');
  const currentLabel = $('#home-theme-map-current');
  let activeTheme = themes[0];
  let mapRequested = false;

  const applyTheme = (theme) => {
    if (!theme) return;
    activeTheme = theme;
    if (currentLabel) currentLabel.textContent = `${theme.name} · ${theme.subtitle}`;
    stepItems.forEach((item) => item.classList.toggle('is-active', item.dataset.homeThemeStep === theme.id));
    state.homeTheme = theme.id;
    state.homeMap?.setTheme(theme);
  };

  const ensureMap = () => {
    if (mapRequested || !document.body.contains(container)) return;
    mapRequested = true;
    loadMap3D().then((createMap3D) => {
      if (!document.body.contains(container)) return;
      state.homeMap?.destroy();
      container.innerHTML = '';
      state.homeMap = createMap3D(container, {
        mode: 'preview',
        quality: 'low',
        points: enrichedPoints,
        theme: activeTheme,
        onPointClick: (id) => { location.hash = `#/explore?point=${id}`; },
        onDistrictClick: () => { location.hash = '#/explore'; },
        onEmptyClick: () => { location.hash = '#/explore'; },
      });
      container.classList.add('is-ready');
      state.homeMap.setTheme(activeTheme);
    }).catch((error) => {
      container.innerHTML = `<div class="map3d-error"><strong>三维地图加载失败</strong><p>${String(error?.message || error).replaceAll('<', '&lt;')}</p></div>`;
    });
  };

  applyTheme(themes[0]);

  if ('IntersectionObserver' in window) {
    const loadObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        ensureMap();
        loadObserver.disconnect();
      }
    }, { threshold: 0.08 });
    loadObserver.observe(section);

    const stepObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) applyTheme(getTheme(entry.target.dataset.homeThemeStep));
      });
    }, { rootMargin: '-35% 0px -50% 0px', threshold: 0 });
    stepItems.forEach((item) => stepObserver.observe(item));
    state.homeStepObserver = stepObserver;
    state.homeLoadObserver = loadObserver;
  } else {
    ensureMap();
  }
}


function renderHomeThemeShowcase(themeId) {
  const theme = getTheme(themeId);
  if (!theme) return '';
  const themePoints = pointsForTheme(theme.id).map((point) => getEnrichedPoint(point.id)).filter(Boolean).slice(0, 3);
  const themeStories = storiesForTheme(theme).slice(0, 2);
  const themeRoutes = routesForTheme(theme).slice(0, 2);
  return `<section class="home-theme-showcase" id="home-theme-showcase" aria-live="polite">
    <div class="wrap">
      <div class="showcase-head">
        <div>
          <span class="kicker">THEME ${theme.index} / ${esc(theme.en)}</span>
          <h2>${esc(theme.name)} · ${esc(theme.subtitle)}</h2>
          <p>${esc(theme.intro)}</p>
        </div>
        <a class="btn btn-outline" href="#/theme/${theme.id}">查看${esc(theme.name)}主题</a>
      </div>
      <div class="showcase-grid">
        <div class="showcase-points ${themePoints.length === 1 ? 'is-single' : ''}">
          ${themePoints.map((point, i) => renderPointCard(point, i + 1)).join('')}
        </div>
        <aside class="showcase-side">
          <div>
            <h3>相关故事</h3>
            ${themeStories.length ? themeStories.map((story) => `<a href="#/story/${story.id}">${esc(story.title)} <span>↗</span></a>`).join('') : '<p>暂无相关故事。</p>'}
          </div>
          <div>
            <h3>相关路线</h3>
            ${themeRoutes.length ? themeRoutes.map((route) => `<a href="#/route/${route.id}">${esc(route.title)} <span>↗</span></a>`).join('') : '<p>暂无相关路线。</p>'}
          </div>
          <a class="showcase-map-link" href="#/explore?layer=${theme.mapLayer}">在综合地图中查看 <span>↗</span></a>
        </aside>
      </div>
    </div>
  </section>`;
}

function renderThemeRow({ theme, no, reverse = false }) {
  const count = pointsForTheme(theme.id).length;
  return `<article class="theme-row ${reverse ? 'is-reverse' : ''}" style="--theme-accent:${theme.accent}">
    <div class="theme-media reveal">
      <img src="${theme.image}" alt="${esc(theme.imageAlt)}" loading="lazy" />
      <span class="theme-media-tag">${esc(theme.name)} / ${esc(theme.subtitle)}</span>
    </div>
    <div class="theme-copy reveal">
      <div class="theme-no">${theme.index} / 04</div>
      <div class="theme-en">${esc(theme.en)}</div>
      <h2>${theme.title}</h2>
      <p>${esc(theme.intro)}</p>
      <div class="theme-count"><strong>${count}</strong> 个相关点位 · 与地图共用同一份数据</div>
      <a class="link-arrow" href="#/theme/${theme.id}">进入${esc(theme.name)} <span class="arrow">↗</span></a>
    </div>
  </article>`;
}

function renderThemePage(params) {
  const theme = getTheme(params.id);
  if (!theme) return renderNotFound();
  const themePoints = pointsForTheme(theme.id).map((point) => getEnrichedPoint(point.id)).filter(Boolean);
  const themeStories = storiesForTheme(theme);
  const themeRoutes = routesForTheme(theme);
  app.innerHTML = `
  <article class="theme-page" style="--theme-accent:${theme.accent}">
    <header class="theme-hero">
      <img src="${theme.image}" alt="${esc(theme.imageAlt)}" fetchpriority="high" />
      <div class="theme-hero-shade"></div>
      <div class="wrap theme-hero-inner">
        <nav class="breadcrumb" aria-label="面包屑"><a href="#/">首页</a><span class="sep">/</span><span>四大主题</span><span class="sep">/</span><span>${esc(theme.name)}</span></nav>
        <div class="theme-hero-index">${theme.index} / 04 · ${esc(theme.en)}</div>
        <h1>${esc(theme.name)}<span>${esc(theme.subtitle)}</span></h1>
        <p>${esc(theme.longIntro)}</p>
        <div class="theme-hero-meta">
          <span><strong>${themePoints.length}</strong> 个相关点位</span>
          <span><strong>${themeStories.length}</strong> 篇相关故事</span>
          <span><strong>${themeRoutes.length}</strong> 条可参考路线</span>
          <a href="#/explore?layer=${theme.mapLayer}">在地图上查看 <span>↗</span></a>
        </div>
      </div>
    </header>

    <div class="wrap theme-body">
      <section class="theme-lead reveal">
        <div>
          <span class="kicker">THEME / ${esc(theme.en)}</span>
          <h2>${theme.title}</h2>
        </div>
        <div>
          <p>${esc(theme.intro)}</p>
          <a class="link-arrow" href="#/explore?layer=${theme.mapLayer}">只看这个图层 <span class="arrow">↗</span></a>
        </div>
      </section>

      ${theme.officialLinks.length ? `<section class="theme-official reveal" aria-label="官方资源">
        <div><span class="kicker">OFFICIAL SOURCES / 官方入口</span><h2>官方资源</h2></div>
        <div class="theme-official-list">${theme.officialLinks.map((link) => `<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(link.label)}</strong><span>${esc(link.note)}</span><em>打开官方页面 ↗</em></a>`).join('')}</div>
      </section>` : ''}

      <section class="theme-section reveal" aria-label="相关点位">
        <div class="section-head">
          <div><span class="kicker">PLACES / 相关地点</span><h2>相关点位</h2></div>
          <p>主题页和地图使用同一份点位数据。点开任意地点，可以查看简介、图片、地址、开放状态、来源和收藏入口。</p>
        </div>
        <div class="point-grid">${themePoints.map((point, i) => renderPointCard(point, i + 1)).join('') || '<p class="panel-source">这个主题的地点还在补充。</p>'}</div>
      </section>

      ${themeStories.length ? `<section class="theme-section section-tight theme-story-section" aria-label="相关故事">
        <div class="section-head">
          <div><span class="kicker">STORIES / 相关故事</span><h2>相关故事</h2></div>
          <a class="link-arrow" href="#/stories">全部故事 <span class="arrow">↗</span></a>
        </div>
        <div class="journal-grid">${themeStories.map((story) => `<a class="journal-item" href="#/story/${story.id}">
          <div class="journal-date"><span class="journal-cat">${esc(story.categoryLabel)}</span><span>${esc(story.date)}</span><span>·</span><span>${esc(story.read)}</span></div>
          <h3>${esc(story.title)}</h3>
          <p>${esc(story.subtitle)}</p>
          <span class="link-arrow">阅读故事 <span class="arrow">↗</span></span>
        </a>`).join('')}</div>
      </section>` : ''}

      ${themeRoutes.length ? `<section class="theme-section section-tight" aria-label="相关路线">
        <div class="section-head">
          <div><span class="kicker">ROUTES / 相关路线</span><h2>相关路线</h2></div>
          <a class="link-arrow" href="#/routes">全部路线 <span class="arrow">↗</span></a>
        </div>
        <div class="theme-route-list">${themeRoutes.map((route) => `<a class="theme-route" href="#/route/${route.id}">
          <img src="${route.cover}" alt="${esc(route.coverAlt)}" loading="lazy" />
          <span><strong>${esc(route.title)}</strong><em>${esc(route.duration)} · ${route.stops.length} 站</em><small>${esc(route.subtitle)}</small></span>
          <b>↗</b>
        </a>`).join('')}</div>
      </section>` : ''}

      <section class="theme-map-cta reveal">
        <div><span class="kicker">ONE MAP / 综合地图</span><h2>在综合地图中查看「${esc(theme.name)}」</h2><p>地图按历史文化、自然户外、市民生活、餐饮消费四个图层组织。你可以从主题进入地点，也可以直接在地图上点开同一地点。</p></div>
        <a class="btn btn-paper" href="#/explore?layer=${theme.mapLayer}">打开综合地图 <span class="btn-arrow">↗</span></a>
      </section>
    </div>
  </article>`;
}

function renderPointCard(point, index) {
  const layer = getLayer(point.layer);
  return `<a class="point-card ${point.status === 'pending' ? 'is-pending' : ''} reveal" href="#/explore?point=${point.id}">
    <div class="point-card-media">
      ${pointImage(point, '', 'lazy')}
      <span class="point-card-no">${String(index).padStart(2, '0')}</span>
      ${statusBadge(point.status)}
    </div>
    <div class="point-card-body">
      <div class="point-card-meta">
        <span class="layer-tag"><span class="layer-dot" style="--layer-color:${point.layerColor || layer.color}"></span>${esc(point.layerName || layer.name)}</span>
        <span>${esc(point.district)}</span>
      </div>
      <h3>${esc(point.name)}</h3>
      <p>${esc(point.tagline)}</p>
      <div class="point-card-foot">
        ${ratingMini(point)}
        <span>${esc(point.duration.split('；')[0])}</span>
      </div>
    </div>
  </a>`;
}

/* ---------------- explore ---------------- */

function routeLineData() {
  const palette = ['#c3422c', '#97603c', '#356a50', '#4b6372'];
  return routeData.map((route, index) => ({
    title: route.title,
    color: palette[index % palette.length],
    coords: route.stops
      .map((stop) => getEnrichedPoint(stop.pointId))
      .filter(Boolean)
      .map((point) => [point.geo[1], point.geo[0]]),
  }));
}

function filteredPoints() {
  const q = state.query.trim().toLowerCase();
  return enrichedPoints.filter((point) => {
    if (state.layer !== 'all' && point.mapLayer !== state.layer) return false;
    if (state.status !== 'all' && point.status !== state.status) return false;
    if (state.sourceFilter !== 'all' && point.sourceType !== state.sourceFilter) return false;
    if (state.openFilter !== 'all' && point.openStatus !== state.openFilter) return false;
    if (state.visitOnly && !point.visit) return false;
    if (state.category !== 'all' && getPointCategory(point) !== state.category) return false;
    if (!q) return true;
    const haystack = [point.name, point.en, point.district, point.tagline, point.reason, point.layerName, point.subLayerName].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}

function toggleCustomPoint(id) {
  const index = state.customRoute.indexOf(id);
  if (index >= 0) {
    state.customRoute.splice(index, 1);
    showToast('已从自选路线移出');
  } else {
    state.customRoute.push(id);
    showToast(`已加入自选路线（${state.customRoute.length} 个点位）`);
  }
  $$('[data-action="toggle-custom-point"]').forEach((button) => {
    const selected = state.customRoute.includes(button.dataset.pointId);
    button.classList.toggle('is-saved', selected);
    const label = button.querySelector('[data-custom-label]');
    if (label) label.textContent = selected ? '已加入自选' : '加入自选路线';
  });
  updateCustomRouteBar();
}

function updateCustomRouteBar() {
  const bar = $('#custom-route-bar');
  if (!bar) return;
  const count = state.customRoute.length;
  bar.hidden = count === 0;
  bar.innerHTML = count ? `<div class="custom-route-copy"><span>自选路线</span><strong>${count} 个点位</strong></div>
    <button class="btn btn-paper btn-sm" type="button" data-action="generate-custom-route">生成顺序 <span class="btn-arrow">↗</span></button>
    <button class="custom-route-clear" type="button" data-action="clear-custom-route">清空</button>` : '';
}

function generateCustomRoute() {
  const selected = state.customRoute.map(getEnrichedPoint).filter(Boolean);
  if (selected.length < 2) {
    showToast('至少选择两个点位，才能生成顺序');
    return;
  }
  const remaining = [...selected];
  const ordered = [remaining.shift()];
  while (remaining.length) {
    const last = ordered[ordered.length - 1];
    let bestIndex = 0;
    let bestKm = Infinity;
    remaining.forEach((item, index) => {
      const km = haversineKm(last.geo, item.geo) ?? Infinity;
      if (km < bestKm) {
        bestKm = km;
        bestIndex = index;
      }
    });
    ordered.push(remaining.splice(bestIndex, 1)[0]);
  }
  let totalKm = 0;
  let travelMinutes = 0;
  const legs = ordered.map((point, index) => {
    if (index === 0) return { point, km: 0, minutes: 0 };
    const direct = haversineKm(ordered[index - 1].geo, point.geo) || 0;
    const km = direct * 1.35;
    const minutes = Math.max(5, Math.round(5 + (km / 32) * 60));
    totalKm += km;
    travelMinutes += minutes;
    return { point, km, minutes };
  });
  const dwellMinutes = 45 * ordered.length;
  const totalMinutes = travelMinutes + dwellMinutes;
  const totalLabel = totalMinutes >= 60 ? `${Math.floor(totalMinutes / 60)} 小时 ${totalMinutes % 60} 分钟` : `${totalMinutes} 分钟`;
  const html = `<div class="drawer custom-route-drawer" tabindex="-1" role="dialog" aria-modal="true" aria-label="自选路线顺序">
    <div class="drawer-head">
      <div><span class="kicker">CUSTOM ROUTE / 自选路线</span><h2>自选路线</h2></div>
      <button class="overlay-close drawer-close" type="button" data-action="close-overlay" aria-label="关闭">×</button>
    </div>
    <div class="custom-route-summary">
      <div><span>点位</span><strong>${ordered.length}</strong></div>
      <div><span>路线里程</span><strong>${totalKm.toFixed(1)} km</strong></div>
      <div><span>预计总耗时</span><strong>${totalLabel}</strong></div>
    </div>
    <p class="panel-source" style="margin-top:14px">顺序按点位直线距离就近排列，包含每站约 45 分钟停留。直线估算，未接入实时路况和开放状态。</p>
    <div class="custom-route-list">
      ${legs.map((leg, index) => `<div class="custom-route-stop">
        <span class="custom-route-index">${String(index + 1).padStart(2, '0')}</span>
        <span class="custom-route-stop-copy"><strong>${esc(leg.point.name)}</strong><em>${esc(leg.point.district)} · ${esc(openStatuses[leg.point.openStatus]?.label || '开放未知')}</em></span>
        <span class="custom-route-leg">${index === 0 ? '起点' : `+${leg.km.toFixed(1)} km · ${leg.minutes} 分钟`}</span>
      </div>`).join('')}
    </div>
    <div class="custom-route-actions">
      <button class="btn btn-outline" type="button" data-action="close-overlay">关闭</button>
      <button class="btn" type="button" data-action="clear-custom-route">清空自选</button>
    </div>
  </div>`;
  openOverlay(html, { id: 'custom-route-overlay' });
}

function renderExplore(params) {
  const requestedLayer = params.get('layer');
  if (requestedLayer && mapLayers.some((layer) => layer.id === requestedLayer)) state.layer = requestedLayer;
  else state.layer = 'all';
  if (params.get('point')) state.activePointId = params.get('point');
  else state.activePointId = null;
  state.query = '';
  state.status = 'all';
  state.sourceFilter = 'all';
  state.openFilter = 'all';
  state.visitOnly = false;
  state.category = 'all';
  state.lockedPointId = null;
  state.hoverPointId = null;

  const visible = filteredPoints();
  app.innerHTML = `
  <section class="explore-page">
    <div class="explore-shell">
      <aside class="map-sidebar" aria-label="点位筛选与列表">
        <div class="sidebar-head">
          <div class="map-title-row">
            <span class="kicker">MAP / 01 · 探索</span>
            <span class="demo-flag">三维矢量底图</span>
          </div>
          <h1>萍乡点位地图</h1>
          <p class="map-lede">这张地图把萍乡分成历史文化、自然户外、市民生活和餐饮消费四个图层。主题里的地点和地图上的地点共用同一份点位数据；还没核实的地方，不会被当成已确认推荐。</p>
        </div>
        <div class="map-toolbar">
          <label class="search-box" id="search-box">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
            <input id="map-search" type="search" placeholder="搜索点位、片区或关键词" autocomplete="off" aria-label="搜索点位" />
            <button class="search-clear" type="button" data-action="clear-search" aria-label="清除搜索">×</button>
          </label>
          <div class="filter-row" role="group" aria-label="按图层筛选">
            <button class="filter-chip ${state.layer === 'all' ? 'is-active' : ''}" type="button" data-action="filter-layer" data-layer="all">全部 <span class="chip-count">${points.length}</span></button>
            ${mapLayers.map((layer) => `<button class="filter-chip ${state.layer === layer.id ? 'is-active' : ''}" type="button" data-action="filter-layer" data-layer="${layer.id}"><span class="layer-dot" style="--layer-color:${layer.color}"></span>${esc(layer.name)} <span class="chip-count">${countByMapLayer(layer.id)}</span></button>`).join('')}
            <button class="filter-chip visit-filter ${state.visitOnly ? 'is-active' : ''}" type="button" data-action="filter-visit" aria-pressed="${state.visitOnly}">可到访信息 <span class="chip-count">${points.filter((point) => point.visit).length}</span></button>
          </div>
          <div class="toolbar-meta">
            <label class="toolbar-select"><span>来源</span>
              <select id="source-filter" aria-label="按信息来源筛选">
                <option value="all" ${state.sourceFilter === 'all' ? 'selected' : ''}>全部来源</option>
                ${Object.entries(sourceTypes).map(([id, item]) => `<option value="${id}" ${state.sourceFilter === id ? 'selected' : ''}>${esc(item.label)}</option>`).join('')}
              </select>
            </label>
            <label class="toolbar-select"><span>开放</span>
              <select id="open-filter" aria-label="按开放状态筛选">
                <option value="all" ${state.openFilter === 'all' ? 'selected' : ''}>全部开放状态</option>
                ${Object.entries(openStatuses).map(([id, item]) => `<option value="${id}" ${state.openFilter === id ? 'selected' : ''}>${esc(item.label)}</option>`).join('')}
              </select>
            </label>
            <span class="status-quick"><span class="dot"></span>三维矢量底图</span>
          </div>
        </div>
        <div class="map-hover-panel" id="map-hover-panel" aria-live="polite">
          <div class="map-hover-default"><strong>地图点位</strong><p>把鼠标移到标记上查看资料，点击标记可锁定；手机上点击标记打开底部详情。</p></div>
        </div>
        <div class="point-list-wrap">
          <div class="point-list-head"><span id="point-count" aria-live="polite">${visible.length} 个点位</span><span>按编辑顺序排列 · 演示内容</span></div>
          <div class="point-list" id="point-list">${renderPointList(visible)}</div>
        </div>
      </aside>
      <div class="map-panel map-panel-3d">
        <div id="three-map" class="three-map-canvas" aria-label="萍乡三维行政区地图"></div>
        <div class="map-overlay-top">
          <div class="map-caption"><strong>萍乡三维行政区地图</strong>五个区县拼接成完整市域；点位按经纬度映射，区域示意点位不伪装成精确入口。<span class="map-scale-note">3D VECTOR · DXF / WGS84</span></div>
          <div class="basemap-switch" role="group" aria-label="底图样式">
            <button type="button" data-action="set-basemap" data-basemap="satellite" class="${state.basemap === 'satellite' ? 'is-active' : ''}">卫星影像</button>
            <button type="button" data-action="set-basemap" data-basemap="hybrid" class="${state.basemap === 'hybrid' ? 'is-active' : ''}">卫星＋路名</button>
            <button type="button" data-action="set-basemap" data-basemap="clean" class="${state.basemap === 'clean' ? 'is-active' : ''}">简洁行政区</button>
          </div>
          <div class="basemap-status" id="basemap-status">Sentinel-2 影像 · 加载中…</div>
        </div>
        <div class="map3d-controls" aria-label="三维地图控制">
          <button class="map-control" type="button" data-action="map3d-zoom-in" aria-label="放大地图">+</button>
          <button class="map-control" type="button" data-action="map3d-zoom-out" aria-label="缩小地图">−</button>
          <button class="map-control reset" type="button" data-action="map3d-reset" aria-label="返回全市">全市</button>
        </div>
        <div class="map3d-legend" aria-label="点位分类筛选">
          <span class="map3d-legend-title">点位分类</span>
          <button class="map3d-legend-item ${state.category === 'all' ? 'is-active' : ''}" type="button" data-action="filter-category" data-category="all">全部</button>
          ${mapPointCategories.map((category) => `<button class="map3d-legend-item ${state.category === category.id ? 'is-active' : ''}" type="button" data-action="filter-category" data-category="${category.id}"><i style="--cat-color:${category.color}"></i>${esc(category.label)}</button>`).join('')}
        </div>
        <button class="map-route-cta" type="button" data-action="open-nearby-routes"><strong>${routeData.length}</strong> 条路线可查看 <span>↗</span></button>
        <div class="map-help">拖动旋转 · 滚轮缩放 · 点击区县或点位</div>
      </div>
    </div>
    <div id="custom-route-bar" class="custom-route-bar" hidden></div>
  </section>`;

  const mapContainer = $('#three-map');
  loadMap3D().then((createMap3D) => {
    if (!$('#three-map') || !document.body.contains(mapContainer)) return;
    state.map3d?.destroy();
    state.map3d = createMap3D(mapContainer, {
      mode: 'explore',
      points: visible,
      category: state.category,
      basemap: state.basemap,
      onPointClick: (id) => handleMapPointClick(id),
      onPointHover: (id) => {
        state.hoverPointId = id;
        if (!state.lockedPointId) renderMapHoverPanel(id);
      },
      onDistrictClick: () => {},
      onBasemapChange: (style, ready) => {
        state.basemap = style;
        $$('[data-action="set-basemap"]').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.basemap === style));
        const status = $('#basemap-status');
        if (status) status.textContent = !ready && style !== 'clean'
          ? 'Sentinel-2 影像 · 加载中…'
          : style === 'clean'
            ? '简洁行政区 · 本地 DXF 边界'
            : style === 'hybrid'
              ? 'Sentinel-2 影像 + © OpenStreetMap 道路地名 · 非实时'
              : 'Sentinel-2 cloudless 2024 · CC BY-NC-SA 4.0 · 非实时';
      },
      onBasemapError: (message) => {
        state.basemap = 'clean';
        const status = $('#basemap-status');
        if (status) status.textContent = message;
      },
    });
    renderMapHoverPanel(state.lockedPointId, !!state.lockedPointId);
    if (state.activePointId && getPoint(state.activePointId)) {
      const point = getEnrichedPoint(state.activePointId);
      state.lockedPointId = point.id;
      renderMapHoverPanel(point.id, true);
      state.map3d.setActive?.(point.id);
      setTimeout(() => {
        state.map3d?.focusPoint(point);
        openPointPanel(point.id, { fromMap: true });
      }, 300);
    }
  }).catch((error) => {
    mapContainer.innerHTML = `<div class="map3d-error"><strong>三维地图加载失败</strong><p>${String(error?.message || error).replaceAll('<', '&lt;')}</p></div>`;
  });

  const search = $('#map-search');
  if (search) {
    search.addEventListener('input', debounce((event) => {
      state.query = event.target.value;
      $('#search-box').classList.toggle('has-value', !!state.query);
      updateExploreResults();
    }, 100));
  }
  $('#source-filter')?.addEventListener('change', (event) => {
    state.sourceFilter = event.target.value;
    updateExploreResults();
  });
  $('#open-filter')?.addEventListener('change', (event) => {
    state.openFilter = event.target.value;
    updateExploreResults();
  });
  updateCustomRouteBar();
}

function ticketHint(point) {
  if (!point.visit) return '';
  const ticket = point.visit.ticket || '';
  if (ticket.includes('免费')) return '免费';
  const match = ticket.match(/成人\s*(\d+)\s*元/);
  return match ? `成人 ${match[1]} 元` : '票价见详情';
}

function renderPointList(list) {
  if (!list.length) {
    return `<div class="point-list-empty"><strong>没有匹配的点位</strong>试试换一个关键词，或把图层筛选调回“全部”。我们不会为了凑数塞入无关地点。</div>`;
  }
  return list.map((point, index) => {
    const layer = { color: point.layerColor, name: point.layerName, short: point.layerName?.replace('与', '·') || '' };
    return `<button class="point-list-item ${state.activePointId === point.id ? 'is-active' : ''} ${point.status === 'pending' ? 'is-pending' : ''}" type="button" data-action="open-point" data-point-id="${point.id}" data-map-point="${point.id}">
      <span class="point-list-idx">${String(index + 1).padStart(2, '0')}</span>
      <span class="point-list-copy">
        <h3>${esc(point.name)}</h3>
        <p>${esc(point.tagline)}</p>
        <span class="list-meta"><span class="layer-dot" style="--layer-color:${layer.color}"></span>${esc(layer.short)} · ${esc(point.district)}${point.visit ? ` · ${ticketHint(point)}` : ''}</span>
      </span>
      <span class="point-list-right">
        ${point.status === 'pending' ? '<span style="font-size:7px;color:var(--ink-3)">待核验</span>' : ratingMini(point)}
        ${statusBadge(point.status)}
      </span>
    </button>`;
  }).join('');
}

function updateExploreResults() {
  const list = filteredPoints();
  $('#point-list').innerHTML = renderPointList(list);
  $('#point-count').textContent = `${list.length} 个点位`;
  state.map3d?.setPoints(list);
  state.map3d?.setActive?.(state.activePointId);
  if (state.lockedPointId && !list.some((point) => point.id === state.lockedPointId)) {
    state.lockedPointId = null;
    state.map3d?.clearLockedPoint();
    renderMapHoverPanel(null);
  } else if (state.lockedPointId) {
    renderMapHoverPanel(state.lockedPointId, true);
  }
}

function debounce(fn, wait) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/* ---------------- routes page ---------------- */

function routeTypeClass(type) {
  return type === 'official' ? 'route-type-official' : type === 'user' ? 'route-type-user' : '';
}

function renderRoutesPage() {
  const counts = {
    all: routeData.length,
    official: routeData.filter((r) => r.type === 'official').length,
    editor: routeData.filter((r) => r.type === 'editor').length,
    user: routeData.filter((r) => r.type === 'user').length,
  };
  app.innerHTML = `
  <section class="page-hero" data-ghost="ROUTES">
    <div class="wrap page-hero-inner">
      <div class="reveal">
        <span class="kicker">ROUTES / 02 · 旅行路线</span>
        <h1>旅行路线</h1>
      </div>
      <div class="page-hero-side reveal">
        <p>每条路线都列出游览顺序、预计停留时间和交通方式。部分路线仍是编辑演示方案，开放情况和接驳安排请在出发前核对。</p>
        <div class="hero-meta"><span>${routeData.length} 条可读路线</span><span>官方 0 条</span><span>全部标注来源</span></div>
      </div>
    </div>
  </section>

  <section class="section-tight">
    <div class="wrap">
      <div class="routes-toolbar reveal">
        <div class="filter-tabs" role="group" aria-label="路线类型筛选">
          ${[['all', '全部'], ['official', '官方路线'], ['editor', '独立设计'], ['user', '用户投稿']].map(([id, label]) => `<button class="filter-tab ${state.routeFilter === id ? 'is-active' : ''}" type="button" data-action="filter-route" data-filter="${id}">${label} <span class="tab-count">${counts[id]}</span></button>`).join('')}
        </div>
        <p class="routes-note">目前没有完成来源核对的官方路线，因此这一栏暂时留空。下面的路线由本站编辑整理，不代表景区或政府发布。</p>
      </div>
      <div id="route-grid-wrap">${renderRouteGrid()}</div>
      <div class="route-submit reveal">
        <div><h3>有一条自己的走法？</h3><p>用户投稿尚未开放。正式上线后，投稿内容会先审核来源、开放状态和安全信息，再决定是否发布。</p></div>
        <button class="btn btn-outline" type="button" data-action="show-toast" data-message="投稿功能尚未开放。正式版将先审核来源与安全信息。">投稿即将开放</button>
      </div>
    </div>
  </section>`;
}

function renderRouteGrid() {
  if (state.routeFilter === 'official') {
    return `<div class="routes-empty">
      <h2>官方路线暂未收录</h2>
      <p>我们还没有拿到可以直接引用、且能核验开放状态的官方路线文本。与其把自主设计包装成“官方推荐”，不如把这一栏留空。正式版接入官方来源后，会在这里标注发布机构、发布日期与原文链接。</p>
      <a class="btn btn-outline" href="http://www.wugongshan.cn/user/notice.htm" target="_blank" rel="noopener noreferrer">先看景区官方公告 <span class="btn-arrow">↗</span></a>
    </div>`;
  }
  const list = state.routeFilter === 'all' ? routeData : routeData.filter((r) => r.type === state.routeFilter);
  return `<div class="route-grid">${list.map((route, index) => renderRouteCard(route, index + 1)).join('')}</div>`;
}

function renderRouteCard(route, index) {
  return `<a class="route-card ${routeTypeClass(route.type)} reveal" href="#/route/${route.id}">
    <div class="route-card-cover">
      <img src="${route.cover}" alt="${esc(route.coverAlt)}" loading="lazy" />
      <span class="route-type">${esc(route.typeLabel)}</span>
      <span class="route-card-no">${String(index).padStart(2, '0')}</span>
      <div class="route-cover-meta"><span>${esc(route.theme)}</span><span>${esc(route.duration)}</span></div>
    </div>
    <div class="route-card-body">
      <div class="route-kicker"><span>${route.stops.length} STOPS</span><span>·</span><span>${esc(route.intensity)}强度</span></div>
      <h3>${esc(route.title)}</h3>
      <p class="route-sub">${esc(route.subtitle)}</p>
      <div class="route-card-foot"><span>${esc(route.start)} → ${esc(route.end)}</span><span class="link-arrow">查看路线 <span class="arrow">↗</span></span></div>
    </div>
  </a>`;
}

/* ---------------- route detail ---------------- */

function renderRouteDetail(params) {
  const route = getRoute(params.id);
  if (!route) return renderNotFound();
  state.currentRoute = route;
  state.journeyIndex = -1;
  const stops = route.stops.map((stop) => ({ ...stop, point: getEnrichedPoint(stop.pointId) })).filter((s) => s.point);
  const routePoints = stops.map((s) => s.point);
  const stopCount = stops.length;
  const hasOutdoor = stops.some((stop) => stop.point.layer === 'outdoor');
  const routeNotes = stops.flatMap((stop) => stop.point.notes || []).slice(0, 3);

  app.innerHTML = `
  <article class="route-detail">
    <header class="route-cover">
      <img src="${route.cover}" alt="${esc(route.coverAlt)}" fetchpriority="high" />
      <div class="route-cover-inner">
        <nav class="breadcrumb" aria-label="面包屑"><a href="#/routes">旅行路线</a><span class="sep">/</span><span>${esc(route.theme)}</span><span class="sep">/</span><span>${esc(route.typeLabel)}</span></nav>
        <span class="route-type" style="margin-top:22px">${esc(route.typeLabel)}</span>
        <h1>${esc(route.title)}</h1>
        <p class="route-dek">${esc(route.subtitle)}</p>
        <div class="route-cover-meta">
          <div><span class="meta-label">建议时长</span><span class="meta-value">${esc(route.duration)}</span></div>
          <div><span class="meta-label">强度参考</span><span class="meta-value">${esc(route.intensity)}</span></div>
          <div><span class="meta-label">路线节点</span><span class="meta-value">${stopCount} 站</span></div>
          <div><span class="meta-label">适合</span><span class="meta-value">${esc(route.suitable[0])}</span></div>
        </div>
        <div class="route-actions">
          <button class="btn btn-paper ${isFavorite('routes', route.id) ? 'is-saved' : ''}" type="button" data-action="toggle-favorite" data-kind="routes" data-id="${route.id}"><span data-fav-label>${isFavorite('routes', route.id) ? '已收藏' : '收藏路线'}</span></button>
          <button class="btn btn-ghost" type="button" data-action="export-route">导出行程</button>
          <button class="btn btn-ghost" type="button" data-action="start-journey">开始探索 <span class="btn-arrow">↗</span></button>
        </div>
        ${route.coverNote ? `<p class="route-cover-credit">${esc(route.coverNote)}</p>` : ''}
      </div>
    </header>

    <div class="route-body">
      <div class="wrap">
        <div class="route-intro-grid">
          <p class="lead reveal">${esc(route.intro)}</p>
          <div class="route-why reveal"><h3>路线说明</h3><p>${esc(route.why)}</p></div>
        </div>
        ${route.accessNote ? `<p class="route-access-note reveal"><strong>交通摘要</strong>${esc(route.accessNote)}</p>` : ''}

        <div class="route-weather-strip reveal">
          <div class="route-weather-copy">
            <span class="kicker">BEFORE YOU GO / 行前条件</span>
            <h3>行前信息</h3>
            <p>城区天气来自中国天气网，不代表金顶实况。山上风力和体感温度可能不同；开放范围、索道及接驳安排请以景区当天公告为准。</p>
          </div>
          <div class="route-weather-widgets">
            <div class="portal-weather route-weather-widget" data-weather-widget="compact" aria-live="polite"><span class="weather-loading">正在获取萍乡城区天气…</span></div>
            ${hasOutdoor ? `<div class="portal-weather route-weather-widget is-mountain" data-weather-widget="mountain" aria-live="polite"><span class="weather-loading">正在获取武功山景区预报…</span></div>` : ''}
            ${hasOutdoor ? `<div class="mountain-advice" data-weather-widget="advice" aria-live="polite"><span class="weather-loading">正在判断今日上山条件…</span></div>` : ''}
          </div>
        </div>

        <section class="route-map-section" id="route-map-section">
          <div class="section-label"><h2>路线地图</h2><span class="label-index">MAP / ${String(route.stops.length).padStart(2, '0')} STOPS</span></div>
          <div class="route-map-shell">
            <div id="route-map"></div>
            <div class="map-caption"><strong>${esc(route.title)}</strong>${route.stops.length} 个站点 · 数字为建议顺序<span class="map-scale-note">真实底图 · 路线为编辑示意，非导航轨迹</span></div>
            <div class="map-controls" aria-label="路线地图控制">
              <button class="map-control" type="button" data-action="map-zoom-in" aria-label="放大地图">+</button>
              <button class="map-control" type="button" data-action="map-zoom-out" aria-label="缩小地图">−</button>
              <button class="map-control reset" type="button" data-action="map-reset" aria-label="重置地图">复位</button>
            </div>
            <div class="map-legend"><span class="legend-item"><span class="legend-line"></span>建议顺序</span><span class="legend-item">数字点位可点击</span><span class="legend-item map-attribution">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors</span></div>
          </div>
          <div id="journey-panel" aria-live="polite">${renderJourneyInactive(route)}</div>
        </section>

        <div class="route-lower">
          <section>
            <div class="section-label"><h2>逐站走法</h2><span class="label-index">ITINERARY / 顺序</span></div>
            <div class="timeline">
              ${stops.map((stop, i) => `<div class="stop-card reveal" id="stop-${i}">
                <div class="stop-time">${esc(stop.time)}</div>
                <div class="stop-node">${i + 1}</div>
                <div class="stop-content">
                  <h3>${esc(stop.point.name)}</h3>
                  <div class="stop-meta"><span>停留 ${esc(stop.stay)}</span><span>${route.legs?.[i] ? (route.legs[i].km ? `上站 ${route.legs[i].km} km · ${route.legs[i].min} 分钟 · ${esc(route.legs[i].mode)}` : `${esc(route.legs[i].mode)}${route.legs[i].min ? ` · ${route.legs[i].min} 分钟` : ''}`) : `→ ${esc(stop.transport)}`}</span><span>${esc(stop.point.district)}</span></div>
                  <p>${esc(stop.note)}</p>
                  <button class="stop-link" type="button" data-action="open-point" data-point-id="${stop.point.id}">查看点位详情 ↗</button>
                </div>
              </div>`).join('')}
            </div>
          </section>
          <aside class="route-aside">
            ${route.warning ? `<div class="warning-block reveal"><span class="warn-label">行前必读 · SAFETY</span><p>${esc(route.warning)}</p></div>` : ''}
            ${route.rainPlan ? `<div class="aside-block reveal"><h3>下雨怎么办</h3><p class="route-plan-text">${esc(route.rainPlan)}</p></div>` : ''}
            ${route.retreat ? `<div class="aside-block reveal"><h3>下撤方案</h3><p class="route-plan-text">${esc(route.retreat)}</p></div>` : ''}
            <div class="aside-block reveal">
              <h3>时间与预算</h3>
              <table class="budget-table"><tbody>${route.budgetRows.map((row) => `<tr><td>${esc(row.item)}</td><td>${esc(row.amount)}</td></tr>`).join('')}</tbody></table>
              <p style="margin-top:10px;color:var(--ink-3);font-size:8px;line-height:1.7">门票、索道、接驳和餐饮费用，请以官方公告和现场明码标价为准。</p>
            </div>
            <div class="aside-block reveal">
              <h3>出发前四问</h3>
              <ul class="tip-list">
                <li>目的地今天开放吗？<a href="#/tools" style="border-bottom:1px solid var(--line-strong)">官方查询入口 ↗</a></li>
                <li>天气允许吗？看上方实时天气，并查当地气象预警。</li>
                <li>回程交通与末班接驳确认了吗？</li>
                <li>如果临时变化，退路是什么？</li>
              </ul>
            </div>
            <div class="aside-block reveal">
              <h3>注意事项</h3>
              <ul class="tip-list">${route.tips.map((tip) => `<li>${esc(tip)}</li>`).join('')}</ul>
            </div>
            <div class="aside-block reveal">
              <h3>路线信息</h3>
              <dl class="panel-facts">
                <div class="fact"><dt>起点</dt><dd>${esc(route.start)}</dd></div>
                <div class="fact"><dt>终点</dt><dd>${esc(route.end)}</dd></div>
                <div class="fact"><dt>步行 / 接驳</dt><dd>${esc(route.distance)}</dd></div>
                <div class="fact"><dt>建议时间</dt><dd>${esc(route.bestTime)}</dd></div>
              </dl>
            </div>
          </aside>
        </div>

        ${routeNotes.length ? `<section class="route-reviews">
          <div class="section-label"><h2>走过的人怎么说</h2><span class="label-index">TRIP NOTES · 公开笔记</span></div>
          <div class="route-reviews-grid">
            ${routeNotes.map((note) => `<div class="route-review reveal"><p>“${esc(note.text)}”</p><div class="review-by"><span>${esc(note.source || '公开笔记')} · ${esc(note.author || '')} · ${esc(note.date || '')}</span><a href="${note.url}" target="_blank" rel="noopener noreferrer" class="demo-tag">查看原文 ↗</a></div></div>`).join('')}
          </div>
          <p style="margin-top:14px;color:var(--ink-3);font-size:9px;line-height:1.8">笔记来自公开旅行平台，已标注来源；仅作行程参考，具体开放时间与价格以官方公告为准。</p>
        </section>` : ''}
      </div>
    </div>
  </article>`;

  state.routeMap = createMap($('#route-map'), {
    mode: 'route',
    routePoints,
    onMarkerClick: (id) => {
      const index = stops.findIndex((stop) => stop.point.id === id);
      if (index >= 0) setJourney(index);
      openPointPanel(id);
    },
  });
}

function renderJourneyInactive(route) {
  return `<div class="journey-inactive">
    <div><h3>路线地图</h3><p>点击“开始探索”后，地图会按路线顺序定位各站，方便你预演行程。这不是实时导航，实际路线和交通请以当天情况为准。</p></div>
    <button class="btn btn-paper" type="button" data-action="start-journey">开始探索 <span class="btn-arrow">↗</span></button>
  </div>`;
}

function startJourney() {
  const route = state.currentRoute;
  if (!route) return;
  $('#route-map-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => setJourney(0), 350);
}

function setJourney(index) {
  const route = state.currentRoute;
  if (!route) return;
  const stops = route.stops.map((s) => ({ ...s, point: getEnrichedPoint(s.pointId) })).filter((s) => s.point);
  if (index < 0 || index >= stops.length) return;
  state.journeyIndex = index;
  const stop = stops[index];
  const panel = $('#journey-panel');
  if (!panel) return;
  panel.innerHTML = `<div class="journey">
    <div class="journey-main">
      <div class="journey-topline"><span>JOURNEY MODE</span><strong>${String(index + 1).padStart(2, '0')} / ${String(stops.length).padStart(2, '0')}</strong><span>${esc(stop.time)}</span></div>
      <h3>${esc(stop.point.name)}</h3>
      <p>${esc(stop.note)}</p>
      <div class="journey-progress"><span style="width:${((index + 1) / stops.length) * 100}%"></span></div>
    </div>
    <div class="journey-controls">
      <button type="button" data-action="journey-prev" aria-label="上一站" ${index === 0 ? 'disabled style="opacity:.35"' : ''}>←</button>
      <button type="button" data-action="journey-next" aria-label="下一站" ${index === stops.length - 1 ? 'disabled style="opacity:.35"' : ''}>→</button>
      <button type="button" class="journey-end" data-action="journey-end">结束</button>
    </div>
  </div>`;
  state.routeMap?.highlightRouteStop(stop.point.id);
  state.routeMap?.focusPoint(stop.point, 14, true);
  $$('.stop-card').forEach((card, i) => card.classList.toggle('is-current', i === index));
  const activeStop = $(`#stop-${index}`);
  if (activeStop) {
    activeStop.style.borderColor = 'var(--chili)';
    setTimeout(() => { activeStop.style.borderColor = ''; }, 1200);
  }
}

function endJourney() {
  state.journeyIndex = -1;
  state.routeMap?.highlightRouteStop(null);
  const route = state.currentRoute;
  if (route && $('#journey-panel')) $('#journey-panel').innerHTML = renderJourneyInactive(route);
}

/* ---------------- stories page ---------------- */

function renderAnyuanTopic() {
  const topic = anyuanTopic;
  const route = getRoute(topic.relatedRoute);
  app.innerHTML = `
  <article class="topic-page">
    <header class="topic-hero">
      <img src="${topic.cover}" alt="${esc(topic.coverAlt)}" fetchpriority="high" />
      <div class="topic-hero-inner">
        <nav class="breadcrumb" aria-label="面包屑"><a href="#/stories">萍乡故事</a><span class="sep">/</span><span>安源专题</span></nav>
        <span class="kicker">${esc(topic.kicker)}</span>
        <h1>${esc(topic.title)}</h1>
        <p class="topic-dek">${esc(topic.subtitle)}</p>
        <p class="topic-lead">${esc(topic.lead)}</p>
      </div>
    </header>
    <div class="topic-body">
      <div class="wrap">
        <div class="topic-toolbar">
          <div><span class="kicker">READING ROUTE / 阅读线索</span><p>沿着煤矿、铁路、工人组织和工业遗产这条线索，重新认识安源。</p></div>
          <a class="btn" href="#/route/${route.id}">按这条线走一遍 <span class="btn-arrow">↗</span></a>
        </div>

        <section class="topic-timeline" aria-label="安源百年时间线">
          ${topic.timeline.map((item) => `<div class="topic-year"><strong>${esc(item.year)}</strong><p>${esc(item.text)}</p></div>`).join('')}
        </section>

        <section class="topic-chapters">
          ${topic.chapters.map((chapter) => `<article class="topic-chapter reveal"><span class="topic-chapter-no">${esc(chapter.no)}</span><h2>${esc(chapter.title)}</h2><p>${esc(chapter.text)}</p></article>`).join('')}
        </section>

        <div class="topic-bottom">
          <div class="topic-related">
            <h2>继续读</h2>
            ${topic.relatedStories.map((id) => {
              const story = getStory(id);
              return story ? `<a class="article-related-card" href="#/story/${story.id}"><span class="rel-cat">${esc(story.categoryLabel)}</span><h3>${esc(story.title)}</h3><p>${esc(story.subtitle)}</p></a>` : '';
            }).join('')}
            <a class="article-related-card" href="#/explore?layer=history"><span class="rel-cat">地图</span><h3>在地图上查看安源工业遗产</h3><p>纪念馆、总平巷和俱乐部旧址分别标注位置与开放状态。出发前请查看各点位的最新说明。</p></a>
          </div>
          <aside class="topic-sources">
            <h2>参考资料来源</h2>
            <ul>${topic.sources.map((source) => `<li><a href="${source.url}" target="_blank" rel="noopener noreferrer">${esc(source.label)} ↗</a></li>`).join('')}</ul>
            <p>资料来自上述公开来源；具体开放与展陈信息以官方公告为准。</p>
          </aside>
        </div>
      </div>
    </div>
  </article>`;
}

function renderStoriesPage() {
  const featured = stories.find((story) => story.featured) || stories[0];
  const rest = stories.filter((story) => story.id !== featured.id);
  app.innerHTML = `
  <section class="stories-page">
    <header class="stories-hero">
      <div class="wrap">
        <div class="stories-hero-head">
          <div class="reveal"><span class="kicker">STORIES / 03 · 萍乡故事</span><h1>萍乡故事</h1></div>
          <div class="stories-hero-side reveal"><p>这里整理安源工业与工人运动、地方饮食和山野户外相关内容。文章会附上参考来源；资料不足的地方，会说明还缺什么。</p></div>
        </div>
        <a class="feature-story reveal" href="#/story/${featured.id}">
          <div class="feature-story-media"><img src="${featured.cover}" alt="${esc(featured.coverAlt)}" loading="lazy" /></div>
          <div class="feature-story-copy">
            <span class="kicker">FEATURED / 本期长文</span>
            <h2>${esc(featured.title)}</h2>
            <p>${esc(featured.subtitle)}</p>
            <div class="story-meta"><span>${esc(featured.categoryLabel)}</span><span>${esc(featured.date)}</span><span>${esc(featured.read)}</span></div>
            <span class="btn btn-paper" style="margin-top:25px">阅读全文 <span class="btn-arrow">↗</span></span>
          </div>
        </a>
        <a class="topic-strip reveal" href="#/topic/anyuan">
          <div><span class="kicker">SPECIAL TOPIC / 专题</span><h2>安源：煤矿、铁路和工人运动留下的城市印记</h2><p>从萍乡煤矿和株萍铁路讲起，再看工人组织、1922 年大罢工，以及今天仍能辨认的工业遗存。</p></div>
          <span class="topic-strip-arrow">进入专题 ↗</span>
        </a>
      </div>
    </header>

    <section class="section-tight">
      <div class="wrap">
        <div class="stories-toolbar reveal">
          <div class="filter-tabs" role="group" aria-label="故事分类筛选">
            ${storyCategories.map((cat) => `<button class="filter-tab ${state.storyFilter === cat.id ? 'is-active' : ''}" type="button" data-action="filter-story" data-filter="${cat.id}">${cat.label} <span class="tab-count">${cat.id === 'all' ? stories.length : stories.filter((s) => s.category === cat.id).length}</span></button>`).join('')}
          </div>
          <p class="routes-note">历史与饮食文章均附参考来源。对尚无可靠依据的说法，会保留为传闻或不作采用。</p>
        </div>
        <div id="story-grid-wrap">${renderStoryGrid(rest)}</div>
      </div>
    </section>
  </section>`;
}

function renderStoryGrid(rest) {
  const list = state.storyFilter === 'all' ? rest : rest.filter((story) => story.category === state.storyFilter);
  if (!list.length) {
    return `<div class="routes-empty"><div class="empty-no">0</div><h2>这个分类暂时没有更多长文。</h2><p>我们宁可少写一篇，也不把百科词条改写成“旅行故事”。</p></div>`;
  }
  return `<div class="story-grid">${list.map((story) => `<a class="story-card reveal" href="#/story/${story.id}">
    <div class="story-card-cover"><img src="${story.cover}" alt="${esc(story.coverAlt)}" loading="lazy" /><span class="story-cat">${esc(story.categoryLabel)}</span></div>
    <div class="story-card-body">
      <div class="story-date">${esc(story.date)} · ${esc(story.read)}</div>
      <h3>${esc(story.title)}</h3>
      <p>${esc(story.subtitle)}</p>
      <span class="link-arrow">阅读 <span class="arrow">↗</span></span>
    </div>
  </a>`).join('')}</div>`;
}

/* ---------------- story detail ---------------- */

function renderStoryDetail(params) {
  const story = getStory(params.id);
  if (!story) return renderNotFound();
  const related = stories.filter((s) => s.id !== story.id && s.category === story.category).slice(0, 2);
  const relatedFallback = [...related, ...stories.filter((s) => s.id !== story.id && !related.includes(s))].slice(0, 2);

  const body = story.body.map((block) => {
    if (block.type === 'h2') return `<h2>${esc(block.text)}</h2>`;
    if (block.type === 'quote') return `<blockquote>${esc(block.text)}</blockquote>`;
    if (block.type === 'image') return `<figure class="article-image"><img src="${block.src}" alt="${esc(block.alt)}" loading="lazy" /><figcaption>${esc(block.caption)}</figcaption></figure>`;
    return `<p>${esc(block.text)}</p>`;
  }).join('');

  app.innerHTML = `
  <article class="story-article">
    <header class="article-cover">
      <img src="${story.cover}" alt="${esc(story.coverAlt)}" fetchpriority="high" />
      <div class="article-cover-inner">
        <nav class="breadcrumb" aria-label="面包屑"><a href="#/stories">萍乡故事</a><span class="sep">/</span><span>${esc(story.categoryLabel)}</span></nav>
        <h1>${esc(story.title)}</h1>
        <p class="article-dek">${esc(story.subtitle)}</p>
        <div class="article-meta"><span>${esc(story.categoryLabel)}</span><span>${esc(story.date)}</span><span>${esc(story.read)}</span><span>文 / ${esc(story.author)}</span><span>封面：${esc(story.coverNote)}</span></div>
      </div>
    </header>
    <div class="article-main">
      <p class="article-lead">${esc(story.lead)}</p>
      <div class="article-body">${body}</div>
      <footer class="article-foot">
        <div class="article-note">${esc(story.disclaimer)}<br />本页图片用于展示相关环境或主题，具体来源见图注和「数据与图片来源」。文章依据公开资料撰写，不补写未经证实的对白或现场细节。</div>
        <div class="source-list"><h3>参考资料 / SOURCES</h3><ul>
          ${story.sources.map((source) => `<li>${source.url ? `<a href="${source.url}" target="_blank" rel="noopener noreferrer"><span>${esc(source.label)}</span><span>↗</span></a>` : `<span>${esc(source.label)}</span>`}</li>`).join('')}
        </ul></div>
        <div class="article-actions">
          <button class="btn btn-outline" type="button" data-action="copy-link">复制本文链接</button>
          ${story.trail ? `<a class="btn" href="${story.trail.href}">${esc(story.trail.label)} <span class="btn-arrow">↗</span></a>` : `<a class="btn btn-outline" href="#/routes">去看旅行路线 <span class="btn-arrow">→</span></a>`}
        </div>
        <div class="article-related">
          <h2>继续读</h2>
          <div class="article-related-grid">
            ${relatedFallback.map((item) => `<a class="article-related-card" href="#/story/${item.id}"><span class="rel-cat">${esc(item.categoryLabel)}</span><h3>${esc(item.title)}</h3><p>${esc(item.subtitle)}</p></a>`).join('')}
          </div>
        </div>
      </footer>
    </div>
  </article>`;
}

/* ---------------- tools ---------------- */

function packedCount() {
  return packingGroups.reduce((sum, group) => sum + group.items.filter((item) => state.packing[`${group.id}:${item}`]).length, 0);
}

function totalPacking() {
  return packingGroups.reduce((sum, group) => sum + group.items.length, 0);
}

function renderToolsPage(params) {
  const liveCards = liveDataModules.filter((mod) => mod.id !== 'weather').map((mod) => `<div class="live-card reveal" id="${mod.id}">
    <div class="live-head"><span class="live-kicker">${esc(mod.kicker)}</span><span class="live-status">${esc(mod.status)}</span></div>
    <h3>${esc(mod.title)}</h3>
    <p>${esc(mod.text)}</p>
    <a class="live-link" href="${mod.link.url}" target="_blank" rel="noopener noreferrer"><span>${esc(mod.link.label)}</span><span>↗</span></a>
    <p class="live-note">${esc(mod.note)}</p>
  </div>`).join('');

  app.innerHTML = `
  <section class="tools-page">
    <header class="tools-hero">
      <div class="wrap tools-hero-grid">
        <div class="reveal"><span class="kicker">TOOLS / 04 · 实用工具</span><h1>实用工具</h1></div>
        <div class="tools-hero-side reveal"><p>城区天气已接入中国天气网；景区开放、索道和班次尚未接入实时数据，相关信息请以官方公告为准。</p></div>
      </div>
    </header>

    <section class="section-tight" id="weather">
      <div class="wrap">
        <div class="section-head reveal"><div><span class="kicker">LIVE DATA / 实时数据</span><h2>城区天气与景区预报</h2></div><p>天气卡片会显示数据来源和观测时间。景区开放、索道运营与交通班次没有实时接口，不会用旧数据代替当天信息。</p></div>
        <div class="weather-panel reveal" id="weather-live" data-weather-widget="full" aria-live="polite"><span class="weather-loading">正在获取萍乡实时天气…</span></div>
        <div class="live-data-grid two">${liveCards}</div>
      </div>
    </section>

    <section class="section-tight" style="border-top:1px solid var(--line)">
      <div class="wrap">
        <div class="section-head reveal"><div><span class="kicker">GETTING HERE / 交通</span><h2>到站与进城交通</h2></div><p>本站不提供静态时刻表。车次、末班和接驳信息，请以 12306、车站公告及当天交通情况为准。</p></div>
        <div class="transport-grid">
          ${transportGuides.map((guide) => `<article class="transport-card reveal"><div class="trans-kicker">${esc(guide.kicker)}</div><h3>${esc(guide.title)}</h3><p>${esc(guide.summary)}</p><ul class="transport-points">${guide.points.map((point) => `<li>${esc(point)}</li>`).join('')}</ul><a class="link-arrow" href="${guide.link.url}" ${guide.link.url.startsWith('#') ? '' : 'target="_blank" rel="noopener noreferrer"'}>${esc(guide.link.label)} <span class="arrow">↗</span></a></article>`).join('')}
        </div>
      </div>
    </section>

    <section class="section-tight" style="background:var(--paper-deep)">
      <div class="wrap">
        <div class="section-head reveal"><div><span class="kicker">PACKING / 行前打包</span><h2>行前清单<br />头灯、雨具和保暖层，出门前再检查一遍。</h2></div><p>勾选会保存在本机浏览器。换手机不会同步——正式版接入账号后再补。</p></div>
        <div class="packing-shell reveal">
          <div class="packing-intro">
            <span class="kicker">WUGONG BASICS / 武功山基础版</span>
            <h2>武功山行前打包</h2>
            <p>这是一份基础提醒，不替代专业装备建议。雨天、冬季和过夜行程，需要按天气、路线与个人情况增加保暖、照明和补给。</p>
            <div class="progress-wrap">
              <div class="progress-ring">
                <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ring-bg" cx="50" cy="50" r="44"></circle><circle class="ring-fill" id="packing-ring" cx="50" cy="50" r="44" stroke-dasharray="276.46" stroke-dashoffset="276.46"></circle></svg>
                <div class="ring-label"><strong id="packing-percent">0%</strong><span>已打包</span></div>
              </div>
              <div class="progress-copy"><strong id="packing-count">0 / ${totalPacking()} 件</strong>清单用于出门前查漏，不代表装备齐全就一定适合上山。</div>
            </div>
          </div>
          <div class="packing-list">
            ${packingGroups.map((group) => `<div class="packing-group"><h3>${esc(group.title)} / ${group.items.length} 件</h3>${group.items.map((item) => {
              const key = `${group.id}:${item}`;
              return `<label class="packing-item ${state.packing[key] ? 'is-checked' : ''}"><input class="packing-checkbox" type="checkbox" data-packing-key="${esc(key)}" ${state.packing[key] ? 'checked' : ''} /><span class="check-box"></span><span class="packing-label">${esc(item)}</span></label>`;
            }).join('')}</div>`).join('')}
            <button class="packing-reset" type="button" data-action="reset-packing">清空本机勾选</button>
          </div>
        </div>
      </div>
    </section>

    <section class="section-tight">
      <div class="wrap">
        <div class="section-head reveal"><div><span class="kicker">EFFORT / 强度参考</span><h2>徒步强度参考</h2></div><p>这里的强度划分仅供行前参考，不是景区或户外机构的官方等级。实际难度还会受到天气、路况、装备和个人体能影响。</p></div>
        <div class="intensity-layout reveal">
          <div class="intensity-tabs" role="tablist" aria-label="徒步强度">
            ${intensityLevels.map((level, i) => `<button class="intensity-tab ${i === state.intensityIndex ? 'is-active' : ''}" type="button" role="tab" aria-selected="${i === state.intensityIndex}" data-action="select-intensity" data-index="${i}"><span class="int-no">0${i + 1}</span><span class="int-name">${esc(level.label)}</span><span class="int-arrow">→</span></button>`).join('')}
          </div>
          <div class="intensity-panel" id="intensity-panel">${renderIntensityPanel()}</div>
        </div>
      </div>
    </section>

    <section class="section-tight" style="border-top:1px solid var(--line)">
      <div class="wrap">
        <div class="section-head reveal"><div><span class="kicker">FOOD / 萍乡味觉档案</span><h2>萍乡味觉档案</h2></div><p>餐馆名单尚未完成实地核验，这一版先介绍菜品和寻找范围，不列“必吃店”。部分照片来自其他地区，只作菜品示意，不代表萍乡店铺实拍。</p></div>
        <div class="dish-grid">
          ${dishes.map((dish) => `<article class="dish-card reveal"><img src="${dish.image}" alt="${esc(dish.name)}" loading="lazy" /><div class="dish-copy"><div class="dish-tag">${esc(dish.tag)} · ${esc(dish.en)}</div><h3>${esc(dish.name)}</h3><p>${esc(dish.note)}</p><div class="dish-img-note">${esc(dish.imageNote)}</div></div></article>`).join('')}
        </div>
        <div class="taste-foot reveal">
          <div><strong>早餐单独做了地图图层。</strong><span>不指定店铺，只标片区；先把“去哪片找”说清楚。</span></div>
          <a class="btn btn-outline" href="#/explore?layer=breakfast">打开早餐地图 <span class="btn-arrow">↗</span></a>
        </div>
      </div>
    </section>

    <section class="section-tight" style="background:var(--paper-deep)">
      <div class="wrap">
        <div class="section-head reveal"><div><span class="kicker">RAIN PLAN / 雨天备选</span><h2>雨天备选</h2></div><p>天气不好时，不建议为了赶行程硬上山。可以改去室内场馆、缩短步行，或把登山计划留到天气合适的时候。</p></div>
        <div class="rain-grid">
          ${rainyPlans.map((plan) => `<a class="rain-card reveal" href="${plan.href}"><span class="rain-tag">${esc(plan.tag)}</span><h3>${esc(plan.title)}</h3><p>${esc(plan.text)}</p><span class="link-arrow">${esc(plan.link)} <span class="arrow">↗</span></span></a>`).join('')}
        </div>
      </div>
    </section>
  </section>`;

  document.querySelectorAll('.packing-checkbox').forEach((input) => {
    input.addEventListener('change', (event) => {
      const key = event.target.dataset.packingKey;
      state.packing[key] = event.target.checked;
      event.target.closest('.packing-item')?.classList.toggle('is-checked', event.target.checked);
      saveJSON(PACK_KEY, state.packing);
      updatePackingUI();
    });
  });
  updatePackingUI();

  if (params.get('focus') === 'weather') {
    setTimeout(() => $('#weather')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
  }
}

function renderIntensityPanel() {
  const level = intensityLevels[state.intensityIndex];
  return `<div class="int-level"><span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${level.color};margin-right:8px"></span>LEVEL 0${state.intensityIndex + 1} / 演示参考</div>
    <h3>${esc(level.label)}</h3>
    <div class="intensity-stats">
      <div class="intensity-stat"><span>预计用时</span><strong>${esc(level.meters)}</strong></div>
      <div class="intensity-stat"><span>步行距离</span><strong>${esc(level.distance)}</strong></div>
      <div class="intensity-stat"><span>爬升</span><strong>${esc(level.climb)}</strong></div>
    </div>
    <p>${esc(level.note)}</p>
    <div class="intensity-note">适合人群：${esc(level.fit)}。本强度表不是官方分级，不能替代路线公告、天气预警与个人身体评估。</div>`;
}

function updatePackingUI() {
  const done = packedCount();
  const total = totalPacking();
  const pct = Math.round((done / total) * 100);
  const circumference = 2 * Math.PI * 44;
  const ring = $('#packing-ring');
  if (ring) {
    ring.setAttribute('stroke-dashoffset', String(circumference * (1 - done / total)));
  }
  if ($('#packing-percent')) $('#packing-percent').textContent = `${pct}%`;
  if ($('#packing-count')) $('#packing-count').textContent = `${done} / ${total} 件`;
}

/* ---------------- about / data ---------------- */

function renderAboutPage() {
  app.innerHTML = `
  <section class="about-page">
    <header class="about-hero">
      <div class="wrap">
        <span class="kicker">ABOUT / 数据与图片来源</span>
        <h1>哪些信息已经核对，<br />哪些还需要现场确认。</h1>
        <p class="about-lede">这里说明网站资料的来源、点位核验状态和图片授权情况。当前仍是演示版本，部分内容尚未经过实地走访。</p>
      </div>
    </header>
    <div class="wrap about-grid">
      <aside class="about-aside">
        <h2>先看这一条</h2>
        <p>请先留意：目前点位评分、评价人数、评论文本、核验状态、预算和“最近核验时间”中包含演示数据，只用于展示页面功能，不代表真实走访或真实游客反馈。</p>
        <p style="margin-top:12px"><a class="link-arrow" href="#/explore">回到地图 <span class="arrow">↗</span></a></p>
      </aside>
      <div>
        <section class="about-section">
          <h2>数据分级</h2>
          <p>地图上出现一个地点，不代表它已经适合到访。本站分别标注资料来源、现场核验、当地投稿和待核验状态；信息不足的点位不会进入推荐排序，也不会作为可执行路线推荐。</p>
          <div class="legend-list">
            ${verificationLegend.map((item) => `<div class="legend-card">${statusBadge(item.id)}<h3>${esc(item.label)}</h3><p>${esc(item.text)}</p></div>`).join('')}
          </div>
          <div class="dimension-explain">
            <div>
              <h3>信息来源</h3>
              <p>资料从哪来，不等于现场能不能进。</p>
              <ul>${Object.values(sourceTypes).map((item) => `<li><strong>${esc(item.label)}</strong><span>${esc(item.note)}</span></li>`).join('')}</ul>
            </div>
            <div>
              <h3>开放状态</h3>
              <p>开放是动态信息，必须单独标注、单独复核。</p>
              <ul>${Object.values(openStatuses).map((item) => `<li><strong>${esc(item.label)}</strong><span>${esc(item.note)}</span></li>`).join('')}</ul>
            </div>
            <div>
              <h3>位置精度</h3>
              <p>坐标能落到入口，还是只能落到片区，要写明。</p>
              <ul>${Object.values(positionPrecisions).map((item) => `<li><strong>${esc(item.label)}</strong><span>${esc(item.note)}</span></li>`).join('')}</ul>
            </div>
          </div>
        </section>

        <section class="about-section">
          <h2>官方与权威来源</h2>
          <p>历史、景区等级、海拔和饮食资料尽量采用可追溯来源。天气优先通过中国天气网代理获取；静态托管没有 Node 接口时，回退到 Open-Meteo 开放天气，并在界面标注来源和更新时间。景区开放、班次和票价变化较快，页面不把旧信息当作实时信息展示。</p>
          <div class="about-callout">
            <h3>目前已核对 / 已引用</h3>
            <p>本站目前参考了安源路矿工人运动纪念馆、武功山风景名胜区、文化和旅游部、中共中央党史和文献研究院、《人民周刊》、《中国文物报》、科普中国、萍乡市人民政府、中国天气网和 12306 等公开资料。具体链接列在相关页面或文章末尾。</p>
          </div>
        </section>

        <section class="about-section">
          <h2>图片来源与许可</h2>
          <p>部分实景照片来自 Wikimedia Commons，作者和许可见下方清单；南正街、孽龙洞、游客中心、餐厅、萍乡北站、龙山村等点位使用公开报道或平台公开图片，已在图注标注来源与“授权待确认”。仍无可靠图片的点位显示“待补图”，不再使用无关照片。食物及部分环境照片仅作示意，不代表某家店或某个点位的现场照片。使用 CC BY、CC BY-SA 素材时，须按原许可保留署名及相关说明。地图数据 © OpenStreetMap contributors；Leaflet 和 MarkerCluster 的许可见 CREDITS.md。</p>
          <div class="credit-list">
            ${photoCredits.map((credit) => `<div class="credit-item"><a class="credit-file" href="${credit.url}" target="_blank" rel="noopener noreferrer">${esc(credit.file)} ↗</a><span class="credit-author">${esc(credit.author)}</span><span class="credit-license">${esc(credit.license)} · ${esc(credit.note)}</span></div>`).join('')}
          </div>
        </section>

        <section class="about-section">
          <h2>下一步接入真实数据</h2>
          <p>当前是纯静态前端：数据在 <code>assets/js/data.js</code>，地图在 <code>assets/js/map.js</code>。接入真实服务时，主要替换以下部分。</p>
          <div class="integration-list">
            <div class="integration-item"><div><h3>地图引擎</h3><p>当前探索地图默认使用 Three.js 三维行政区底图（<code>map3d.js</code>，DXF 边界）；路线地图仍使用 Leaflet + OpenStreetMap。正式版可再加入高德/腾讯适配器。把近似经纬度替换为经过核验的 GCJ-02 坐标，密钥只放服务端。</p></div></div>
            <div class="integration-item"><div><h3>点位与路线数据</h3><p>将 <code>data.js</code> 替换为 API / CMS：点位、路线、文章共用统一 schema；增加审核状态、来源、核验人、核验时间与版本历史。</p></div></div>
            <div class="integration-item"><div><h3>评分与评价</h3><p>接入账号、提交、审核、申诉与反作弊。不同图层使用独立维度，综合分必须公开算法；当前演示评分不得迁移为真实评分。</p></div></div>
            <div class="integration-item"><div><h3>实时数据</h3><p>天气已通过服务端代理中国天气网并缓存；景区开放、索道与班次仍需接入官方数据源。页面显示数据时间戳与来源，没有数据源时继续显示「尚未接入」。</p></div></div>
            <div class="integration-item"><div><h3>收藏与打包清单</h3><p>当前保存在 localStorage。接入账号后迁移到用户数据库，补同步、隐私说明与数据删除入口。</p></div></div>
            <div class="integration-item"><div><h3>后台管理</h3><p>增加点位审核、路线发布、文章编辑、评价审核、来源管理、图片版权登记与操作审计。未经核验内容不得直接上线推荐。</p></div></div>
          </div>
        </section>

        <section class="about-section">
          <h2>边界与联系</h2>
          <p>本站不接受付费排名，不把“官方认证”作为装饰标签，不提供未核实穿越线路。发现信息错误，正式版将提供纠错入口；当前原型可视为产品机制演示。</p>
          <p style="margin-top:14px;color:var(--ink-3);font-size:10px">数据核验日期：2026-12-04 · 第四轮修订版 VOL.02</p>
        </section>
      </div>
    </div>
  </section>`;
}

/* ---------------- 404 ---------------- */

function renderNotFound() {
  app.innerHTML = `<section class="page-hero" data-ghost="404"><div class="wrap"><span class="kicker">404 / 走错路了</span><h1>这页暂时找不到。</h1><p style="max-width:520px;margin-top:22px;color:var(--ink-3);font-size:13px;line-height:1.95">链接可能已经更新，也可能还没有对应内容。回到首页，或打开地图继续找。</p><div style="margin-top:28px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#/">回首页</a><a class="btn btn-outline" href="#/explore">打开地图</a></div></div></section>`;
}

/* ---------------- router ---------------- */

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  return { segments: path.split('/').filter(Boolean), params: new URLSearchParams(query) };
}

function cleanup() {
  state.slideTimer && clearInterval(state.slideTimer);
  state.slideTimer = null;
  state.revealObserver?.disconnect();
  state.revealObserver = null;
  state.homeStepObserver?.disconnect();
  state.homeStepObserver = null;
  state.homeLoadObserver?.disconnect();
  state.homeLoadObserver = null;
  state.map?.destroy();
  state.map = null;
  state.map3d?.destroy();
  state.map3d = null;
  state.homeMap?.destroy();
  state.homeMap = null;
  state.routeMap?.destroy();
  state.routeMap = null;
  state.currentRoute = null;
  state.journeyIndex = -1;
  overlayRoot.innerHTML = '';
  document.body.classList.remove('is-locked', 'menu-open');
  $('.menu-toggle')?.classList.remove('is-open');
}

function updateChrome(page) {
  document.body.dataset.page = page;
  document.title = pageTitle(page);
  updateHeader();
  const header = $('#site-header');
  header.classList.toggle('is-solid', page !== 'home');
  updateHeaderOnScroll();
}

function pageTitle(page) {
  const titles = {
    home: '寻味萍乡 · 独立城市旅行指南',
    explore: '萍乡综合探索地图 · 寻味萍乡',
    routes: '旅行路线 · 寻味萍乡',
    theme: '四大主题 · 寻味萍乡',
    route: '路线详情 · 寻味萍乡',
    stories: '萍乡故事 · 寻味萍乡',
    topic: '安源：从煤矿、铁路到工人运动 · 寻味萍乡',
    story: '阅读 · 寻味萍乡',
    tools: '实用工具 · 寻味萍乡',
    about: '数据与图片来源 · 寻味萍乡',
    404: '页面不存在 · 寻味萍乡',
  };
  return titles[page] || titles.home;
}

function render() {
  cleanup();
  const { segments, params } = parseHash();
  let page = 'home';
  let view = renderHome;

  if (segments.length === 0) {
    page = 'home';
    view = renderHome;
  } else if (segments[0] === 'explore') {
    page = 'explore';
    view = () => renderExplore(params);
  } else if (segments[0] === 'routes') {
    page = 'routes';
    view = renderRoutesPage;
  } else if (segments[0] === 'route' && segments[1]) {
    page = 'route';
    view = () => renderRouteDetail({ ...params, id: segments[1] });
  } else if (segments[0] === 'theme' && segments[1]) {
    page = 'theme';
    view = () => renderThemePage({ ...params, id: segments[1] });
  } else if (segments[0] === 'topic' && segments[1] === 'anyuan') {
    page = 'topic';
    view = renderAnyuanTopic;
  } else if (segments[0] === 'stories') {
    page = 'stories';
    view = renderStoriesPage;
  } else if (segments[0] === 'story' && segments[1]) {
    page = 'story';
    view = () => renderStoryDetail({ ...params, id: segments[1] });
  } else if (segments[0] === 'tools') {
    page = 'tools';
    view = () => renderToolsPage(params);
  } else if (segments[0] === 'about') {
    page = 'about';
    view = renderAboutPage;
  } else {
    page = '404';
    view = renderNotFound;
  }

  state.page = page;
  updateChrome(page);
  view();
  if (page === 'home') {
    window.scrollTo({ top: 0, behavior: 'auto' });
  } else if (page === 'explore') {
    window.scrollTo({ top: 0, behavior: 'auto' });
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  setupReveal();
  mountWeather(app);
  closeMobileMenu();
}

function setupReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $$('.reveal').forEach((el) => el.classList.add('is-visible'));
    return;
  }
  state.revealObserver?.disconnect();
  state.revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        state.revealObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  $$('.reveal').forEach((el) => state.revealObserver.observe(el));
}

/* ---------------- carousel ---------------- */

function heroIsInView() {
  const hero = $('.hero-portal');
  if (!hero) return false;
  const rect = hero.getBoundingClientRect();
  return rect.bottom > Math.min(140, window.innerHeight * 0.16);
}

function startCarousel() {
  state.slideTimer && clearInterval(state.slideTimer);
  state.slideIndex = 0;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  state.slideTimer = setInterval(() => {
    if (document.hidden) return;
    // 用户已经滑过首屏图片后，停止自动切换，避免下方内容在阅读时继续变化。
    if (!heroIsInView()) return;
    setSlide((state.slideIndex + 1) % heroSlides.length);
  }, 5000);
}

function setSlide(index) {
  state.slideIndex = index;
  $$('.hero-slide').forEach((slide, i) => slide.classList.toggle('is-active', i === index));
  $$('.slide-btn').forEach((btn, i) => {
    btn.classList.toggle('is-active', i === index);
    btn.setAttribute('aria-selected', String(i === index));
  });
  const slide = heroSlides[index];
  state.activeTheme = slide?.themeId || null;
  $$('.portal-theme-link').forEach((btn) => {
    const active = btn.dataset.themeId === state.activeTheme;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  const showcase = renderHomeThemeShowcase(state.activeTheme);
  const currentShowcase = $('#home-theme-showcase');
  if (currentShowcase) currentShowcase.outerHTML = showcase;
  const no = $('#hero-caption .caption-no');
  const title = $('#hero-caption-title');
  const credit = $('#hero-caption-credit');
  if (no) no.textContent = String(index + 1).padStart(2, '0');
  if (title) title.textContent = slide.title;
  if (credit) credit.textContent = slide.credit;
}

/* ---------------- header & mobile menu ---------------- */

function updateHeaderOnScroll() {
  const header = $('#site-header');
  if (!header) return;
  if (state.page !== 'home') {
    header.classList.add('is-solid');
    return;
  }
  header.classList.toggle('is-solid', window.scrollY > 50);
}

function closeMobileMenu() {
  document.body.classList.remove('menu-open');
  $('.menu-toggle')?.classList.remove('is-open');
  $('.menu-toggle')?.setAttribute('aria-expanded', 'false');
}

function toggleMobileMenu() {
  const open = !document.body.classList.contains('menu-open');
  document.body.classList.toggle('menu-open', open);
  $('.menu-toggle')?.classList.toggle('is-open', open);
  $('.menu-toggle')?.setAttribute('aria-expanded', String(open));
}

/* ---------------- global events ---------------- */

const actions = {
  'select-theme': (el) => {
    const index = heroSlides.findIndex((slideItem) => slideItem.themeId === el.dataset.themeId);
    if (index >= 0) {
      setSlide(index);
      startCarousel();
    }
  },
  'slide-to': (el) => {
    setSlide(Number(el.dataset.slide));
    startCarousel();
  },
  'toggle-mobile': () => toggleMobileMenu(),
  'close-mobile': () => closeMobileMenu(),
  'open-favorites': (el, event) => {
    event?.preventDefault();
    event?.stopImmediatePropagation();
    openFavoritesOverlay();
  },
  'scroll-trip': () => document.querySelector('.trip-strip')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  'open-search': () => openSearchOverlay(),
  'toggle-custom-point': (el) => toggleCustomPoint(el.dataset.pointId),
  'generate-custom-route': () => generateCustomRoute(),
  'export-route': () => {
    const route = state.currentRoute;
    if (!route) return;
    const stops = route.stops.map((stop) => ({ ...stop, point: getEnrichedPoint(stop.pointId) })).filter((stop) => stop.point);
    const lines = [
      route.title,
      `${route.duration} · ${route.budget}`,
      ...stops.map((stop, i) => `${i + 1}. ${stop.time} ${stop.point.name}｜停留 ${stop.stay}｜${stop.transport}`),
      `预算：${(route.budgetRows || []).map((row) => `${row.item} ${row.amount}`).join('；')}`,
      `更多信息：${location.href}`,
    ];
    const text = lines.join('\n');
    navigator.clipboard?.writeText(text).then(() => showToast('行程已复制，可以粘贴到备忘录')).catch(() => showToast('复制失败，请手动复制页面地址'));
  },
  'clear-custom-route': () => {
    state.customRoute = [];
    updateCustomRouteBar();
    if ($('#custom-route-overlay')) closeOverlay();
    showToast('已清空自选路线');
  },
  'fill-search': (el) => {
    const input = $('#site-search-input');
    if (!input) return;
    input.value = el.dataset.term || '';
    renderSiteSearch(input.value);
    input.focus({ preventScroll: true });
  },
  'toggle-favorite': (el) => toggleFavorite(el.dataset.kind, el.dataset.id),
  'remove-favorite': (el) => {
    const { kind, id } = el.dataset;
    const list = state.favorites[kind];
    const idx = list.indexOf(id);
    if (idx >= 0) list.splice(idx, 1);
    saveJSON(FAV_KEY, state.favorites);
    updateFavoriteCount();
    renderFavoritesOverlay();
    showToast('已移除收藏');
  },
  'open-point': (el) => openPointPanel(el.dataset.pointId),
  'close-overlay': () => closeOverlay(),
  'open-nearby-routes': (el) => openNearbyRoutes(el.dataset.pointId || null),
  'go-route': (el) => {
    closeOverlay();
    location.hash = `#/route/${el.dataset.routeId}`;
  },
  'filter-visit': (el) => {
    state.visitOnly = !state.visitOnly;
    el.classList.toggle('is-active', state.visitOnly);
    el.setAttribute('aria-pressed', String(state.visitOnly));
    updateExploreResults();
  },
  'filter-layer': (el) => {
    state.layer = el.dataset.layer;
    $$('[data-action="filter-layer"]').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.layer === state.layer));
    updateExploreResults();
  },
  'clear-search': () => {
    state.query = '';
    const input = $('#map-search');
    if (input) input.value = '';
    $('#search-box')?.classList.remove('has-value');
    updateExploreResults();
  },
  'toggle-route-layer': (el) => {
    state.routeLayerVisible = !state.routeLayerVisible;
    el.setAttribute('aria-pressed', String(state.routeLayerVisible));
    el.classList.toggle('is-on', state.routeLayerVisible);
    const label = el.querySelector('em');
    if (label) label.textContent = state.routeLayerVisible ? '开' : '关';
    if (state.map && typeof state.map.setRouteLines === 'function') {
      state.map.setRouteLines(state.routeLayerVisible ? routeLineData() : []);
    }
    showToast(state.routeLayerVisible ? '已在地图上叠加 4 条路线' : '已隐藏路线图层');
  },
  'toggle-boundary': (el) => {
    state.boundaryVisible = !state.boundaryVisible;
    el.setAttribute('aria-pressed', String(state.boundaryVisible));
    el.classList.toggle('is-on', state.boundaryVisible);
    state.map?.setBoundaryVisible(state.boundaryVisible);
  },
  'map3d-zoom-in': () => state.map3d?.zoomIn(),
  'map3d-zoom-out': () => state.map3d?.zoomOut(),
  'map3d-reset': () => state.map3d?.resetCity(),
  'map-zoom-in': () => (state.map || state.routeMap)?.zoomIn(),
  'map-zoom-out': () => (state.map || state.routeMap)?.zoomOut(),
  'map-reset': () => (state.map || state.routeMap)?.reset(),
  'set-basemap': (el) => {
    state.basemap = el.dataset.basemap || 'clean';
    state.map3d?.setBasemap(state.basemap);
    $$('[data-action="set-basemap"]').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.basemap === state.basemap));
  },
  'clear-map-point': () => {
    state.activePointId = null;
    state.lockedPointId = null;
    state.map3d?.clearLockedPoint();
    $$('[data-map-point]').forEach((el) => el.classList.remove('is-active'));
    renderMapHoverPanel(null);
  },
  'filter-category': (el) => {
    state.category = el.dataset.category || 'all';
    $$('[data-action="filter-category"]').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.category === state.category));
    updateExploreResults();
  },
  'filter-route': (el) => {
    state.routeFilter = el.dataset.filter;
    $$('[data-action="filter-route"]').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.filter === state.routeFilter));
    $('#route-grid-wrap').innerHTML = renderRouteGrid();
    setupReveal();
  },
  'filter-story': (el) => {
    state.storyFilter = el.dataset.filter;
    $$('[data-action="filter-story"]').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.filter === state.storyFilter));
    const featured = stories.find((story) => story.featured) || stories[0];
    const rest = stories.filter((story) => story.id !== featured.id);
    $('#story-grid-wrap').innerHTML = renderStoryGrid(rest);
    setupReveal();
  },
  'start-journey': () => startJourney(),
  'journey-next': () => {
    const route = state.currentRoute;
    if (!route) return;
    setJourney(Math.min(state.journeyIndex + 1, route.stops.length - 1));
  },
  'journey-prev': () => setJourney(Math.max(state.journeyIndex - 1, 0)),
  'journey-end': () => endJourney(),
  'select-intensity': (el) => {
    state.intensityIndex = Number(el.dataset.index);
    $$('[data-action="select-intensity"]').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === state.intensityIndex);
      btn.setAttribute('aria-selected', String(i === state.intensityIndex));
    });
    $('#intensity-panel').innerHTML = renderIntensityPanel();
  },
  'reset-packing': () => {
    state.packing = {};
    saveJSON(PACK_KEY, state.packing);
    $$('.packing-checkbox').forEach((input) => {
      input.checked = false;
      input.closest('.packing-item')?.classList.remove('is-checked');
    });
    updatePackingUI();
    showToast('已清空打包勾选');
  },
  'copy-link': () => copyLink(),
  'refresh-weather': () => mountWeather(app, { force: true }),
  'show-toast': (el) => showToast(el.dataset.message || '功能即将开放'),
  'nav': () => {
    closeOverlay();
    closeMobileMenu();
  },
  'back-to-top': () => window.scrollTo({ top: 0, behavior: 'smooth' }),
};

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (!actions[action]) return;
  if (target.tagName === 'A' && action !== 'open-point' && action !== 'nav' && action !== 'go-route') {
    // Let native hash navigation proceed for links, but still run UI actions when needed.
  }
  if (action === 'open-point') {
    const href = target.getAttribute('href');
    if (href && href.includes('point=')) {
      event.preventDefault();
      history.replaceState(null, '', href);
      openPointPanel(target.dataset.pointId);
      return;
    }
  }
  actions[action](target, event);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    const overlay = $('.overlay', overlayRoot);
    if (overlay) closeOverlay();
    else closeMobileMenu();
  }
  if (event.key === 'Tab') {
    const overlay = $('.overlay', overlayRoot);
    if (!overlay) return;
    const focusables = $$('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', overlay)
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
window.addEventListener('hashchange', () => {
  render();
});

$('#site-header')?.addEventListener('click', (event) => {
  if (event.target.closest('.menu-toggle')) {
    event.preventDefault();
    toggleMobileMenu();
  }
  if (event.target.closest('a[href^="#/"]')) closeMobileMenu();
});

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#/"]');
  if (!link) return;
  closeMobileMenu();
  const overlay = $('.overlay', overlayRoot);
  if (overlay) closeOverlay();
});

window.addEventListener('resize', debounce(() => {
  updateHeaderOnScroll();
}, 150));

/* ---------------- boot ---------------- */

if (!location.hash) history.replaceState(null, '', '#/');
render();
updateFavoriteCount();














