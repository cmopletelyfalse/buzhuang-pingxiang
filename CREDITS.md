# 图片、字体与资料来源

本项目为演示原型。站内实景照片来自 Wikimedia Commons；食物与部分环境照片为示意图，已在图注中注明。

## 实景照片

| 用途 | 原始文件 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| 武功山山野 | Wugongshan.jpg / Wugongshan2.jpg | eldridge | CC0 | https://commons.wikimedia.org/wiki/File:Wugongshan.jpg |
| 武功山草甸 | Wugongshan3.jpg | Aneun_9 | CC0 | https://commons.wikimedia.org/wiki/File:Wugongshan3.jpg |
| 武功山山脊 | Wugongshan 8350.jpg | Doctoroftcm | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Wugongshan_8350.jpg |
| 武功山遗址环境 | Wugongshan jisi yizhi 8424.jpg | Doctoroftcm | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Wugongshan_jisi_yizhi_8424.jpg |
| 武功山全景 | Pingxiang Wugongshan banner1.jpg | Dcpeets | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Pingxiang_Wugongshan_banner1.jpg |
| 安源镇与纪念馆 | Pingxiang Anyuan 2018.07.01 系列 | Zhangzhugang | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Pingxiang_Anyuan_2018.07.01_09-34-18.jpg |
| 萍乡铁路夜景 | 201609 Z99 passes Pingxiang Station.jpg | MNXANL | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:201609_Z99_passes_Pingxiang_Station.jpg |
| 萍乡站 | Pingxiang Railway Station.jpg | AdeZoet | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Pingxiang_Railway_Station.jpg |
| 萍乡市区街景 | Pingxiang, JX, PRC.jpg | Chinaculturefriend | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Pingxiang,_JX,_PRC.jpg |
| 山野环境（黑白处理） | Shangli, Pingxiang, Jiangxi, China - panoramio.jpg | Ethan Lee | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Shangli,_Pingxiang,_Jiangxi,_China_-_panoramio.jpg |

## 食物与场景示意

| 用途 | 原始文件 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| 小炒肉示意 | Hunan cuisine, fried pork with pepper.jpg | Huangdan2060 | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Hunan_cuisine,_fried_pork_with_pepper.jpg |
| 辣椒炒肉示意 | Lajiao Chaorou at Xiangzhongyuan Hunan Cuisine | N509FZ | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Lajiao_Chaorou_at_Xiangzhongyuan_Hunan_Cuisine,_Beijing_(20240131171227).jpg |
| 鸭肴示意 | Stewed Duck in Beer, Jiangxi cuisine.jpg | Sherbet | CC BY 2.5 | https://commons.wikimedia.org/wiki/File:Stewed_Duck_in_Beer,_Jiangxi_cuisine.jpg |
| 炒粉示意 | Stir-fried rice noodles in Nanchang | N509FZ | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Stir-fried_rice_noodles_in_Nanchang_(20190619175008).jpg |
| 早餐粉面示意 | Breakfast noodles in Haikou - 01.jpg | Anna Frodesiak | CC0 | https://commons.wikimedia.org/wiki/File:Breakfast_noodles_in_Haikou_-_01.jpg |
| 辣味菜品示意 | Chinese food in Hunan.jpg | CHENG SHIYI | CC0 | https://commons.wikimedia.org/wiki/File:Chinese_food_in_Hunan.jpg |
| 辣椒市场场景 | 辣椒玻璃甕與醃菜玻璃甕 | Junyu-K | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:20240809_%E4%B8%80%E5%AE%B6%E6%B9%96%E5%8D%97%E6%96%99%E7%90%86%E9%A4%90%E5%BB%B3%E9%96%80%E5%8F%A3%E5%8F%B3%E5%81%B4%E7%9A%84%E8%BE%A3%E6%A4%92%E7%8E%BB%E7%92%83%E7%94%95%E8%88%87%E9%86%83%E8%8F%9C%E7%8E%BB%E7%92%83%E7%94%95.jpg |

> CC BY-SA 素材的再分发需保留署名，并以相同方式共享。图片仅作为环境/菜品示意时，已在站内对应图注中标明，不代表特定店铺或点位实拍。


## 地图与天气服务

