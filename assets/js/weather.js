/* =========================================================
   不装萍乡 · 实时天气
   优先通过 Node 服务 /api/weather 代理中国天气网。
   静态托管（GitHub Pages / Cloudflare Pages）没有 Node 接口时，
   自动回退到 Open-Meteo 开放天气，并明确标注来源，不伪造数据。
   ========================================================= */

const cache = { data: null, fetchedAt: 0 };
const MAX_AGE = 5 * 60 * 1000;


const esc = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const weatherCopy = {
  晴: '晴',
  多云: '多云',
  阴: '阴',
  小雨: '小雨',
  中雨: '中雨',
  大雨: '大雨',
  暴雨: '暴雨',
  雷阵雨: '雷阵雨',
  阵雨: '阵雨',
  雾: '有雾',
  霾: '有霾',
  雪: '有雪',
};

export function weatherLabel(value) {
  if (!value) return '天气';
  const key = Object.keys(weatherCopy).find((k) => value.includes(k));
  return key ? weatherCopy[key] : value;
}


const WMO_TEXT = {
  0: '晴', 1: '晴间多云', 2: '多云', 3: '阴',
  45: '有雾', 48: '雾凇',
  51: '小毛毛雨', 53: '毛毛雨', 55: '强毛毛雨',
  56: '冻毛毛雨', 57: '强冻毛毛雨',
  61: '小雨', 63: '中雨', 65: '大雨',
  66: '冻雨', 67: '强冻雨',
  71: '小雪', 73: '中雪', 75: '大雪', 77: '米雪',
  80: '阵雨', 81: '中阵雨', 82: '强阵雨',
  85: '阵雪', 86: '强阵雪',
  95: '雷阵雨', 96: '雷阵雨伴冰雹', 99: '强雷暴伴冰雹',
};

function wmoText(code) {
  return WMO_TEXT[Number(code)] || '天气';
}

function windDir(degrees) {
  const dirs = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
  const n = Number(degrees);
  if (!Number.isFinite(n)) return '';
  return dirs[Math.round(n / 45) % 8];
}

