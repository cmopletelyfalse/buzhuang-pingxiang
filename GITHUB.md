# 上传到 GitHub 并上线

这个目录已经是 GitHub 可直接托管的项目结构：

```
index.html
serve.mjs
package.json
assets/
.github/workflows/ci.yml
Dockerfile
render.yaml
Procfile
DEPLOY.md
CREDITS.md
```

## 1. 在本地初始化并推送

在 `D:\deepseek\buzhuang-pingxiang` 目录执行：

```bash
git init
git add .
git commit -m "feat: 不装萍乡 VOL.02 上线版"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

如果使用 GitHub Desktop：Add local repository → 选择此目录 → Publish repository。

> 当前仓库已推送：<https://github.com/cmopletelyfalse/buzhuang-pingxiang>。本地没有安装 Git 时，仍可通过 GitHub 网页上传；已有仓库可直接在 GitHub 网页编辑或使用 GitHub Desktop。

## 2. 推荐上线方式：GitHub + Cloudflare Pages

当前已上线：**<https://buzhuang-pingxiang.pages.dev/>**。Cloudflare Pages 通过 `functions/api/weather.js` 运行天气代理，线上保留中国天气网城区实况和武功山景区预报；没有 Functions 的纯静态托管才回退到 Open-Meteo。

更新步骤：

```bash
cd cloudflare-pages
wrangler pages deploy public --project-name buzhuang-pingxiang --branch main
```

或在 Cloudflare Dashboard → Workers & Pages → `buzhuang-pingxiang` → Create deployment，上传 `cloudflare-pages/public`，Functions 目录为 `cloudflare-pages/functions`。

## 2b. 备选：Render Node 服务

GitHub Pages 只能托管静态文件；Cloudflare Pages 已通过 Functions 提供 `/api/weather`。如果不想用 Functions，也可以用 Render 部署 Node 服务。

1. 把仓库推到 GitHub。
2. 打开 <https://render.com>，新建 **Blueprint**。
3. 选择这个 GitHub 仓库，Render 会读取根目录的 `render.yaml`。
4. 应用配置，等待构建完成。
5. Render 会分配 `https://<service>.onrender.com` 域名；可再绑定自定义域名和 HTTPS。

`render.yaml` 内容：

```yaml
services:
  - type: web
    name: buzhuang-pingxiang
    env: node
    plan: free
    buildCommand: "npm install --omit=dev"
    startCommand: "npm start"
    healthCheckPath: /api/health
```

部署完成后检查：

- `/` 返回 200
- `/api/health` 返回 `{"ok":true,...}`
- `/api/weather` 能返回天气 JSON
- 手机端地图、路线逐站、收藏与导出正常

## 3. 备选：Docker / Railway / VPS

- Docker：`docker build -t buzhuang-pingxiang .`，再 `docker run -p 8080:8080 ...`
- Railway：读取 `Procfile`，Start Command 为 `node serve.mjs`
- VPS + Nginx：`node serve.mjs` 监听 127.0.0.1:4173，Nginx 反向代理，详见 `DEPLOY.md`

## 4. 只部署到 GitHub Pages（不推荐作为正式站）

如果只想把页面放到 GitHub Pages：

1. Settings → Pages → Build and deployment → Source 选 `GitHub Actions`。
2. 上传 `index.html`、`assets/` 作为静态站点。
3. 注意：GitHub Pages 没有 Functions，`/api/weather` 不存在，天气会回退到 Open-Meteo；Cloudflare Pages 已带 Functions，不受此限制。

正式上线建议用 Cloudflare Pages（含 `functions/api/weather.js`）或 Render/自有 Node 服务器，保留中国天气网代理。

## 5. 仓库建议设置

- Description：`不装萍乡 · 江西萍乡独立旅行指南 VOL.02`
- Topics：`pingxiang`、`jiangxi`、`travel-guide`、`wugongshan`、`leaflet`
- 开启 Issues，方便收集纠错
- 不要提交 `release/`、`.env`、node_modules；`.gitignore` 已处理
- 图片与 Trip.com 笔记的授权说明见 `CREDITS.md`

## 6. 上线前检查

- [ ] 天气 `/api/weather` 正常
- [ ] 地图瓦片能加载（当前 OSM 仅适合低流量原型）
- [ ] 手机端地图、筛选、详情、路线预演、收藏、导出正常
- [ ] 所有图片与笔记授权已确认，或已替换为自有素材
- [ ] 自定义域名与 HTTPS 已配置
- [ ] 在中国大陆服务器运营时，确认地图底图合规与备案要求