- **Leaflet** 1.9.4 — BSD-2-Clause，本地文件位于 `assets/vendor/leaflet/`。https://leafletjs.com/
- **Leaflet.markercluster** 1.5.3 — MIT，本地文件位于 `assets/vendor/markercluster/`。https://github.com/Leaflet/Leaflet.markercluster
- **OpenStreetMap 底图** — 地图数据 © OpenStreetMap contributors，ODbL；瓦片服务 `tile.openstreetmap.de`。https://www.openstreetmap.org/copyright
- **实时天气（城区）** — 中国天气网萍乡实况，经 `serve.mjs` 服务端代理、解码与 5 分钟缓存。https://www.weather.com.cn/weather/101240901.shtml
- **武功山景区预报** — 中国天气网武功山国家级风景名胜区页面，单独抓取并标注“景区预报、非山顶实况”。https://www.weather.com.cn/weather1d/10124090502A.shtml

> 地图点位经纬度为近似位置，仍以正式核验为准；真实底图只解决“地图是真实的”，不把未核验点位变成已核验。

## 字体

- **Noto Serif SC** — SIL Open Font License 1.1。
- 使用 Google Fonts 的文字子集功能生成，仅包含本站所需字符，文件位于 `assets/fonts/`。

## 事实与官方来源

详细核验简报见 `research/brief.md`，访问日期 2026-12-01。站内主要引用：

- 安源路矿工人运动纪念馆：http://www.ayjng.cn/
- 武功山风景名胜区官网：http://www.wugongshan.cn/ （通知公告：http://www.wugongshan.cn/user/notice.htm）
- 文化和旅游部 5A 数据页：https://sjfw.mct.gov.cn/site/dataservice/culdetails?curId=10&id=34936
- 中共中央党史和文献研究院：https://www.dswxyjy.org.cn/BIG5/n1/2022/0411/c437095-32396088.html
- 《人民周刊》：http://paper.people.com.cn/rmzk/html/2018-09/21/content_1883390.htm
- 《中国文物报》：http://www.zhongguowenwubao.com/portal/DigitPager/paperDetail/publishdate/2022-08-16/paperId/19281/id/99957
- 科普中国：https://cloud.kepuchina.cn/h5/detail?id=7110398511450140672
- 萍乡市人民政府：https://www.pingxiang.gov.cn/
- 中国天气网（萍乡）：https://www.weather.com.cn/weather/101240901.shtml
- 中国天气网（武功山）：https://www.weather.com.cn/weather1d/10124090502A.shtml
- 12306：https://www.12306.cn/


## 点位坐标来源

- 已修正为 WGS-84 近似坐标，主要依据：OpenStreetMap（Photon 搜索）、360 地图 POI、Bigemap 公开坐标（GCJ-02 转 WGS-84）。
- 每个点位详情中新增「位置说明」，标明坐标依据与精度边界。
- 片区类点位（老城早餐带、夜宵带）与无法公开核实的旧址（总平巷、煤矿办公大楼）明确标注「示意位置」，不冒充精确导航坐标。


## 到访信息与路线时间

- 开放时间、门票、入口与公交信息来自：萍乡市文旅局景区页（pxwly.cn）、安源路矿工人运动纪念馆公开信息、萍乡博物馆、江西手机报孽龙洞售票公告（2026-04-07）。
- 路线中“上站 X km / Y 分钟”为 OpenStreetMap 路网路径规划结果（routing.openstreetmap.de），不是实时路况；索道、景交与步行时间另标。
- 到访信息核验日期：2026-12-01。景区为动态信息，出发前仍需复核官方公告。


## 真实笔记与网络照片（VOL.02 原型）

- 旅行者笔记与点评来自 Trip.com 公开页面，仅摘录与行程相关的短段，并附原文链接；正式上线前需取得作者授权或替换为自有采访。
  - 武功山金顶：https://tw.trip.com/moments/detail/yichun-743-153823062/
  - 武功山带娃路线：https://tw.trip.com/moments/detail/luxi-1445977-140824286/
  - 安源纪念馆：https://tw.trip.com/moments/detail/anfu-2376-142584233/
  - 孽龙洞：https://tw.trip.com/moments/detail/luxi-1445977-150839557/
  - 黄矮·生态食府（滨河萍乡地标店）：https://you.ctrip.com/food/pingxiang714/16311926.html
- 第三轮图片审查后，删除无关的卡通、度假泳池、错误峡谷图片；武功山、安源改用 Wikimedia Commons/官方资料图；南正街、孽龙洞、游客中心、餐厅、萍乡北站、龙山村改用可核对的公开报道/平台图片（凤凰网、新华网、中国江西网、携程、百度百科、Trip.com），图注均标“授权待确认”。仍无可靠图的点位显示“待补图”。


## 核验补丁（2026-12-03 第二轮）

