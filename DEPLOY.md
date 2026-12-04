# 寻味萍乡 · 部署说明

这是「寻味萍乡」VOL.02 的可部署包。站点是纯静态前端 + 一个零依赖 Node 服务：

- `index.html`、`assets/`：页面、样式、脚本、图片、字体、Leaflet/OSM 底图库。
- `serve.mjs`：静态文件服务 + `/api/weather` 天气代理 + `/api/health` 健康检查。
- `package.json`：无第三方依赖，`npm start` 即启动。
- `Dockerfile` / `render.yaml` / `Procfile`：常见部署平台的入口配置。

## 1. 本地运行

要求：Node.js 18 或以上（推荐 22）。

```bash
node serve.mjs
# 或
npm start
```

打开 <http://localhost:4173>。

Windows 也可以双击 `start.cmd`。

默认监听 `HOST=0.0.0.0`、`PORT=4173`。部署到容器/云平台时，平台通常会注入 `PORT`，服务会自动使用。

## 2. 环境变量

| 变量 | 默认值 | 说明 |
|---|---|---|
| `PORT` | `4173` | 监听端口；云平台一般自动注入 |
| `HOST` | `0.0.0.0` | 监听地址；本地只想本机访问可设 `127.0.0.1` |
| `NODE_ENV` | 未设置 | Docker 中设为 `production` |

## 3. Docker 部署

```bash
docker build -t buzhuang-pingxiang:1.0.0 .
docker run -d --name buzhuang-pingxiang -p 8080:8080 buzhuang-pingxiang:1.0.0
```

打开 <http://localhost:8080>。

容器内固定 `PORT=8080`、`HOST=0.0.0.0`。健康检查地址：`/api/health`。

## 4. Render / Railway / Fly.io / VPS

### Render

仓库根目录已包含 `render.yaml`。在 Render 新建 Blueprint 或 Web Service：

- Environment：Node
- Build Command：`npm install --omit=dev`（或留空）
- Start Command：`npm start` 或 `node serve.mjs`
- Health Check Path：`/api/health`

### Railway / Heroku 类平台

平台会读取 `Procfile`：

```
web: node serve.mjs
```

设置 `PORT` 由平台注入即可。

### 普通 VPS + Nginx

1. 上传整个目录到 `/var/www/buzhuang-pingxiang`。
2. 用 systemd 或 pm2 常驻：

```bash
PORT=4173 HOST=127.0.0.1 node /var/www/buzhuang-pingxiang/serve.mjs
```

3. Nginx 反向代理：

```nginx
server {
  listen 80;
  server_name example.com;

  location / {
    proxy_pass http://127.0.0.1:4173;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }
}
```

生产环境请配置 HTTPS（Certbot 等）。

## 5. 纯静态托管说明

可以只上传 `index.html` 和 `assets/` 到 Netlify/Vercel/GitHub Pages/对象存储，但：

- `/api/weather` 不存在，天气组件会显示“天气暂不可用”，其他页面正常。
- 若要保留真实天气，必须部署 `serve.mjs`（Node 服务）或把天气代理改写成同等的 Serverless Function。
- 站内使用 hash 路由，静态托管不需要重写规则。

## 6. 上线前必须处理

1. **地图合规**：当前原型使用 OpenStreetMap 瓦片，仅适合低流量原型；中国大陆正式运营建议替换为高德/腾讯等有资质、稳定的底图服务，并遵守其许可与审图要求。
2. **图片与笔记授权**：`assets/img/trip/` 内照片及页面中的 Trip.com 用户笔记为公开内容，仅作原型示意；正式上线前需取得作者授权或替换为自有拍摄/采访。
3. **动态信息**：景区开放、索道、交通班次未接实时接口；页面已明确标注，上线后如需展示实时状态，请接入官方数据源并保留更新时间与来源。
4. **天气上游**：`/api/weather` 依赖中国天气网页面，可能限流或改版；建议加监控与降级提示，不要在前端伪造数值。
5. **隐私与统计**：当前不使用 Cookie、不做用户追踪；若接入统计/账号，需要补隐私政策与数据删除入口。
6. **HTTPS 与域名**：正式域名、证书、备案（如在中国大陆服务器）按实际部署环境处理。

## 7. 健康检查

```bash
curl http://localhost:4173/api/health
# {"ok":true,"service":"buzhuang-pingxiang","uptime":...}
```

天气接口：

```bash
curl http://localhost:4173/api/weather
```

## 8. 目录结构

```
index.html
serve.mjs
package.json
Dockerfile
render.yaml
Procfile
start.cmd
README.md
CREDITS.md
assets/
  css/  js/  img/  fonts/  vendor/  map/
```
