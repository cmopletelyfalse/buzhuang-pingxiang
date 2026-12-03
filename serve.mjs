import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)));
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || '0.0.0.0';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};

/* ---------------------------------------------------------
   实时天气代理
   中国天气网的城市实况接口不返回 CORS 头，且使用 GBK 编码，
   因此由本地服务代理、解码、缓存。前端只拿标准化 JSON。
   --------------------------------------------------------- */

const WEATHER_PAGE = 'https://www.weather.com.cn/weather/101240901.shtml';
const WEATHER_FEED = 'https://d1.weather.com.cn/sk_2d/101240901.html';
const WUGONGSHAN_PAGE = 'https://www.weather.com.cn/weather1d/10124090502A.shtml';
let weatherCache = null;
let weatherCachedAt = 0;
const WEATHER_TTL = 5 * 60 * 1000;

async function getMountainForecast() {
  const upstream = await fetch(WUGONGSHAN_PAGE, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; BuzhuangPingxiang/1.0)',
      Accept: 'text/html,application/xhtml+xml',
      Referer: 'https://www.weather.com.cn/',
    },
    signal: AbortSignal.timeout(9000),
  });
  if (!upstream.ok) throw new Error(`武功山天气页返回 ${upstream.status}`);
  const buffer = Buffer.from(await upstream.arrayBuffer());
  const text = new TextDecoder('utf-8').decode(buffer);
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

  const upstream = await fetch(WEATHER_FEED, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; BuzhuangPingxiang/1.0)',
      Referer: WEATHER_PAGE,
      Accept: 'text/html,application/xhtml+xml',
    },
    signal: AbortSignal.timeout(9000),
  });
  if (!upstream.ok) throw new Error(`天气源返回 ${upstream.status}`);

  const buffer = Buffer.from(await upstream.arrayBuffer());
  // The upstream feed is served without a charset; its body is UTF-8.
  // Keep a GBK fallback for the documented legacy variant.
  let text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  if (!text.includes('dataSK')) text = new TextDecoder('gbk').decode(buffer);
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

function json(response, status, payload) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  response.end(JSON.stringify(payload));
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || '/', `http://${request.headers.host || host}`);
    let pathname = decodeURIComponent(url.pathname);

    if (pathname === '/api/health') {
      json(response, 200, { ok: true, service: 'buzhuang-pingxiang', uptime: Math.round(process.uptime()) });
      return;
    }

    if (pathname === '/api/weather') {
      if (url.searchParams.get('refresh') === '1') weatherCache = null;
      try {
        json(response, 200, await getWeather());
      } catch (error) {
        json(response, 502, { error: '中国天气网暂时不可用，请稍后重试。', detail: error.message });
      }
      return;
    }

    if (pathname === '/') pathname = '/index.html';
    const filePath = resolve(root, `.${pathname}`);

    // Prevent path traversal outside the project directory.
    if (filePath !== root && !filePath.startsWith(root + sep)) {
      response.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Forbidden');
      return;
    }

    const info = await stat(filePath).catch(() => null);
    if (!info || !info.isFile()) {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }

    const data = await readFile(filePath);
    response.writeHead(200, {
      'content-type': mime[extname(filePath).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-cache',
      'x-content-type-options': 'nosniff',
    });
    response.end(data);
  } catch (error) {
    response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    response.end(`Server error: ${error.message}`);
  }
});

server.listen(port, host, () => {
  console.log(`不装萍乡 server listening on http://${host}:${port}`);
  console.log('Press Ctrl+C to stop.');
});