- 武功山门票 70 元/人；中庵索道上行 65 / 下行 50 元，金顶索道上行 35 / 下行 25 元；转运车免费。索道 4–10 月 8:20–17:10、11–3 月 8:30–16:30；景区运营 6:00–0:30。来源：江西文旅一卡通 2026 年 10 月公开攻略（sohu），出发前仍以景区官方公告为准。
- 武功山接驳：萍乡北站直达大巴 7:30–17:10，票价 27 元，约 70 分钟；萍乡站直达车 6:40–17:20，票价 22 元，约 70 分钟；自驾停车白天 10 元、过夜 20 元。同上来源。
- 萍乡博物馆冬季：周二至周日 09:00–16:30（16:00 停止入馆），周一闭馆（法定节假日除外）；夏季以馆方公告为准。免费；地址滨河东路 376 号；咨询 0799-7115595 / 0799-6832694。来源：Trip.com 景点页与馆方公开信息，2026-12-03 核对。
- 新增点位来源：莲花一枝枪纪念馆（pxwly.cn id=419：周日休息，8:00–12:00、14:00–18:00，免费，解放街 148 号）；秋收起义烈士陵园（pxwly.cn id=418：08:00–18:00，免费，上埠镇山口岩村）。
- 新增餐厅点：黄矮·生态食府·江西小炒（滨河萍乡地标店），滨河西路 99 号，人均约 64 元；营业时间 11:00–14:00、17:00–20:00；17 路「滨河西路(江湾)」站步行约 1 分钟。来源：https://you.ctrip.com/food/pingxiang714/16311926.html（2026-12-03 查看）。仅按公开页面记录，未实地核验。
- 武功山 5A：2020 年 1 月文化和旅游部公告（gov.cn），与站内叙述一致。

## 使用边界

本站不是官方旅游发布平台。所有核验状态、评分与评价为界面演示，不构成真实体验或官方认证。正式上线前需完成实地核验、来源登记、图片复核、地图合规与内容审核。

## 第四轮补充（2026-12-04）

- 新增「寻声萍乡——花炮」主题图：上栗烟花活动实景，来源人民网公开报道（`http://m.people.cn/n4/2024/1002/c1491-21257647.html`），仅作主题氛围图，授权待确认；不是上栗县花炮文化博览园建筑照片。
- 新增上栗县花炮文化博览园点位，开放时间与地址来自携程公开页面（2026-12-04 查看），未实地核验；新增羊狮慕、润达国际购物中心、鹅湖公园为待核验/资料核验点位，坐标均为片区近似。
- 地图改为历史文化 / 自然户外 / 市民生活 / 餐饮消费四个图层；四大主题与地图共用 `data.js` 的点位数据。
- 「寻忆萍乡——工运」主题页使用安源路矿工人运动纪念馆官网（http://www.ayjng.cn/）和萍乡市文旅局安源纪念馆页面（http://www.pxwly.cn/show/pavilion/detail?id=2185&nodeId=2698）作为官方入口。

## 地图边界数据

- 萍乡市/区县行政边界：使用公开 GeoJSON（阿里云 DataV 行政区划数据）作为 Leaflet 叠加层，仅作位置参考，不用于测绘或导航。另参考用户提供的《萍乡市地图》（审图号：赣S(2022)015号）核对整体形状；扫描地图本身未直接作为地图瓦片使用。

## 三维地图与边界数据（第五轮）

- 三维地图引擎：Three.js（MIT License），本地文件在 `assets/vendor/three/`。
- 区县边界：用户提供的 QGIS DXF `寻味萍乡.dxf` 转出的 GeoJSON（`assets/map/pingxiang-dxf.geojson`），用于生成五区县立体模型；未使用手绘多边形替代真实边界。
- 边界仅用于可视化与点位定位参考，不用于测绘、导航或行政界线认定；正式发布前仍需核对相关审图与授权要求。
- 点位经纬度为现有数据中的 WGS84 近似坐标；`positionPrecision` 非精确点位用半透明底座标注，不伪装成精确入口。


## 卫星影像与道路地名（第六轮）

- 卫星影像：Sentinel-2 cloudless 2024，由 EOX IT Services GmbH 提供，含修改后的 Copernicus Sentinel 数据；许可 CC BY-NC-SA 4.0。影像按 Web Mercator 切片拼接、裁切到萍乡边界后作为三维区县顶部纹理，未称为实时画面。
- 道路地名：OpenStreetMap contributors，ODbL 1.0；使用 `tile.openstreetmap.de` 低流量瓦片生成透明标注层，随本地站点分发时保留署名。
- 高德地图 JS API 2.0 与天地图均需要 API Key / 安全密钥及相应授权、审图；本项目未获得 Key，因此没有调用其接口，也没有使用来源不明的商业瓦片。正式上线前应替换为已授权的中国大陆地图服务，并核对审图号。