async function fetchOpenMeteoPlace({ latitude, longitude, elevation }) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    timezone: 'Asia/Shanghai',
    forecast_days: '2',
  });
  if (elevation) params.set('elevation', String(elevation));
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Open-Meteo 返回 ${response.status}`);
  const data = await response.json();
  if (!data.current || data.current.temperature_2m == null) throw new Error('Open-Meteo 数据不完整');
  return data;
}

async function fetchOpenMeteoWeather() {
  const [city, mountain] = await Promise.all([
    fetchOpenMeteoPlace({ latitude: 27.622, longitude: 113.855 }),
    fetchOpenMeteoPlace({ latitude: 27.46, longitude: 114.17, elevation: 1600 }).catch(() => null),
  ]);
  const current = city.current;
  const daily = city.daily || {};
  const weather = wmoText(current.weather_code);
  const observed = String(current.time || '').replace('T', ' ');
  const result = {
    city: '萍乡',
    temp: Number(current.temperature_2m),
    feelsLike: current.apparent_temperature != null ? Number(current.apparent_temperature) : null,
    weather,
    conditionCode: String(current.weather_code ?? ''),
    humidity: current.relative_humidity_2m != null ? Number(current.relative_humidity_2m) : null,
    windDirection: windDir(current.wind_direction_10m),
    windLevel: current.wind_speed_10m != null ? `${Math.round(Number(current.wind_speed_10m))} km/h` : '',
    windSpeed: current.wind_speed_10m != null ? `${current.wind_speed_10m} km/h` : '',
    aqi: null,
    observedAt: observed,
    source: 'Open-Meteo 开放天气（静态回退）',
    sourceUrl: 'https://open-meteo.com/',
    fetchedAt: new Date().toISOString(),
  };
  if (mountain) {
    const mcurrent = mountain.current;
    const mdaily = mountain.daily || {};
    result.mountain = {
      high: Math.round(Number(mdaily.temperature_2m_max?.[0] ?? mcurrent.temperature_2m)),
      low: Math.round(Number(mdaily.temperature_2m_min?.[0] ?? mcurrent.temperature_2m)),
      weatherDay: wmoText(mdaily.weather_code?.[0] ?? mcurrent.weather_code),
      weatherNight: '',
      observedAt: String(mcurrent.time || '').replace('T', ' '),
      updatedAt: String(mcurrent.time || '').replace('T', ' ').slice(-5),
      source: 'Open-Meteo 开放天气 · 武功山坐标',
      sourceUrl: 'https://open-meteo.com/',
      note: '这是开放天气模型在山地坐标上的预报，不是金顶实况。山脊风力、能见度和体感温度可能与山下不同；上山前请结合气象预警与景区公告判断。',
      fetchedAt: new Date().toISOString(),
    };
  } else {
    result.mountain = null;
  }
  return result;
}

export async function fetchWeather(force = false) {
  if (!force && cache.data && Date.now() - cache.fetchedAt < MAX_AGE) {
    return cache.data;
  }
  const endpoint = force ? '/api/weather?refresh=1' : '/api/weather';
  try {
    const response = await fetch(endpoint, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      let message = `天气接口返回 ${response.status}`;
      try {
        const error = await response.json();
        if (error.error) message = error.error;
      } catch {
        /* keep default */
      }
      throw new Error(message);
    }
    const data = await response.json();
    if (!data || data.temp == null) throw new Error('天气数据不完整');
    cache.data = data;
    cache.fetchedAt = Date.now();
    return data;
  } catch (apiError) {
    try {
      const data = await fetchOpenMeteoWeather();
      cache.data = data;
      cache.fetchedAt = Date.now();
      return data;
    } catch {
      throw apiError;
    }
  }
}

export function weatherHTML(data, variant = 'compact') {
  const temp = Math.round(Number(data.temp));
  const desc = weatherLabel(data.weather);
  const humidity = data.humidity ?? '—';
  const aqi = data.aqi ?? '—';
  const wind = [data.windDirection, data.windLevel].filter(Boolean).join(' ');
  const observed = data.observedAt || '';
  const sourceUrl = data.sourceUrl || 'http://www.weather.com.cn/weather/101240901.shtml';
  const source = data.source || '中国天气网';

  if (variant === 'full') {
    return `<div class="weather-panel-head">
        <div>
          <span class="kicker">LIVE WEATHER / 真实天气</span>
          <h3>${temp}<sup>°C</sup><span>${esc(desc)}</span></h3>
          <p>萍乡 · ${esc(observed)} 观测</p>
        </div>
        <span class="weather-live-badge"><i></i>已接入</span>
      </div>
      <div class="weather-metrics">
        <div><span>相对湿度</span><strong>${humidity}${typeof humidity === 'number' ? '%' : ''}</strong></div>
        <div><span>风向风力</span><strong>${esc(wind) || '—'}</strong></div>
        <div><span>空气质量</span><strong>${aqi === '—' ? '—' : `AQI ${aqi}`}</strong></div>
        <div><span>风速</span><strong>${data.windSpeed || '—'}</strong></div>
      </div>
      ${data.mountain ? `<div class="weather-mountain">
        <div class="weather-mountain-head">
          <div><span>武功山 · 景区预报</span><strong>${data.mountain.high} / ${data.mountain.low}<sup>°C</sup></strong><p>${esc(data.mountain.weatherDay)}${data.mountain.weatherNight ? ` / ${esc(data.mountain.weatherNight)}` : ''} · ${esc(data.mountain.updatedAt)} 更新</p></div>
          <span class="weather-mountain-tag">海拔 1918.3 m</span>
        </div>
        <p class="weather-mountain-note">${esc(data.mountain.note)} <a href="${data.mountain.sourceUrl}" target="_blank" rel="noopener noreferrer">来源 ↗</a></p>
      </div>` : ''}
      <div class="weather-panel-foot">
        <span>数据：${source} · 页面拉取 ${formatFetched(data.fetchedAt)}</span>
        <div>
          <a href="${sourceUrl}" target="_blank" rel="noopener noreferrer">查看完整预报 ↗</a>
          <button type="button" data-action="refresh-weather">刷新</button>
        </div>
      </div>`;
  }

  if (variant === 'advice') {
    if (!data.mountain) return '<span class="weather-live-dot is-error"></span><span class="advice-text">武功山预报获取失败。请直接查看中国天气网与景区当日公告。</span>';
    const day = `${data.mountain.weatherDay || ''}${data.mountain.weatherNight ? ` / ${data.mountain.weatherNight}` : ''}`.trim();
    const risky = /雨|雷|雪|雾/.test(day);
    let verdict;
    if (risky) verdict = `预报有${day}，建议暂缓或改期；先看气象预警和景区公告，不要只凭一条预报决定。`;
    else if (Number(data.mountain.high) <= 10) verdict = `预报最高 ${data.mountain.high}°C，可考虑上山，但要带足保暖层，并确认索道和景区开放。`;
    else verdict = `预报 ${day}，可作参考；出发前再看风和景区公告。`;
    return `<span class="weather-live-dot"></span><span class="advice-text">${esc(verdict)}<small>来源：${esc(data.mountain.source)} · ${esc(data.mountain.updatedAt)} 更新；请同时查看气象预警与景区公告。</small></span>`;
  }

  if (variant === 'mountain') {
    if (!data.mountain) return '<span class="weather-live-dot is-error"></span><span>武功山预报暂不可用</span>';
    return `<span class="weather-live-dot"></span>
      <span class="weather-city">武功山</span>
      <strong class="weather-temp">${data.mountain.high}/${data.mountain.low}°</strong>
      <span class="weather-desc">${esc(data.mountain.weatherDay)}</span>
      <span class="weather-extra">${esc(data.mountain.updatedAt)} 更新 · 景区预报</span>`;
  }

  return `<span class="weather-live-dot"></span>
    <span class="weather-city">萍乡</span>
    <strong class="weather-temp">${temp}°</strong>
    <span class="weather-desc">${esc(desc)}</span>
    <span class="weather-extra">湿度 ${humidity}${typeof humidity === 'number' ? '%' : ''} · ${esc(observed)} 更新</span>
    <a class="weather-source" href="${sourceUrl}" target="_blank" rel="noopener noreferrer">${source} ↗</a>`;
}

export function weatherErrorHTML(error, variant = 'compact') {
  if (variant === 'full') {
    return `<div class="weather-panel-head">
        <div>
          <span class="kicker">LIVE WEATHER / 真实天气</span>
          <h3 class="weather-error-title">天气暂时没取到</h3>
          <p>${String(error?.message || '网络请求失败').replaceAll('<', '&lt;')}</p>
        </div>
        <span class="weather-live-badge is-error"><i></i>获取失败</span>
      </div>
      <div class="weather-panel-foot">
        <span>不展示猜测值。请直接查看官方天气页面。</span>
        <div>
          <a href="https://www.weather.com.cn/weather/101240901.shtml" target="_blank" rel="noopener noreferrer">中国天气网 · 萍乡 ↗</a>
          <button type="button" data-action="refresh-weather">重试</button>
        </div>
      </div>`;
  }
  if (variant === 'advice') {
    return '<span class="weather-live-dot is-error"></span><span class="advice-text">武功山预报获取失败。请直接查看中国天气网与景区当日公告。</span>';
  }
  return `<span class="weather-live-dot is-error"></span><span>天气暂不可用</span><a class="weather-source" href="https://www.weather.com.cn/weather/101240901.shtml" target="_blank" rel="noopener noreferrer">中国天气网 ↗</a>`;
}

function formatFetched(value) {
  if (!value) return '刚刚';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '刚刚';
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export async function mountWeather(root = document, { force = false } = {}) {
  const widgets = [...root.querySelectorAll('[data-weather-widget]')];
  if (!widgets.length) return;
  widgets.forEach((widget) => {
    if (!widget.dataset.ready || force) {
      widget.innerHTML = '<span class="weather-loading">正在获取萍乡实时天气…</span>';
    }
  });

  try {
    const data = await fetchWeather(force);
    widgets.forEach((widget) => {
      const variant = widget.dataset.weatherWidget === 'full' ? 'full' : widget.dataset.weatherWidget === 'mountain' ? 'mountain' : widget.dataset.weatherWidget === 'advice' ? 'advice' : 'compact';
      widget.innerHTML = weatherHTML(data, variant);
      widget.dataset.ready = 'true';
      widget.classList.remove('is-loading');
    });
  } catch (error) {
    widgets.forEach((widget) => {
      const variant = widget.dataset.weatherWidget === 'full' ? 'full' : widget.dataset.weatherWidget === 'mountain' ? 'mountain' : widget.dataset.weatherWidget === 'advice' ? 'advice' : 'compact';
      widget.innerHTML = weatherErrorHTML(error, variant);
      widget.dataset.ready = 'true';
      widget.classList.remove('is-loading');
    });
  }
}

