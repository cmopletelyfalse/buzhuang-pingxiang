/* Cloudflare Pages Function: /api/weather
   把 serve.mjs 里的中国天气网代理搬到 Pages Functions。
   这样纯静态托管也能保留城区实况 + 武功山景区预报。 */

const WEATHER_PAGE = 'https://www.weather.com.cn/weather/101240901.shtml';
const WEATHER_FEED = 'https://d1.weather.com.cn/sk_2d/101240901.html';
const WUGONGSHAN_PAGE = 'https://www.weather.com.cn/weather1d/10124090502A.shtml';
const WEATHER_TTL = 5 * 60 * 1000;

let weatherCache = null;
let weatherCachedAt = 0;

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

async function fetchText(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const upstream = await fetch(url, { ...options, signal: controller.signal });
    if (!upstream.ok) throw new Error(`天气源返回 ${upstream.status}`);
    return await upstream.text();
  } finally {
    clearTimeout(timer);
  }
}

async function getMountainForecast() {
  const text = await fetchText(WUGONGSHAN_PAGE, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; BuzhuangPingxiang/1.0)',
      Accept: 'text/html,application/xhtml+xml',
      Referer: 'https://www.weather.com.cn/',
    },
  });
  const hidden = text.match(/id="hidden_title" value="([^"]+)"/);
  const updated = text.match(/id="update_time" value="([^"]+)"/);
  const dayBlock = text.match(/<h2>白天<\/h2>[\s\S]{0,700}?<p class="wea"[^>]*title="([^"]+)"[\s\S]{0,120}?<p class="tem">\s*<span>(\d+)<\/span>/);
  const nightBlock = text.match(/<h2>夜间<\/h2>[\s\S]{0,700}?<p class="wea"[^>]*title="([^"]+)"[\s\S]{0,120}?<p class="tem">\s*<span>(\d+)<\/span>/);
  const allTemps = [...text.matchAll(/<p class="tem">\s*<span>(\d+)<\/span>/g)].map((m) => Number(m[1]));
  if (!dayBlock && !allTemps.length) throw new Error('武功山天气格式异常');
  const high = dayBlock ? Number(dayBlock[2]) : Math.max(...allTemps);
  const low = nightBlock ? Number(nightBlock[2]) : Math.min(...allTemps);
  return {
    high,
    low,
    weatherDay: dayBlock?.[1] || hidden?.[1]?.match(/\s([^\s]+)\s\d+\/\d+°C/)?.[1] || '天气',
    weatherNight: nightBlock?.[1] || '',
    observedAt: hidden?.[1]?.trim() || '',
    updatedAt: updated?.[1] || '',
    source: '中国天气网 · 武功山国家级风景名胜区',
    sourceUrl: WUGONGSHAN_PAGE,
    note: '这是景区预报，不是金顶实况。山脊风力、能见度和体感温度可能与山下不同；上山前请结合气象预警与景区公告判断。',
    fetchedAt: new Date().toISOString(),
  };
}

async function getWeather() {
  if (weatherCache && Date.now() - weatherCachedAt < WEATHER_TTL) return weatherCache;

  let text = await fetchText(WEATHER_FEED, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; BuzhuangPingxiang/1.0)',
      Referer: WEATHER_PAGE,
      Accept: 'text/html,application/xhtml+xml',
    },
  });
  // The upstream feed is normally UTF-8; keep a defensive GBK path for legacy variants.
  if (!text.includes('dataSK')) {
    try {
      const response = await fetch(WEATHER_FEED, {
        headers: { 'User-Agent': 'Mozilla/5.0', Referer: WEATHER_PAGE },
        signal: AbortSignal.timeout(9000),
      });
      const bytes = new Uint8Array(await response.arrayBuffer());
      text = new TextDecoder('gbk').decode(bytes);
    } catch {
      /* keep the UTF-8 body */
    }
  }
  const match = text.match(/var\s+dataSK\s*=\s*(\{[\s\S]*\})\s*;?/);
  if (!match) throw new Error('天气源格式异常');

  const raw = JSON.parse(match[1]);
  const humidity = Number(String(raw.SD || '').replace('%', ''));
  const aqi = Number(raw.aqi);
  const result = {
    city: raw.cityname || '萍乡',
    temp: Number(raw.temp),
    feelsLike: raw.feelsLike ? Number(raw.feelsLike) : null,
    weather: raw.weather || '天气',
    conditionCode: raw.weathercode || '',
    humidity: Number.isFinite(humidity) ? humidity : null,
    windDirection: raw.WD || '',
    windLevel: raw.WS || '',
    windSpeed: raw.wse || '',
    aqi: Number.isFinite(aqi) ? aqi : null,
    observedAt: [raw.date, raw.time].filter(Boolean).join(' '),
    source: '中国天气网',
    sourceUrl: WEATHER_PAGE,
    fetchedAt: new Date().toISOString(),
  };
  try {
    result.mountain = await getMountainForecast();
  } catch {
    result.mountain = null;
  }
  weatherCache = result;
  weatherCachedAt = Date.now();
  return result;
}

export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    if (url.searchParams.get('refresh') === '1') weatherCache = null;
    return json(await getWeather());
  } catch (error) {
    return json({ error: error?.message || '天气暂不可用' }, 502);
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: { 'access-control-allow-methods': 'GET, OPTIONS', 'access-control-allow-origin': '*' },
  });
}
