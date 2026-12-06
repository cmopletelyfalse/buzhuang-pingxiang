/* =========================================================
   寻味萍乡 · 内容数据层
   说明：所有内容与页面组件分离。当前为演示数据，接入真实
   数据库 / CMS 时，只需替换本文件的导出结构。
   ========================================================= */

export const site = {
  name: '寻味萍乡',
  latin: 'XUNWEI PINGXIANG',
  slogan: '不赶榜单，按自己的节奏逛萍乡。',
  subline: '上山看草甸，进安源看矿，晚上回城吃顿好的。',
  edition: '独立城市旅行指南 · VOL.02 文案修订稿',
  coords: '27.62°N / 113.85°E',
  demoNotice: '当前为演示版本。点位评分、游客评价、预算和核验状态均有演示内容，不代表真实走访或真实游客反馈。',
  dataNote: '我们宁愿留白，也不把猜测写成攻略。未接入的实时信息会明确标注「尚未接入」。',
};

export const nav = [
  { label: '首页', href: '#/' },
  { label: '探索地图', href: '#/explore' },
  { label: '旅行路线', href: '#/routes' },
  { label: '萍乡故事', href: '#/stories' },
  { label: '实用工具', href: '#/tools' },
];

export const layers = [
  { id: 'outdoor', index: '01', name: '户外与自然', full: '户外与自然景观', short: '山野', color: '#356a50', icon: 'mountain' },
  { id: 'history', index: '02', name: '工运与工业', full: '工运历史与工业遗产', short: '历史', color: '#97603c', icon: 'arch' },
  { id: 'food', index: '03', name: '地方与辣味', full: '地方美食与餐馆', short: '辣味', color: '#bf4530', icon: 'bowl' },
  { id: 'breakfast', index: '07', name: '早餐与市井', full: '早餐与市井', short: '早餐', color: '#a8733f', icon: 'bowl' },
  { id: 'city', index: '04', name: '城市漫步', full: '城市漫步', short: '城市', color: '#4b6372', icon: 'walk' },
  { id: 'niche', index: '05', name: '特色小众', full: '特色小众地点', short: '小众', color: '#78648d', icon: 'spark' },
  { id: 'facility', index: '06', name: '交通与设施', full: '交通与实用设施', short: '设施', color: '#6e6d61', icon: 'pin' },
];

export const statuses = {
  official: {
    id: 'official',
    label: '官方信息',
    tone: 'official',
    demo: true,
    description: '根据公开官方资料整理。正式版会记录来源链接和采集日期；当前原型没有与官方数据库实时连接。',
  },
  verified: {
    id: 'verified',
    label: '实地核验',
    tone: 'verified',
    demo: true,
    description: '编辑完成现场走访，并记录现场照片、到达方式、开放状态和核验日期后，才会使用此标记。本原型尚未进行真实走访。',
  },
  local: {
    id: 'local',
    label: '本地投稿',
    tone: 'local',
    demo: true,
    description: '由当地居民或长期居住者提供线索，尚未完成独立核验。页面会明确标注投稿状态。',
  },
  pending: {
    id: 'pending',
    label: '待核验',
    tone: 'pending',
    demo: true,
    description: '资料不足、开放状态不清楚或不同来源之间存在冲突时，标记为待核验。此类点位不进入推荐，也不作为行程依据。',
  },
};

export const sourceTypes = {
  official: { label: '官方资料', note: '依据公开官方资料整理。公告可能更新，出发前请查看最新信息。' },
  field: { label: '实地走访', note: '编辑完成现场走访后记录。当前原型尚未进行真实走访。' },
  local: { label: '本地投稿', note: '当地居民提供的线索，尚未经过独立核验。' },
  unverified: { label: '未核实', note: '目前找不到足够可靠的来源，暂不作为推荐依据。' },
};

export const openStatuses = {
  open: { label: '正常开放', tone: 'open', note: '根据公开信息或公共空间属性整理；出发前仍建议复核。' },
  reservation: { label: '需预约', tone: 'reservation', note: '需要提前预约，或先向管理方确认入场方式。' },
  closed: { label: '暂时关闭', tone: 'closed', note: '根据公告或管理要求，当前不对外开放。' },
  unknown: { label: '未知', tone: 'unknown', note: '本站未接入实时开放信息，请以景区或场馆当天公告为准。' },
};

export const positionPrecisions = {
  exact: { label: '精确入口', note: '坐标位于具体入口附近，仍建议按现场标识寻找。' },
  approx: { label: '近似位置', note: '坐标适合判断大致方位，不建议直接用于精确导航。' },
  area: { label: '区域示意', note: '仅表示一个片区或街区，不对应某个具体门牌。' },
};

export const ratingDimensions = {
  food: ['口味', '价格', '地方特色', '服务', '排队情况'],
  outdoor: ['风景', '难度', '安全', '补给', '路线清晰度'],
  history: ['历史价值', '讲解质量', '参观体验', '文化特色'],
  city: ['街区氛围', '步行体验', '地方特色', '舒适程度'],
  niche: ['独特性', '到达便利', '体验完整度', '安全'],
  facility: ['便利程度', '信息清晰', '衔接效率', '舒适程度'],
};

export const mapLayers = [
  {
    "id": "history",
    "index": "01",
    "name": "历史文化",
    "full": "历史文化与地方记忆",
    "short": "历史",
    "color": "#97603c",
    "note": "工运、花炮、博物馆与红色历史"
  },
  {
    "id": "nature",
    "index": "02",
    "name": "自然户外",
    "full": "自然户外与景区",
    "short": "自然",
    "color": "#356a50",
    "note": "山野、溶洞、跨市山岳与游客服务"
  },
  {
    "id": "civic",
    "index": "03",
    "name": "市民生活",
    "full": "市民生活与城市服务",
    "short": "生活",
    "color": "#4b6372",
    "note": "商场、公园、老街、广场与交通"
  },
  {
    "id": "food",
    "index": "04",
    "name": "餐饮消费",
    "full": "餐饮消费与市井味道",
    "short": "餐饮",
    "color": "#bf4530",
    "note": "早餐、餐馆、夜宵与地方菜"
  }
];

export const mapPointCategories = [
  { id: 'sound', label: '花炮民俗', short: '花炮', color: '#c6533b' },
  { id: 'taste', label: '辣味餐饮', short: '辣味', color: '#b33a2c' },
  { id: 'nature', label: '自然户外', short: '自然', color: '#3f6b50' },
  { id: 'memory', label: '工运历史', short: '工运', color: '#8a5a38' },
  { id: 'civic', label: '购物休憩', short: '休憩', color: '#4b6372' },
  { id: 'daily', label: '日常饮点', short: '日常', color: '#a8733f' },
];

export const getPointCategory = (point) => {
  if (!point) return 'taste';
  if (point.themeId === 'sound') return 'sound';
  if (point.themeId === 'memory') return 'memory';
  if (point.themeId === 'nature') return 'nature';
  if (point.mapLayer === 'civic') return 'civic';
  if (point.mapLayer === 'food') {
    if (point.layer === 'breakfast' || ['night-food-belt', 'lotus-blood-duck'].includes(point.id)) return 'daily';
    return 'taste';
  }
  if (point.mapLayer === 'history') return 'memory';
  return 'taste';
};

export const themes = [
  {
    "id": "sound",
    "index": "01",
    "name": "寻声萍乡",
    "subtitle": "花炮",
    "en": "SOUND / FIREWORKS",
    "tag": "SHANGLI FIREWORKS / 01",
    "accent": "#c45136",
    "mapLayer": "history",
    "image": "assets/img/shangli-fireworks.jpg",
    "imageAlt": "上栗夜空中的烟花与观看人群（人民网公开报道图）",
    "imageNote": "人民网公开报道图；上栗烟花活动，主题氛围图；授权待确认。",
    "title": "寻声萍乡：花炮文化",
    "intro": "上栗花炮是当地产业和民俗。博览园展示花炮历史、制作技艺和产业线索；展馆和燃放安排以现场公告为准。",
    "longIntro": "上栗县是花炮主产区之一。花炮制作涉及纸筒、装药、引线、封装等工序。博览园把历史、技艺和产业资料放在一起，适合作为了解花炮文化的入口。",
    "pointIds": [
      "shangli-fireworks-expo"
    ],
    "storyIds": [
      "fireworks-shangli"
    ],
    "routeIds": [],
    "officialLinks": []
  },
  {
    "id": "taste",
    "index": "02",
    "name": "寻味萍乡",
    "subtitle": "辣都",
    "en": "TASTE / SPICE",
    "tag": "LOCAL TASTE / 02",
    "accent": "#c8732b",
    "mapLayer": "food",
    "image": "assets/img/hero-food.jpg",
    "imageAlt": "铁锅中翻炒的青椒与肉片",
    "imageNote": "Wikimedia Commons 示意菜图；非当次实拍。",
    "title": "寻味萍乡：辣都饮食",
    "intro": "小炒肉、莲花血鸭、炒粉和早餐粉面是萍乡饮食的主要线索。按做法和吃法找店，具体营业情况以现场为准。",
    "longIntro": "萍乡饮食以辣味和地方菜为线索。小炒肉、莲花血鸭、炒粉和早餐粉面各有做法。主题页列出餐馆、早餐带和夜宵带，方便按位置安排。",
    "pointIds": [
      "huangai-ecofood",
      "night-food-belt",
      "breakfast-belt",
      "west-gate-breakfast",
      "station-breakfast",
      "lotus-blood-duck"
    ],
    "storyIds": [
      "pingxiang-stirfry",
      "food-three-ways"
    ],
    "routeIds": [
      "spice-night",
      "one-day-city"
    ],
    "officialLinks": []
  },
  {
    "id": "nature",
    "index": "03",
    "name": "寻色萍乡",
    "subtitle": "户外",
    "en": "COLOR / OUTDOORS",
    "tag": "WUGONG OUTDOORS / 03",
    "accent": "#3f6b50",
    "mapLayer": "nature",
    "image": "assets/img/wugongshan-ridge.jpg",
    "imageAlt": "武功山绿色高山草甸与山脊",
    "imageNote": "Wikimedia Commons 实景照片；非当次实拍。",
    "title": "寻色萍乡：自然户外",
    "intro": "武功山、孽龙洞和周边山岳是萍乡的主要户外地点。出发前核对天气、开放范围、交通和下撤条件。",
    "longIntro": "武功山的高山草甸、孽龙洞的地下空间、羊狮慕的跨市山岳和游客中心等服务节点都属于自然户外。不同地点的交通和风险不同，出发前分别核对。",
    "pointIds": [
      "wugongshan-summit",
      "wugongshan-meadow",
      "fayunjie",
      "longshan-village",
      "nielong-cave",
      "yangshimu",
      "wugongshan-visitor-center"
    ],
    "storyIds": [
      "wugong-weather",
      "wugong-safety"
    ],
    "routeIds": [
      "pingxiang-48h"
    ],
    "officialLinks": [
      {
        "label": "武功山风景名胜区官网",
        "url": "http://www.wugongshan.cn/",
        "note": "景区公告、索道与开放信息入口"
      }
    ]
  },
  {
    "id": "memory",
    "index": "04",
    "name": "寻忆萍乡",
    "subtitle": "工运",
    "en": "MEMORY / LABOR HISTORY",
    "tag": "ANYUAN MEMORY / 04",
    "accent": "#8a3f34",
    "mapLayer": "history",
    "image": "assets/img/anyuan-memorial-official.jpg",
    "imageAlt": "安源路矿工人运动纪念馆（萍乡市文旅局公开资料图）",
    "imageNote": "萍乡市文旅局公开资料图；授权待确认。",
    "title": "寻忆萍乡：工运历史",
    "intro": "安源是萍乡工运历史的核心区域。纪念馆、矿区旧址、铁路和城市历史地点可以放在同一条线索里。",
    "longIntro": "安源因煤矿和铁路而形成工业城镇。纪念馆解释事件，矿区旧址提供空间线索，秋收起义广场和博物馆延伸城市历史。先看开放信息，再安排顺序。",
    "pointIds": [
      "anyuan-memorial",
      "zongpingxiang",
      "anyuan-club",
      "anyuan-office",
      "old-railway-station",
      "qiushou-square",
      "pingxiang-museum",
      "lianhua-one-gun",
      "qiushou-martyrs"
    ],
    "storyIds": [
      "anyuan-1922",
      "anyuan-industrial"
    ],
    "routeIds": [
      "anyuan-memory",
      "city-walk"
    ],
    "officialLinks": [
      {
        "label": "安源路矿工人运动纪念馆官网",
        "url": "http://www.ayjng.cn/",
        "note": "馆方公开信息与展览动态"
      },
      {
        "label": "萍乡市文旅 · 安源纪念馆",
        "url": "http://www.pxwly.cn/show/pavilion/detail?id=2185&nodeId=2698",
        "note": "萍乡市文旅局公开页面"
      }
    ]
  }
];

export const points = [
  {
    "id": "wugongshan-summit",
    "name": "武功山金顶",
    "en": "WUGONG SUMMIT",
    "layer": "nature",
    "status": "official",
    "sourceType": "official",
    "openStatus": "unknown",
    "positionPrecision": "approx",
    "pos": [
      1216.8,
      732.5
    ],
    "geo": [
      114.173204,
      27.455249
    ],
    "geoNote": "依据：武功山金顶世纪之碑公开坐标（GCJ-02 转 WGS-84，误差数米级）。",
    "access": {
      "station": {
        "km": 46.2,
        "min": 41
      },
      "north": {
        "km": 48.3,
        "min": 42
      },
      "note": "驾车至游客中心后，另加景交/索道约 90 分钟"
    },
    "visit": {
      "hours": "随景区开放；索道运营时间另查官方公告。",
      "ticket": "含在 70 元门票内；索道另计（中庵索道 65/50 元，金顶索道 35/25 元）。",
      "entrance": "游客中心换乘免费转运车至石鼓寺，再乘索道或步行上山。",
      "avoid": "雷雨、大风、大雾不上山；山上体感常低 5–8°C；别错过末班索道。",
      "source": "武功山/江西文旅一卡通 2026-10 公开攻略 + 官方景区页",
      "sourceUrl": "http://www.wugongshan.cn/user/notice.htm",
      "checked": "2026-12-03 核验公开资料"
    },
    "district": "芦溪县 · 武功山",
    "image": "assets/img/wugongshan-summit.jpg",
    "imageAlt": "武功山金顶草甸与山脊（Wikimedia Commons 实景）",
    "imageNote": "Wikimedia Commons 实景照片；非当次实拍。",
    "tagline": "海拔 1918.3 米。天气合适时，金顶山脊视野开阔；出发前先核对天气和景区开放信息。",
    "reason": "金顶是武功山主峰白鹤峰，海拔 1918.3 米。这里能看到开阔的山脊和高山草甸。山上天气变化快，风力也可能比山下大；安排游览时，建议把下山和返程时间一起考虑。",
    "duration": "山顶停留 1–2 小时；上下山与索道另计",
    "transport": "从萍乡市区前往武功山游客中心，再换乘景区交通或索道；班次与运营时间以景区官方公告为准。",
    "cost": "门票 70 元；索道按乘坐段数另计。",
    "crowd": [
      "第一次上武功山",
      "愿意按天气调整计划的人",
      "不执着于日出日落的慢行者"
    ],
    "fieldNote": "演示提示：山脊风大，体感温度可能低于城区。不要为了多拍几张照片压缩下山时间；遇到雷雨、大风或大雾，应按景区指引调整或取消行程。",
    "source": "文化和旅游部 5A 数据页、武功山景区官网（演示引用）",
    "sourceUrl": "http://www.wugongshan.cn/",
    "checked": "2026-11-20（演示）",
    "rating": null,
    "reviews": [],
    "notes": [
      {
        "source": "Trip.com 旅行笔记",
        "title": "凌晨四点的武功山金顶，风大得站不稳，可日出那下值了",
        "author": "Trip.com 用户",
        "date": "2026-12",
        "text": "凌晨四点的金顶，风大得站不稳，但日出那一下值得。山上天气变化快，出发前先看景区实况和天气预报。",
        "url": "https://tw.trip.com/moments/detail/yichun-743-153823062/",
        "kind": "笔记"
      }
    ],
    "mapLayer": "nature",
    "themeId": "nature",
    "mapTag": "金顶"
  },
  {
    "id": "wugongshan-meadow",
    "name": "高山草甸观景带",
    "en": "ALPINE MEADOW",
    "layer": "nature",
    "status": "official",
    "sourceType": "official",
    "openStatus": "unknown",
    "positionPrecision": "area",
    "pos": [
      1217.7,
      724
    ],
    "geo": [
      114.173637,
      27.460952
    ],
    "geoNote": "示意：金顶附近山脊草甸带，非单一观景点。",
    "access": {
      "station": {
        "km": 46.2,
        "min": 41
      },
      "north": {
        "km": 48.3,
        "min": 42
      },
      "note": "驾车至游客中心后，另加景交/索道约 90 分钟"
    },
    "district": "芦溪县 · 武功山",
    "image": "assets/img/wugongshan-ridge.jpg",
    "imageAlt": "武功山高山草甸与山脊（Wikimedia Commons 实景）",
    "imageNote": "Wikimedia Commons 实景照片；非当次实拍。",
    "tagline": "沿着山脊延伸的高山草甸，是武功山最有辨识度的景观之一。",
    "reason": "草甸沿山脊连续分布，视野开阔，适合沿开放步道慢慢走。游览时可以留意山势和天气变化；请按景区步道行走，不要为拍照离开步道或踩踏草坡。",
    "duration": "1–2 小时（不含上下山）",
    "transport": "随景区步道或索道系统抵达，具体开放段落以景区当日公告为准。",
    "cost": "包含在景区游览范围内，交通与索道费用另计，以官方为准。",
    "crowd": [
      "喜欢慢走和拍照",
      "不愿排队挤金顶",
      "有基础体力"
    ],
    "fieldNote": "演示提示：草甸生态恢复较慢，请勿踩踏围栏内的草坡。雨后土路容易湿滑，鞋底抓地力不足时应缩短行程。",
    "source": "景区公开资料（演示引用）",
    "sourceUrl": "http://www.wugongshan.cn/",
    "checked": "2026-11-20（演示）",
    "rating": null,
    "reviews": [],
    "notes": [
      {
        "source": "Trip.com 旅行笔记",
        "title": "武功山带娃一日游，两条路线实测报告",
        "author": "Trip.com 用户",
        "date": "2026-12",
        "text": "草甸核心区可以坐两段索道到达。山脊风大，孩子和老人要加防风外层；路线选错会非常累。",
        "url": "https://tw.trip.com/moments/detail/luxi-1445977-140824286/",
        "kind": "笔记"
      }
    ],
    "mapLayer": "nature",
    "themeId": "nature",
    "mapTag": "高山草甸"
  },
  {
    "id": "fayunjie",
    "name": "发云界（未开发区域）",
    "en": "FAYUN RIDGE",
    "layer": "nature",
    "status": "pending",
    "sourceType": "official",
    "openStatus": "closed",
    "positionPrecision": "approx",
    "pos": [
      1253.7,
      626.2
    ],
    "geo": [
      114.191165,
      27.527035
    ],
    "geoNote": "依据：OpenStreetMap「发云界」峰点。未开发区域，不作导航。",
    "access": {
      "station": {
        "km": 51.3,
        "min": 52
      },
      "north": {
        "km": 53.4,
        "min": 53
      },
      "note": ""
    },
    "district": "芦溪县 · 武功山",
    "image": "assets/img/wugongshan-camp.jpg",
    "imageAlt": "暮色中的武功山山脊与草甸",
    "imageNote": "山野环境示意图，非发云界当次实拍。",
    "tagline": "官方资料列为未开发区域，不提供穿越攻略。",
    "reason": "发云界属于武功山山地地理区域，但不在已开发游览区内。景区2021年公告明确禁止从非开发区域上山和组织穿越活动。本条只保留地理信息与安全提示，不作为到访或穿越路线推荐。",
    "duration": "不提供行程安排",
    "transport": "不提供进入方式。请勿依据本页规划穿越。",
    "cost": "不适用。",
    "crowd": [
      "仅作为地图认知，不建议前往"
    ],
    "fieldNote": "安全提示：官方公告明确禁止从非开发区域上山和组织穿越。未开发区域缺少稳定步道、补给和救援条件，请勿根据社交平台上的路线帖自行前往。",
    "source": "武功山景区官网 · 区块介绍与 2021-06-04 公告（演示引用）",
    "sourceUrl": "http://www.wugongshan.cn/user/notice.htm",
    "checked": "2026-12-01（资料核验，非实地）",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "nature",
    "themeId": "nature",
    "mapTag": "未开发区域"
  },
  {
    "id": "longshan-village",
    "name": "龙山村（未核实线索）",
    "en": "LONGSHAN VILLAGE",
    "layer": "nature",
    "status": "local",
    "sourceType": "local",
    "openStatus": "unknown",
    "positionPrecision": "approx",
    "pos": [
      1189.5,
      614.9
    ],
    "geo": [
      114.159878,
      27.534664
    ],
    "geoNote": "依据：OpenStreetMap「龙山村」。登山入口状态未核实。",
    "access": {
      "station": {
        "km": 49.2,
        "min": 47
      },
      "north": {
        "km": 51.3,
        "min": 48
      },
      "note": ""
    },
    "district": "芦溪县 · 龙山村",
    "image": "assets/img/trip/longshan-ridge.jpg",
    "imageAlt": "龙山村反穿路线山脊（Trip.com 用户笔记实拍）",
    "imageNote": "Trip.com 用户笔记实拍，非村口；授权待确认。",
    "tagline": "关于龙山村的登山线索尚未核实，不能据此规划进山路线。",
    "reason": "网络上有“从龙山村上山”的说法，但本站尚未找到官方资料证明这里是开放登山入口。因此只保留为待核实线索，不建议普通游客把它当作登山起点。",
    "duration": "不提供行程安排",
    "transport": "未核实。请不要仅凭短视频或旧帖前往。",
    "cost": "不适用。",
    "crowd": [
      "无。普通游客不建议按此线索进山"
    ],
    "fieldNote": "本地线索提示：村庄道路和居民场地不等于景区入口。入口许可、停车位置和下撤方案未核实前，请勿贸然进山，也不要占用村民院落和道路。",
    "source": "本地居民线索（演示），未获官方依据",
    "sourceUrl": "http://www.wugongshan.cn/user/notice.htm",
    "checked": "2026-12-01（仅资料检索）",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "nature",
    "themeId": "nature",
    "mapTag": "登山口"
  },
  {
    "id": "anyuan-memorial",
    "name": "安源路矿工人运动纪念馆",
    "en": "ANYUAN MEMORIAL",
    "layer": "history",
    "status": "official",
    "sourceType": "official",
    "openStatus": "open",
    "positionPrecision": "approx",
    "pos": [
      637.4,
      507.3
    ],
    "geo": [
      113.890713,
      27.607318
    ],
    "geoNote": "依据：360地图/高德 POI 转换 WGS-84，近似，非导航级。",
    "access": {
      "station": {
        "km": 9.7,
        "min": 10
      },
      "north": {
        "km": 13.4,
        "min": 12
      },
      "note": ""
    },
    "visit": {
      "hours": "周二至周日：夏季 09:00–17:30（17:00 停止入内）；冬季 09:00–17:00（16:30 停止入内）；周一闭馆。",
      "ticket": "免费。团体参观需提前 24 小时预约：0799-7101123。",
      "entrance": "安源区安源镇正街路。公交 3 路、19 路到“安源广场”站，下车步行可达。",
      "avoid": "周一闭馆。先看常设展，再走旧址",
      "source": "萍乡市文旅局景区页 / 安源纪念馆公开信息",
      "sourceUrl": "http://pxwly.cn/show/scenicspot/detail?id=238",
      "checked": "2026-12-01 核验公开资料"
    },
    "district": "安源区 · 安源镇",
    "image": "assets/img/anyuan-memorial-official.jpg",
    "imageAlt": "安源路矿工人运动纪念馆（萍乡市文旅局公开资料图）",
    "imageNote": "萍乡市文旅局公开资料图；正式上线前需确认授权。",
    "tagline": "从纪念馆的展陈入手，了解安源路矿工人运动及其工业背景。",
    "reason": "纪念馆适合用来建立对安源路矿工人运动的整体认识。先看常设展中的时间线、人物和事件，再结合周边矿区与铁路遗存理解安源的工业背景。",
    "duration": "90–120 分钟",
    "transport": "市区打车或公交前往安源镇；参观入口与预约方式以馆方官方公告为准。",
    "cost": "参观政策、预约方式和讲解服务以馆方公告为准。",
    "crowd": [
      "历史爱好者",
      "带孩子进行近代史学习",
      "雨天备选"
    ],
    "fieldNote": "演示提示：建议预留充足时间看展。展区和讲解安排可能调整，出发前请查看馆方信息；周边旧址是否开放要分别确认。",
    "source": "安源路矿工人运动纪念馆官网（演示引用）",
    "sourceUrl": "http://www.ayjng.cn/",
    "checked": "2026-11-18（演示）",
    "rating": null,
    "reviews": [],
    "notes": [
      {
        "source": "Trip.com 旅行笔记",
        "title": "原来这才是萍乡！在老厂房里找到最动人的红色记忆",
        "author": "Trip.com 用户",
        "date": "2026-12",
        "text": "红砖隧道和老厂房很出片，纪念馆建议预留 2–3 小时慢慢逛；老照片和实物比走马观花更有看头。",
        "url": "https://tw.trip.com/moments/detail/anfu-2376-142584233/",
        "kind": "笔记"
      }
    ],
    "mapLayer": "history",
    "themeId": "memory",
    "mapTag": "纪念馆"
  },
  {
    "id": "zongpingxiang",
    "name": "安源煤矿总平巷",
    "en": "ZONGPING ADIT",
    "layer": "history",
    "status": "official",
    "sourceType": "official",
    "openStatus": "unknown",
    "positionPrecision": "area",
    "pos": [
      643.1,
      509.3
    ],
    "geo": [
      113.8935,
      27.606
    ],
    "geoNote": "精确坐标未公开核实，按纪念馆东侧矿区示意放置。",
    "access": {
      "station": {
        "km": 10.1,
        "min": 10
      },
      "north": {
        "km": 13.8,
        "min": 12
      },
      "note": ""
    },
    "visit": {
      "hours": "矿区旧址，开放范围以现场标识为准。",
      "ticket": "外围免费；进入范围以现场管理为准。",
      "entrance": "安源镇安源煤矿矿区，纪念馆东北侧。",
      "avoid": "",
      "source": "官方资料整理（开放细节待现场核验）",
      "sourceUrl": "",
      "checked": "2026-12-01 资料核验"
    },
    "district": "安源区 · 安源镇",
    "image": "assets/img/anyuan-mine.jpg",
    "imageAlt": "安源矿区周边的工业与山地环境",
    "imageNote": "安源矿区环境实景，具体点位开放范围以现场标识为准。",
    "tagline": "总平巷是了解安源煤矿生产空间的一处历史线索。",
    "reason": "总平巷与安源煤矿的生产历史有关。站在旧址周边，可以结合矿区道路、办公建筑和铁路遗存，理解煤炭开采与运输如何组织起来。是否能够进入、可以参观到哪里，以现场管理为准。",
    "duration": "20–30 分钟（外观与周边）",
    "transport": "与纪念馆同片区，建议步行或短途打车串联。",
    "cost": "开放范围与是否可入内以现场管理为准，不设“必进”预期。",
    "crowd": [
      "工业遗产爱好者",
      "对近代技术史感兴趣的人"
    ],
    "fieldNote": "演示提示：工业遗产周边可能仍有生产、办公或封闭区域。不要翻越围挡、进入封闭巷道或尝试下井，参观范围以现场标识为准。",
    "source": "安源纪念馆与安源矿区公开资料（演示引用）",
    "sourceUrl": "http://www.ayjng.cn/",
    "checked": "2026-11-18（演示）",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "history",
    "themeId": "memory",
    "mapTag": "矿井"
  },
  {
    "id": "anyuan-club",
    "name": "安源工人俱乐部旧址",
    "en": "WORKERS CLUB",
    "layer": "history",
    "status": "official",
    "sourceType": "official",
    "openStatus": "open",
    "positionPrecision": "approx",
    "pos": [
      640.5,
      507.6
    ],
    "geo": [
      113.892253,
      27.607142
    ],
    "geoNote": "依据：OpenStreetMap「安源路矿工人俱乐部旧址」。",
    "access": {
      "station": {
        "km": 9.8,
        "min": 11
      },
      "north": {
        "km": 13.6,
        "min": 13
      },
      "note": ""
    },
    "visit": {
      "hours": "与纪念馆开放时间大致同步，以现场公告为准。",
      "ticket": "免费。",
      "entrance": "安源镇，纪念馆附近步行可达。",
      "avoid": "周边是居民与办公区，安静参观，不进入封闭房间。",
      "source": "官方资料整理（开放细节待现场核验）",
      "sourceUrl": "",
      "checked": "2026-12-01 资料核验"
    },
    "district": "安源区 · 安源镇",
    "image": "assets/img/anyuan-club.jpg",
    "imageAlt": "安源镇绿树与旧址建筑鸟瞰",
    "imageNote": "安源镇片区实景，非单一建筑内部。",
    "tagline": "工人俱乐部旧址，是了解安源工人组织活动的一处历史地点。",
    "reason": "俱乐部旧址与安源工人运动的组织活动有关。把它和纪念馆展陈放在一起看，更容易理解工人如何组织、宣传和表达诉求。参观时以现场开放范围为准。",
    "duration": "30–45 分钟",
    "transport": "安源镇内步行串联。",
    "cost": "以现场开放公告为准。",
    "crowd": [
      "近代史学习者",
      "建筑与城市史爱好者"
    ],
    "fieldNote": "演示提示：旧址空间和开放安排需要现场确认。团体参观前先联系管理方；周边如有居民或办公场所，请保持安静。",
    "source": "安源路矿工人运动纪念馆公开资料（演示引用）",
    "sourceUrl": "http://www.ayjng.cn/",
    "checked": "2026-11-18（演示）",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "history",
    "themeId": "memory",
    "mapTag": "旧址"
  },
  {
    "id": "anyuan-office",
    "name": "萍乡煤矿办公大楼旧址",
    "en": "COAL MINE OFFICE",
    "layer": "history",
    "status": "local",
    "sourceType": "local",
    "openStatus": "unknown",
    "positionPrecision": "area",
    "pos": [
      640,
      511.1
    ],
    "geo": [
      113.892,
      27.6048
    ],
    "geoNote": "旧址精确坐标待核验，按纪念馆片区示意放置。",
    "access": {
      "station": {
        "km": 9.9,
        "min": 10
      },
      "north": {
        "km": 13.7,
        "min": 12
      },
      "note": ""
    },
    "district": "安源区 · 安源镇",
    "image": "assets/img/anyuan-memorial.jpg",
    "imageAlt": "安源矿区历史建筑（Wikimedia Commons 实景）",
    "imageNote": "Wikimedia Commons 实景照片；用于矿区办公建筑环境示意。",
    "tagline": "这处旧址为了解萍乡煤矿的管理体系提供了线索。",
    "reason": "办公建筑可以帮助理解矿区的管理和生产组织。参观时可留意它与矿井、铁路及工人生活区之间的位置关系；建筑是否开放、目前如何使用，仍需现场核实。",
    "duration": "15–20 分钟（外观）",
    "transport": "安源镇内步行。",
    "cost": "是否开放入内未核实。",
    "crowd": [
      "建筑摄影",
      "工业遗产研究者"
    ],
    "fieldNote": "本地投稿提示：建筑可能仍在使用或处于修缮状态。拍摄前确认边界，不要进入办公场所，也不要打扰居民。",
    "source": "本地线索（演示），尚未实地核验",
    "sourceUrl": "",
    "checked": "尚未核验",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "history",
    "themeId": "memory",
    "mapTag": "工业遗产"
  },
  {
    "id": "old-railway-station",
    "name": "萍乡老火车站",
    "en": "OLD RAILWAY STATION",
    "layer": "history",
    "status": "local",
    "sourceType": "local",
    "openStatus": "open",
    "positionPrecision": "exact",
    "pos": [
      525,
      443.7
    ],
    "geo": [
      113.835958,
      27.650311
    ],
    "geoNote": "与萍乡站同址；依据 OpenStreetMap 萍乡站。",
    "access": {
      "station": {
        "km": 0,
        "min": 0
      },
      "north": {
        "km": 6.7,
        "min": 7
      },
      "note": ""
    },
    "district": "安源区 · 站前",
    "image": "assets/img/railway-night.jpg",
    "imageAlt": "夜色中驶过萍乡站的列车",
    "imageNote": "萍乡铁路夜景实景。",
    "tagline": "萍乡铁路与煤炭外运、近代城市发展密切相关。",
    "reason": "萍乡的近代城市发展与铁路运输密切相关。今天的车站已不同于早期站场，但铁路仍是理解城市交通和工业历史的一条线索。适合在城市漫步时顺路了解。",
    "duration": "15–20 分钟",
    "transport": "市区步行或公交至萍乡站站前广场。",
    "cost": "免费公共空间；乘车费用另计。",
    "crowd": [
      "铁路迷",
      "城市观察者",
      "候车时间的顺路停留"
    ],
    "fieldNote": "本地投稿提示：站前公共区域可以正常通行，但拍摄列车和行人时要注意安全、尊重他人；不要进入铁路线路及封闭区域。",
    "source": "本地线索（演示），尚未实地核验",
    "sourceUrl": "",
    "checked": "尚未核验",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "history",
    "themeId": "memory",
    "mapTag": "铁路"
  },
  {
    "id": "nanzheng-street",
    "name": "南正街老城",
    "en": "NANZHENG STREET",
    "layer": "city",
    "status": "local",
    "sourceType": "local",
    "openStatus": "open",
    "positionPrecision": "area",
    "pos": [
      551.5,
      483
    ],
    "geo": [
      113.848856,
      27.623778
    ],
    "geoNote": "依据：南正街沿线酒店 POI 换算；街区示意位置。",
    "access": {
      "station": {
        "km": 3.4,
        "min": 4
      },
      "north": {
        "km": 9,
        "min": 10
      },
      "note": ""
    },
    "visit": {
      "hours": "街区全天开放；店铺营业时间各异。",
      "ticket": "免费。",
      "entrance": "安源区老城，南正街与西门一带；建议步行进入。",
      "avoid": "",
      "source": "编辑部公开资料整理（未实地走访）",
      "sourceUrl": "",
      "checked": "2026-12-03 资料核验（未实地走访）"
    },
    "district": "安源区 · 老城",
    "image": "assets/img/trip/nanzheng-event.jpg",
    "imageAlt": "南正街路演活动现场（凤凰网公开报道图）",
    "imageNote": "凤凰网公开报道图（2026-02-03），非街景空镜；授权待确认。",
    "tagline": "更新后的南正街，仍保留着老城区街巷的尺度和走向。",
    "reason": "南正街经过改造更新，主街和周边巷道能看到老城区的街巷尺度与变化。这里更适合随意走走、吃饭或短暂停留，不必按古镇景区的期待来安排。",
    "duration": "40–60 分钟",
    "transport": "市区步行，建议与秋收起义广场、老火车站串成一条线。",
    "cost": "免费步行；消费自理。",
    "crowd": [
      "城市漫步",
      "街拍",
      "想看看本地日常的人"
    ],
    "fieldNote": "演示状态：本条目标记仅用于展示核验机制，当前原型没有完成真实走访。正式上线前，需补充现场照片、实际到达方式和核验日期。",
    "source": "编辑部公开资料整理（未实地走访）",
    "sourceUrl": "",
    "checked": "2026-12-03 资料核验（未实地走访）",
    "rating": null,
    "reviews": [],
    "notes": [
      {
        "source": "Trip.com 旅行笔记",
        "title": "萍乡旅游，除了武功山还有这些地方",
        "author": "Trip.com 用户",
        "date": "2026-12",
        "text": "南正街可以体会古建风采；萍乡博物馆适合了解地方历史；秋收起义广场适合顺路看看。",
        "url": "https://tw.trip.com/moments/poi-pingxiang-nanzheng-street-historical-and-cultural-street-148685782",
        "kind": "笔记"
      }
    ],
    "mapLayer": "civic",
    "themeId": null,
    "mapTag": "老街"
  },
  {
    "id": "qiushou-square",
    "name": "秋收起义广场",
    "en": "AUTUMN HARVEST SQUARE",
    "layer": "city",
    "status": "official",
    "sourceType": "official",
    "openStatus": "open",
    "positionPrecision": "exact",
    "pos": [
      551.5,
      444.1
    ],
    "geo": [
      113.848837,
      27.650042
    ],
    "geoNote": "依据：OpenStreetMap 秋收起义广场。",
    "access": {
      "station": {
        "km": 1.9,
        "min": 3
      },
      "north": {
        "km": 6,
        "min": 7
      },
      "note": ""
    },
    "visit": {
      "hours": "广场全天开放；夜间照明与人流以现场为准。",
      "ticket": "免费。",
      "entrance": "安源区建设中路；4 路、7 路等市区公交可达。",
      "avoid": "不要攀爬纪念碑；夜间保管好随身物品。",
      "source": "萍乡市文旅局景区页",
      "sourceUrl": "http://pxwly.cn/show/scenicspot/detail?id=272",
      "checked": "2026-12-01 核验公开资料"
    },
    "district": "安源区 · 城北",
    "image": "assets/img/pingxiang-city.jpg",
    "imageAlt": "萍乡市区街景与城市建筑",
    "imageNote": "萍乡市区环境实景，非广场当次实拍。",
    "tagline": "适合在城市行程中短暂停留的公共广场。",
    "reason": "广场是城市公共生活的一部分。若行程经过城北，可以在这里歇脚，观察广场空间如何被不同年龄的人使用。大型活动期间请留意人流和现场管理。",
    "duration": "20–30 分钟",
    "transport": "市区步行或公交。",
    "cost": "免费公共空间。",
    "crowd": [
      "城市观察",
      "傍晚散步",
      "行程之间的缓冲"
    ],
    "fieldNote": "演示提示：活动期间注意随身物品。",
    "source": "公开城市信息（演示引用）",
    "sourceUrl": "https://www.pingxiang.gov.cn/",
    "checked": "2026-11-15（演示）",
    "rating": null,
    "reviews": [],
    "notes": [
      {
        "source": "Trip.com 旅行笔记",
        "title": "萍乡旅游，除了武功山还有这些地方",
        "author": "Trip.com 用户",
        "date": "2026-12",
        "text": "秋收起义广场适合作为城区行程的一站，顺路了解相关历史；广场本身也是市民日常活动的公共空间。",
        "url": "https://tw.trip.com/moments/poi-pingxiang-nanzheng-street-historical-and-cultural-street-148685782",
        "kind": "笔记"
      }
    ],
    "mapLayer": "history",
    "themeId": "memory",
    "mapTag": "广场"
  },
  {
    "id": "pingxiang-museum",
    "name": "萍乡市博物馆",
    "en": "PINGXIANG MUSEUM",
    "layer": "city",
    "status": "official",
    "sourceType": "official",
    "openStatus": "open",
    "positionPrecision": "exact",
    "pos": [
      562.4,
      452.7
    ],
    "geo": [
      113.854193,
      27.644209
    ],
    "geoNote": "依据：OpenStreetMap 萍乡博物馆。",
    "access": {
      "station": {
        "km": 2.3,
        "min": 3
      },
      "north": {
        "km": 7,
        "min": 7
      },
      "note": ""
    },
    "visit": {
      "hours": "冬季：周二至周日 09:00–16:30（16:00 停止入馆），周一闭馆（法定节假日除外）；夏季开放时间以馆方公告为准。",
      "ticket": "免费。咨询：0799-7115595 / 0799-6832694。",
      "entrance": "安源区滨河东路 376 号。市区打车或公交前往，具体线路以实时导航为准。",
      "avoid": "周一闭馆；法定节假日开放安排另查官方公告。",
      "source": "萍乡博物馆公开信息 / 携程景点页",
      "sourceUrl": "http://pxwly.cn/show/scenicspot/detail?id=276",
      "checked": "2026-12-03 核验官方公开信息"
    },
    "district": "安源区 · 城北",
    "image": "assets/img/trip/museum.webp",
    "imageAlt": "萍乡博物馆建筑（Trip.com 用户实拍）",
    "imageNote": "Trip.com 用户实拍；正式上线前需确认授权。",
    "tagline": "通过馆藏和展览，了解萍乡的地方历史与文化。",
    "reason": "如果想先了解萍乡的地方历史，可以把博物馆安排在城市漫步前后。参观前可查看当前展览、开放时间和预约要求，再决定停留多久。",
    "duration": "60–90 分钟",
    "transport": "市区公交或打车，具体地址与入口以官方信息为准。",
    "cost": "预约与票务政策以馆方公告为准。",
    "crowd": [
      "历史文化爱好者",
      "雨天备选",
      "第一次到萍乡"
    ],
    "fieldNote": "演示提示：本页尚未核实当前展陈和闭馆安排。出发前请查询馆方官方渠道，避免跑空。",
    "source": "公开文化场馆信息（演示引用）",
    "sourceUrl": "https://www.pingxiang.gov.cn/",
    "checked": "2026-11-15（演示）",
    "rating": null,
    "reviews": [],
    "notes": [
      {
        "source": "Trip.com 旅行笔记",
        "title": "原来这才是萍乡！在老厂房里找到最动人的红色记忆",
        "author": "Trip.com 用户",
        "date": "2026-12",
        "text": "博物馆展品相对常规。如果时间紧，可以把更多时间留给安源纪念馆和矿区旧址。",
        "url": "https://tw.trip.com/moments/detail/anfu-2376-142584233/",
        "kind": "笔记"
      }
    ],
    "mapLayer": "history",
    "themeId": "memory",
    "mapTag": "博物馆"
  },
  {
    "id": "breakfast-belt",
    "name": "老城早餐带",
    "en": "BREAKFAST BLOCK",
    "layer": "breakfast",
    "status": "local",
    "sourceType": "local",
    "openStatus": "open",
    "positionPrecision": "area",
    "pos": [
      549.7,
      481.9
    ],
    "geo": [
      113.848,
      27.6245
    ],
    "geoNote": "片区级示意：南正街/老城一带，非单一店铺坐标。",
    "access": {
      "station": {
        "km": 3.3,
        "min": 4
      },
      "north": {
        "km": 8.9,
        "min": 10
      },
      "note": ""
    },
    "district": "安源区 · 老城",
    "image": "assets/img/food-noodles.jpg",
    "imageAlt": "一碗热气腾腾的中式汤粉",
    "imageNote": "菜品示意图，非萍乡特定店铺实拍。",
    "tagline": "老城一带可作为寻找本地早餐的起点。",
    "reason": "这里是早餐片区线索，不指向某一家店。早上沿街看看当天营业的粉面店和早点摊，先确认菜单、价格和卫生情况，再决定坐下来吃哪一家。",
    "duration": "30–50 分钟",
    "transport": "老城步行范围内，具体路线以现场为准。",
    "cost": "人均消费以店内明码标价为准，本页不给具体价格。",
    "crowd": [
      "早起的人",
      "想吃本地日常味道的人"
    ],
    "fieldNote": "本地投稿提示：本条目标注的是片区，不是店铺推荐。营业情况以当天为准；点餐前看清菜单和价格，不必专门寻找某家“必吃店”。",
    "source": "本地饮食线索（演示），未指定具体店铺",
    "sourceUrl": "",
    "checked": "尚未核验",
    "ratingScope": "片区级演示评分，不是单一店铺评分。",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "food",
    "themeId": "taste",
    "mapTag": "早餐"
  },
  {
    "id": "west-gate-breakfast",
    "name": "西门早餐带",
    "en": "WEST GATE BREAKFAST",
    "layer": "breakfast",
    "status": "local",
    "sourceType": "local",
    "openStatus": "open",
    "positionPrecision": "area",
    "pos": [
      548.2,
      478.3
    ],
    "geo": [
      113.8472,
      27.6258
    ],
    "district": "安源区 · 西门",
    "image": "assets/img/food-noodles.jpg",
    "imageAlt": "一碗中式汤粉",
    "imageNote": "菜品示意图，非萍乡特定店铺实拍。",
    "tagline": "西门一带可作为寻找老城早餐的片区线索。",
    "reason": "西门一带有早餐片区线索，但这里不是某一家店的地址。米粉、包子、油条等具体供应和营业时间，需要到现场确认。",
    "duration": "30–45 分钟",
    "transport": "老城步行；具体入口以现场街巷为准。",
    "cost": "以店内明码标价为准，本页不给具体价格。",
    "crowd": [
      "早起的人",
      "想观察本地日常的人",
      "不愿为“必吃榜”排队的人"
    ],
    "fieldNote": "片区级点位，不指向单一门牌。到店后先看卫生和明码标价；营业情况以当天为准。",
    "source": "本地饮食线索（演示），未指定具体店铺",
    "sourceUrl": "",
    "checked": "尚未核验",
    "geoNote": "片区级示意：西门/老城早餐带，非单一店铺坐标。",
    "access": {
      "station": {
        "km": 3.4,
        "min": 4
      },
      "north": {
        "km": 8.9,
        "min": 10
      },
      "note": ""
    },
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "food",
    "themeId": "taste",
    "mapTag": "早餐"
  },
  {
    "id": "station-breakfast",
    "name": "站前早餐带",
    "en": "STATION BREAKFAST",
    "layer": "breakfast",
    "status": "local",
    "sourceType": "local",
    "openStatus": "open",
    "positionPrecision": "area",
    "pos": [
      521.6,
      446
    ],
    "geo": [
      113.8375,
      27.6485
    ],
    "district": "安源区 · 站前",
    "image": "assets/img/food-rice-noodles.jpg",
    "imageAlt": "一份炒粉",
    "imageNote": "菜品示意图，非萍乡特定店铺实拍。",
    "tagline": "适合赶车前寻找早餐或简餐的站前片区。",
    "reason": "萍乡站周边可作为赶车前寻找早餐和简餐的范围。这里是片区线索，不是店铺推荐；具体哪家营业、何时收摊，需要到现场查看。",
    "duration": "20–40 分钟",
    "transport": "萍乡站步行可达的站前街区，具体以现场为准。",
    "cost": "以店内明码标价为准。",
    "crowd": [
      "早班车旅客",
      "不想走远的人"
    ],
    "fieldNote": "片区级点位。车站周边店铺和价格各有差异，点餐前先问清价格；夜间到站也要留意正规交通接驳。",
    "source": "本地饮食线索（演示），未指定具体店铺",
    "sourceUrl": "",
    "checked": "尚未核验",
    "geoNote": "片区级示意：萍乡站前早餐带，非单一店铺坐标。",
    "access": {
      "station": {
        "km": 0.2,
        "min": 1
      },
      "north": {
        "km": 6.5,
        "min": 7
      },
      "note": ""
    },
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "food",
    "themeId": "taste",
    "mapTag": "早餐"
  },
  {
    "id": "wugongshan-visitor-center",
    "name": "武功山游客服务中心",
    "en": "WUGONG VISITOR CENTER",
    "layer": "facility",
    "status": "official",
    "sourceType": "official",
    "openStatus": "unknown",
    "positionPrecision": "exact",
    "pos": [
      1113.6,
      668.8
    ],
    "geo": [
      114.123935,
      27.492159
    ],
    "district": "芦溪县 · 武功山",
    "image": "assets/img/trip/wugong-center.jpg",
    "imageAlt": "武功山新山门游客服务中心（中国江西网公开报道图）",
    "imageNote": "中国江西网公开报道图；授权待确认。",
    "tagline": "上山前办理购票、换乘，并确认景区当天安排的地方。",
    "reason": "游客服务中心是了解当天票务、景区交通和索道安排的重要位置。抵达后先确认开放范围和末班时间，再决定当天的游览顺序。",
    "duration": "换乘 30–60 分钟（旺季更久）",
    "transport": "萍乡北站/市区打车约 1 小时；景区接驳以当日公告为准。",
    "cost": "门票 70 元；索道、景交另计。",
    "crowd": [
      "第一次上武功山",
      "需要寄存/换乘的人"
    ],
    "fieldNote": "节假日建议预留排队时间。上山前确认末班索道和景交安排，不要等到准备下山时才查询。",
    "source": "萍乡市文旅局景区页 / 武功山官方景区介绍",
    "sourceUrl": "http://pxwly.cn/show/scenicspot/detail?id=252",
    "checked": "2026-12-01 核验公开资料",
    "geoNote": "依据 OpenStreetMap「武功山游客服务中心」坐标。",
    "access": {
      "station": {
        "km": 46.2,
        "min": 41
      },
      "north": {
        "km": 48.3,
        "min": 42
      },
      "note": ""
    },
    "visit": {
      "hours": "索道 4–10 月 8:20–17:10；11–3 月 8:30–16:30；景区运营 6:00–0:30（0:30 停止入园）。节假日可能延时，以官方当日公告为准。",
      "ticket": "门票 70 元/人；中庵索道上行 65 / 下行 50 元，金顶索道上行 35 / 下行 25 元；转运车免费（2026-10 公开信息，以官方为准）。",
      "entrance": "芦溪县武功山游客服务中心。萍乡北站直达大巴 7:30–17:10，票价 27 元，约 70 分钟；萍乡站直达车 6:40–17:20，票价 22 元，约 70 分钟。",
      "avoid": "节假日尽早到；先确认末班索道与景交时间，再决定上山；雨雪天气不建议夜游。",
      "source": "武功山/江西文旅一卡通 2026-10 公开攻略 + 官方景区页",
      "sourceUrl": "http://pxwly.cn/show/scenicspot/detail?id=252",
      "checked": "2026-12-03 核验公开资料"
    },
    "rating": null,
    "reviews": [],
    "notes": [
      {
        "source": "Trip.com 旅行笔记",
        "title": "武功山带娃一日游，两条路线实测报告",
        "author": "Trip.com 用户",
        "date": "2026-12",
        "text": "带 8 岁孩子和近 80 岁老人走的是索道方案：中庵索道上，徒步 30–60 分钟到金顶索道，再走约 30 分钟平路到金顶，原路索道返回。带老人小孩，别从山脚硬爬。",
        "url": "https://tw.trip.com/moments/detail/luxi-1445977-140824286/",
        "kind": "笔记"
      }
    ],
    "mapLayer": "nature",
    "themeId": "nature",
    "mapTag": "游客中心"
  },
  {
    "id": "night-food-belt",
    "name": "老城夜宵带",
    "en": "NIGHT FOOD BLOCK",
    "layer": "food",
    "status": "local",
    "sourceType": "local",
    "openStatus": "open",
    "positionPrecision": "area",
    "pos": [
      552.8,
      484.9
    ],
    "geo": [
      113.8495,
      27.6225
    ],
    "geoNote": "片区级示意：老城夜宵带，非单一店铺坐标。",
    "access": {
      "station": {
        "km": 4,
        "min": 5
      },
      "north": {
        "km": 9.6,
        "min": 10
      },
      "note": ""
    },
    "district": "安源区 · 老城",
    "image": "",
    "imageAlt": "老城夜宵带",
    "imageNote": "暂无可靠实拍，待补图。",
    "tagline": "老城夜间餐饮片区线索，适合安排晚饭或夜宵。",
    "reason": "如果想尝尝萍乡的辣味，可以把老城夜宵片区作为寻找范围。本条不推荐具体店铺；点菜前问清辣度、分量和计价方式，吃不惯重辣也可以提前说明。",
    "duration": "60–90 分钟",
    "transport": "老城步行或打车；夜间返程提前确认交通。",
    "cost": "以店内明码标价为准；演示内容不含真实消费数据。",
    "crowd": [
      "能吃辣",
      "喜欢市井夜生活",
      "不赶末班车的人"
    ],
    "fieldNote": "本地投稿提示：不要空腹挑战重辣。“微辣”在不同店里的程度可能不同，先问清楚；对价格有疑问，点菜前确认。",
    "source": "本地饮食线索（演示），未指定具体店铺",
    "sourceUrl": "",
    "checked": "尚未核验",
    "rating": null,
    "reviews": [],
    "notes": [
      {
        "source": "Trip.com 用户点评",
        "title": "黄矮生态食府·江西小炒（滨河萍乡地标店）",
        "author": "1_C***78",
        "date": "2025-12-28",
        "text": "萍乡小炒肉确实地道，肉片煸得干香，辣椒够劲。建议点单时备注少盐，不然吃到后面有点咸，特别下饭。茶油米肠蒸烟笋也值得试。",
        "url": "https://tw.trip.com/review/city-32631590-228414243?locale=zh-TW",
        "kind": "点评",
        "rating": 4
      }
    ],
    "mapLayer": "food",
    "themeId": "taste",
    "mapTag": "夜宵"
  },
  {
    "id": "lotus-blood-duck",
    "name": "莲花血鸭风味线索",
    "en": "LOTUS BLOOD DUCK",
    "layer": "food",
    "status": "pending",
    "sourceType": "local",
    "openStatus": "unknown",
    "positionPrecision": "area",
    "pos": [
      771.9,
      1110
    ],
    "geo": [
      113.956311,
      27.13174
    ],
    "geoNote": "示意：莲花县县城（风味线索，非具体店铺）。",
    "access": {
      "station": {
        "km": 76,
        "min": 56
      },
      "north": {
        "km": 81.4,
        "min": 60
      },
      "note": ""
    },
    "district": "莲花县 · 县城",
    "image": "assets/img/food-duck.jpg",
    "imageAlt": "红辣椒与鸭肉炖煮的地方风味菜",
    "imageNote": "菜品示意图，非莲花县特定店铺实拍。",
    "tagline": "莲花血鸭是萍乡具有代表性的地方风味之一。",
    "reason": "莲花血鸭是萍乡饮食中辨识度较高的一道地方菜。不同店铺和家庭的做法、辣度会有差异；本页暂不推荐具体餐馆，也不把示意照片当作店铺实拍。",
    "duration": "用餐时间以实际安排为准",
    "transport": "莲花县距离萍乡市区较远，建议单独安排或在县城停留时体验。",
    "cost": "以店内明码标价为准，本页不给具体价格。",
    "crowd": [
      "愿意为一道地方菜绕路的人",
      "能接受较重口辣味的人"
    ],
    "fieldNote": "待核验提示：目前没有完成具体店铺走访，因此不列“必吃店”。如对鸭血或其他食材有饮食顾虑，点菜前先确认做法。",
    "source": "地方饮食公开资料（演示引用），未指定店铺",
    "sourceUrl": "https://www.pingxiang.gov.cn/",
    "checked": "尚未核验",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "food",
    "themeId": "taste",
    "mapTag": "地方菜"
  },
  {
    "id": "yangqi-temple",
    "name": "杨岐山普通寺",
    "en": "YANGQI MOUNTAIN",
    "layer": "niche",
    "status": "official",
    "sourceType": "official",
    "openStatus": "open",
    "positionPrecision": "approx",
    "pos": [
      625.7,
      172
    ],
    "geo": [
      113.885027,
      27.833854
    ],
    "geoNote": "依据：杨岐普通寺公开坐标（GCJ-02 转 WGS-84）。",
    "access": {
      "station": {
        "km": 27.3,
        "min": 24
      },
      "north": {
        "km": 23.9,
        "min": 21
      },
      "note": ""
    },
    "visit": {
      "hours": "杨岐山景区全天开放；普通寺殿堂开放时间以现场为准。",
      "ticket": "杨岐山景区免费；普通寺不设门票（以现场为准）。",
      "entrance": "上栗县杨岐乡。建议自驾或打车，公交班次较少。",
      "avoid": "寺院是宗教场所，着装、拍摄遵守现场规矩；夜间山路不建议前往。",
      "source": "萍乡市文旅局景区页",
      "sourceUrl": "http://pxwly.cn/show/scenicspot/detail?id=255",
      "checked": "2026-12-01 核验公开资料"
    },
    "district": "上栗县 · 杨岐山",
    "image": "assets/img/shangli-forest.jpg",
    "imageAlt": "黑白处理的林地与山路",
    "imageNote": "山野环境示意图，非普通寺当次实拍。",
    "tagline": "杨岐山一带兼有山林景观和宗教文化场所。",
    "reason": "杨岐山可以作为了解当地山林环境和宗教文化的去处。若计划进入普通寺，请先确认开放安排，并遵守寺院关于着装、拍摄和参观区域的规定。",
    "duration": "60–90 分钟（视开放范围）",
    "transport": "上栗县方向，建议自驾或打车；公共交通衔接以现场信息为准。",
    "cost": "门票、香火与开放政策以场所公告为准。",
    "crowd": [
      "安静的半日行",
      "对禅宗文化感兴趣的人"
    ],
    "fieldNote": "演示提示：寺院是宗教活动场所，参观时着装得体，不拍摄未经允许的宗教仪式或僧侣；部分区域可能不对外开放。",
    "source": "公开文化资料（演示引用）",
    "sourceUrl": "https://www.pingxiang.gov.cn/",
    "checked": "2026-11-10（演示）",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "history",
    "themeId": null,
    "mapTag": "宗教文化"
  },
  {
    "id": "nielong-cave",
    "name": "孽龙洞",
    "en": "NIELONG CAVE",
    "layer": "niche",
    "status": "pending",
    "sourceType": "official",
    "openStatus": "open",
    "positionPrecision": "approx",
    "pos": [
      539.1,
      292.5
    ],
    "geo": [
      113.842828,
      27.752432
    ],
    "geoNote": "依据：孽龙洞景区公开坐标（GCJ-02 转 WGS-84）。",
    "access": {
      "station": {
        "km": 13.9,
        "min": 12
      },
      "north": {
        "km": 10.5,
        "min": 9
      },
      "note": ""
    },
    "visit": {
      "hours": "08:30–16:30 售票（2026 年 4 月 1 日起执行）。",
      "ticket": "成人 68 元/人；儿童、学生 34 元/人；观光车 10 元/人。",
      "entrance": "上栗县杨岐乡清溪村孽龙洞景区；线上购票建议当天提前 1 小时。",
      "avoid": "洞内湿滑；16:30 停止售票，别下午才到。咨询：0799-3611080。",
      "source": "江西手机报 2026-04-07 景区售票调整公告",
      "sourceUrl": "https://m.jxnews.com.cn/px/system/2026/04/07/031097290.shtml",
      "checked": "2026-12-01 核验公开公告"
    },
    "district": "上栗县 · 福田",
    "image": "assets/img/trip/nielong-entrance.jpg",
    "imageAlt": "孽龙洞入口与“天下第一洞”石刻（新华网公开报道图）",
    "imageNote": "新华网公开报道图（2024-07）；授权待确认。",
    "tagline": "孽龙洞为喀斯特溶洞景观，出发前先确认开放信息。",
    "reason": "溶洞游览体验受开放状态、设施维护和客流影响。当前尚未完成足够核验，因此暂不列入优先推荐；确认景区正常开放后，再考虑是否专程前往。",
    "duration": "未核实",
    "transport": "未核实，建议以景区官方信息为准。",
    "cost": "未核实，不提供参考价。",
    "crowd": [
      "自驾且愿意临行前核验的人"
    ],
    "fieldNote": "待核验提示：洞内地面可能湿滑，温度也与室外不同。开放状态不明时，不要依据旧攻略直接出发。",
    "source": "公开线索（演示），未完成核实",
    "sourceUrl": "",
    "checked": "尚未核验",
    "rating": null,
    "reviews": [],
    "notes": [
      {
        "source": "Trip.com 旅行笔记",
        "title": "18℃的地下奇幻世界！萍乡孽龙洞夏日避暑探秘",
        "author": "Trip.com 用户",
        "date": "2026-12",
        "text": "洞内夏天也凉，穿件外套才舒服；全程栈道比较平坦，适合全家。萍乡北站打车约 1 小时，也可以从市区坐去福田镇的班车再转景区。",
        "url": "https://tw.trip.com/moments/detail/luxi-1445977-150839557/",
        "kind": "笔记"
      }
    ],
    "mapLayer": "nature",
    "themeId": "nature",
    "mapTag": "溶洞"
  },
  {
    "id": "pingxiang-station",
    "name": "萍乡站",
    "en": "PINGXIANG STATION",
    "layer": "facility",
    "status": "official",
    "sourceType": "official",
    "openStatus": "open",
    "positionPrecision": "exact",
    "pos": [
      525,
      443.7
    ],
    "geo": [
      113.835958,
      27.650311
    ],
    "geoNote": "依据：OpenStreetMap 萍乡站。",
    "district": "安源区 · 站前",
    "image": "assets/img/pingxiang-station.jpg",
    "imageAlt": "萍乡站站房与站前广场",
    "imageNote": "萍乡站实景。",
    "tagline": "普速列车抵达萍乡的车站，也是安排城区行程的交通节点。",
    "reason": "萍乡站不是旅游景点，却是很多旅程的起点或终点。车站位于老城一侧，可作为城市漫步的出发点；车次、候车和换乘信息请以12306及车站公告为准。",
    "duration": "视车次",
    "transport": "公交、出租车与网约车在站前接驳；夜间到达建议提前确认交通。",
    "cost": "车票以 12306 为准。",
    "crowd": [
      "普速列车旅客",
      "城市漫步起点"
    ],
    "fieldNote": "演示提示：对站前“包车去武功山”等揽客信息保持谨慎，优先选择正规平台，出发前确认价格、车辆和上车地点。",
    "source": "铁路公开信息（演示引用）",
    "sourceUrl": "https://www.12306.cn/",
    "checked": "2026-11-15（演示）",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "civic",
    "themeId": null,
    "mapTag": "交通"
  },
  {
    "id": "pingxiang-north",
    "name": "萍乡北站",
    "en": "PINGXIANG NORTH",
    "layer": "facility",
    "status": "official",
    "sourceType": "official",
    "openStatus": "open",
    "positionPrecision": "exact",
    "pos": [
      538.1,
      388.7
    ],
    "geo": [
      113.8423,
      27.687454
    ],
    "geoNote": "依据：OpenStreetMap 萍乡北站。",
    "district": "上栗县 · 彭高",
    "image": "assets/img/trip/pingxiang-north.jpg",
    "imageAlt": "萍乡北站站房夜景（百度百科公开图）",
    "imageNote": "百度百科公开图；授权待确认。",
    "tagline": "高铁抵达萍乡的主要站点之一，去老城和景区都要安排接驳。",
    "reason": "萍乡北站是高铁到达点，不在老城中心。到站后去老城、安源或武功山，都需要另外安排接驳时间；不要只按地图直线距离估算行程。",
    "duration": "视车次",
    "transport": "公交、出租车与网约车接驳；具体线路、末班时间以现场与官方信息为准。",
    "cost": "车票与接驳费用以实际为准。",
    "crowd": [
      "高铁旅客",
      "需要规划接驳的人"
    ],
    "fieldNote": "演示提示：打车时间会受时段、天气和交通影响，不要把页面估算当作固定值；节假日和雨天请留出余量。",
    "source": "铁路公开信息（演示引用）",
    "sourceUrl": "https://www.12306.cn/",
    "checked": "2026-11-15（演示）",
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "civic",
    "themeId": null,
    "mapTag": "交通"
  },
  {
    "id": "huangai-ecofood",
    "name": "黄矮·生态食府·江西小炒（滨河萍乡地标店）",
    "en": "HUANGAI ECO FOOD",
    "layer": "food",
    "status": "local",
    "sourceType": "local",
    "openStatus": "unknown",
    "positionPrecision": "approx",
    "pos": [
      562.1,
      456
    ],
    "geo": [
      113.854,
      27.642
    ],
    "district": "安源区 · 滨河西路",
    "image": "assets/img/trip/huangai-dish.jpg",
    "imageAlt": "黄矮生态食府菜品（携程公开图）",
    "imageNote": "携程公开餐厅图，菜品图非门店外观；授权待确认。",
    "tagline": "有公开点评的小炒肉馆子：肉片干香、辣椒够劲，点单先问辣度。",
    "reason": "这是少数能找到公开点评和地址的萍乡小炒肉馆子。点评里说肉片煸得干香、辣椒够劲，也有人建议备注少盐。先看菜单、问清辣度和价格再点。",
    "duration": "60–90 分钟",
    "transport": "滨河西路 99 号；公交 17 路「滨河西路(江湾)」站步行约 1 分钟。",
    "cost": "人均约 64 元（携程公开数据，仅供参考）",
    "crowd": [
      "想吃小炒肉",
      "在老城附近解决晚饭",
      "不排斥中等辣度"
    ],
    "fieldNote": "公开点评提到“吃到后面有点咸，建议少盐”。口味因人而异；点单时说清辣度，先小份试味。",
    "source": "携程美食 · 黄矮·生态食府（公开页面）",
    "sourceUrl": "https://you.ctrip.com/food/pingxiang714/16311926.html",
    "checked": "2026-12-03 核验携程公开页面",
    "geoNote": "依据：携程公开地址「滨河西路99号」换算，近似位置。",
    "visit": {
      "hours": "11:00–14:00、17:00–20:00（携程公开页面，2026-12-03 查看）。",
      "ticket": "人均约 64 元（携程公开数据，仅供参考）。",
      "entrance": "安源区滨河西路 99 号；17 路「滨河西路(江湾)」站步行约 1 分钟。",
      "avoid": "吃不了太辣先说明；点评建议备注少盐。",
      "source": "携程美食公开页面（2026-12-03 查看）",
      "sourceUrl": "https://you.ctrip.com/food/pingxiang714/16311926.html",
      "checked": "2026-12-03 核验携程公开页面"
    },
    "rating": null,
    "reviews": [],
    "notes": [
      {
        "source": "携程美食用户点评",
        "title": "黄矮·生态食府·江西小炒（滨河萍乡地标店）",
        "author": "YoYo_9B4Z8W2W",
        "date": "2025-12-28",
        "text": "萍乡小炒肉确实地道，肉片煸得干香，辣椒够劲。一个小建议：点单时备注少盐，不然吃到后面会有点咸，特别下饭。茶油米肠蒸烟笋也试了，米肠口感很特别。",
        "url": "https://you.ctrip.com/food/pingxiang714/16311926.html",
        "kind": "点评",
        "rating": 4
      },
      {
        "source": "携程美食用户点评",
        "title": "黄矮·生态食府·江西小炒（滨河萍乡地标店）",
        "author": "YoYo_8Z5I6Y9M",
        "date": "2026-04-29",
        "text": "推开木门就闻到一股草木香气，像走进朋友家院子。清炖鸡汤和明档青菜让人印象深，等待的时间也不难熬。",
        "url": "https://you.ctrip.com/food/pingxiang714/16311926.html",
        "kind": "点评",
        "rating": 4.4
      }
    ],
    "mapLayer": "food",
    "themeId": "taste",
    "mapTag": "餐馆"
  },
  {
    "id": "lianhua-one-gun",
    "name": "莲花一枝枪纪念馆",
    "en": "ONE GUN MEMORIAL",
    "layer": "niche",
    "status": "official",
    "sourceType": "official",
    "openStatus": "open",
    "positionPrecision": "approx",
    "pos": [
      771.3,
      1120
    ],
    "geo": [
      113.956,
      27.132
    ],
    "district": "莲花县 · 解放街",
    "image": "assets/img/anyuan-memorial.jpg",
    "imageAlt": "纪念馆建筑（资料图）",
    "imageNote": "建筑资料图，非莲花馆区实拍。",
    "tagline": "一支枪的展陈，适合顺路了解莲花县的革命史。",
    "reason": "馆名来自“莲花一枝枪”的故事，是了解莲花县革命史的窗口。规模不大，适合与县城行程顺路安排；周日闭馆。",
    "duration": "40–60 分钟",
    "transport": "莲花县解放街 148 号；萍乡长途客运站发往莲花县班车约 6:40–17:20，每小时一班，票价约 20 元。",
    "cost": "免费。",
    "crowd": [
      "顺路到莲花县的人",
      "红色历史爱好者"
    ],
    "fieldNote": "周日闭馆。莲花县城离市区约 1 小时车程，别安排在赶车当天；到县城后步行或短途打车前往。",
    "source": "萍乡市文旅局景区页（莲花一枝枪纪念馆）",
    "sourceUrl": "http://pxwly.cn/show/scenicspot/detail?id=419",
    "checked": "2026-12-03 核验公开页面",
    "geoNote": "依据：公开地址「解放街148号」，按莲花县城近似定位。",
    "visit": {
      "hours": "每天 8:00–12:00、14:00–18:00 开放，周日休息。",
      "ticket": "免费。",
      "entrance": "莲花县解放街 148 号；县城内步行或短途打车。",
      "avoid": "周日闭馆；县城距市区约 1 小时车程。",
      "source": "萍乡市文旅局景区页",
      "sourceUrl": "http://pxwly.cn/show/scenicspot/detail?id=419",
      "checked": "2026-12-03 核验公开页面"
    },
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "history",
    "themeId": "memory",
    "mapTag": "红色历史"
  },
  {
    "id": "qiushou-martyrs",
    "name": "秋收起义烈士陵园",
    "en": "QISHOU MARTYRS CEMETERY",
    "layer": "niche",
    "status": "official",
    "sourceType": "official",
    "openStatus": "open",
    "positionPrecision": "approx",
    "pos": [
      873.8,
      533
    ],
    "geo": [
      114.006,
      27.59
    ],
    "district": "芦溪县 · 上埠镇山口岩",
    "image": "assets/img/shangli-forest.jpg",
    "imageAlt": "山野环境（资料图）",
    "imageNote": "山野资料图，非陵园实拍。",
    "tagline": "山口岩的陵园与碑，顺路了解秋收起义的一段。",
    "reason": "陵园位于上埠镇山口岩村，与秋收起义历史有关。位置较偏，适合自驾或与芦溪县方向行程顺路安排。",
    "duration": "30–45 分钟",
    "transport": "芦溪县上埠镇山口岩村；距萍乡市区约 30 公里，自驾或打车前往。",
    "cost": "免费。",
    "crowd": [
      "自驾顺路",
      "历史爱好者"
    ],
    "fieldNote": "山区公路，天气差时谨慎驾驶；位置偏远，注意返程时间，不要停留到天黑。",
    "source": "萍乡市文旅局景区页（秋收起义烈士陵园）",
    "sourceUrl": "http://pxwly.cn/show/scenicspot/detail?id=418",
    "checked": "2026-12-03 核验公开页面",
    "geoNote": "依据：公开地址「上埠镇山口岩村」，按村域近似定位。",
    "visit": {
      "hours": "08:00–18:00。",
      "ticket": "免费。",
      "entrance": "芦溪县上埠镇山口岩村；自驾或打车前往。",
      "avoid": "偏远山区，注意返程时间与天气。",
      "source": "萍乡市文旅局景区页",
      "sourceUrl": "http://pxwly.cn/show/scenicspot/detail?id=418",
      "checked": "2026-12-03 核验公开页面"
    },
    "rating": null,
    "reviews": [],
    "notes": [],
    "mapLayer": "history",
    "themeId": "memory",
    "mapTag": "红色历史"
  },
  {
    "id": "shangli-fireworks-expo",
    "name": "上栗县花炮文化博览园",
    "en": "SHANGLI FIREWORKS CULTURE EXPO",
    "layer": "history",
    "mapLayer": "history",
    "mapTag": "花炮文化",
    "themeId": "sound",
    "status": "local",
    "sourceType": "local",
    "openStatus": "open",
    "positionPrecision": "area",
    "pos": [
      860,
      190
    ],
    "geo": [
      113.82,
      27.88
    ],
    "geoNote": "依据公开地址（通城大道与杨岐山大道交叉口往南约150米）与地图近似，未现场核验。",
    "access": {
      "note": "从上栗县城打车/公交前往；具体班次以当地导航为准。"
    },
    "visit": {
      "hours": "09:00–22:00（携程公开页面，2026-12-04 查看）",
      "ticket": "以现场或平台当日信息为准；部分体验项目另计。",
      "entrance": "上栗县通城大道与杨岐山大道交叉口往南约150米。",
      "avoid": "烟花燃放受天气和禁燃规定影响，室内展馆与户外园区开放范围请分开确认。",
      "source": "携程景点公开页面（2026-12-04 查看）",
      "sourceUrl": "https://you.ctrip.com/sight/shangli2403/141034206.html",
      "checked": "2026-12-04 核验公开页面"
    },
    "district": "上栗县 · 花炮文化博览园",
    "image": "assets/img/shangli-fireworks.jpg",
    "imageAlt": "上栗夜空中的烟花与观看人群（人民网公开报道图）",
    "imageNote": "人民网公开报道图；上栗烟花活动实景，不是博览园建筑；授权待确认。",
    "tagline": "上栗是花炮主产区之一。博览园把花炮历史、制作技艺和产业线索放在一起讲。",
    "reason": "如果只把上栗理解成“放烟花的地方”，会错过它的产业和手艺。博览园适合作为理解花炮文化的入口；具体展馆开放、体验项目和燃放安排要以现场为准。",
    "duration": "1.5–2.5 小时",
    "transport": "从上栗县城打车或公交前往；从萍乡市区出发需预留跨县交通时间。",
    "cost": "以现场或平台当日票价为准。",
    "crowd": [
      "对民俗和手艺感兴趣",
      "带长辈或孩子",
      "雨天备选"
    ],
    "fieldNote": "花炮是上栗的产业记忆，也是需要安全边界的体验。看展、看制作可以，燃放请遵守当地规定。",
    "source": "携程景点公开页面（2026-12-04 查看）",
    "sourceUrl": "https://you.ctrip.com/sight/shangli2403/141034206.html",
    "checked": "2026-12-04 核验公开页面",
    "rating": null,
    "reviews": null,
    "notes": [],
    "address": "上栗县通城大道与杨岐山大道交叉口往南约150米"
  },
  {
    "id": "yangshimu",
    "name": "羊狮慕景区",
    "en": "YANGSHIMU SCENIC AREA",
    "layer": "outdoor",
    "mapLayer": "nature",
    "mapTag": "跨市景区",
    "themeId": "nature",
    "status": "pending",
    "sourceType": "unverified",
    "openStatus": "unknown",
    "positionPrecision": "area",
    "pos": [
      980,
      330
    ],
    "geo": [
      114.36,
      27.42
    ],
    "geoNote": "位于吉安市安福县，按公开地图近似定位；跨市景区，未独立核验。",
    "access": {
      "note": "从萍乡出发需跨市，车程和接驳以当天导航及景区公告为准。"
    },
    "visit": null,
    "district": "吉安市安福县 · 羊狮慕",
    "image": "",
    "imageAlt": "羊狮慕景区",
    "imageNote": "暂无可靠实拍，待补图。",
    "tagline": "武功山相邻的跨市山岳景区。风景线索成立，但从萍乡出发的交通和开放信息仍需单独核对。",
    "reason": "羊狮慕常和武功山放在同一片山域里讨论，但它行政上属于安福县。把它标在地图上，是为了让“周边山岳”有一条可查的线索，不是把它当成萍乡市区景点。",
    "duration": "通常需要单独安排半天以上",
    "transport": "从萍乡出发跨市，建议先查当天导航、景区接驳和开放公告。",
    "cost": "以景区当日公告为准。",
    "crowd": [
      "自驾",
      "已走过武功山",
      "愿意跨市安排"
    ],
    "fieldNote": "跨市景区不能按萍乡本地景点估算时间。未核验前，不建议直接排进紧凑行程。",
    "source": "公开旅游资料与地图检索；未独立核验",
    "sourceUrl": "",
    "checked": "2026-12-04 资料核验（未实地走访）",
    "rating": null,
    "reviews": null,
    "notes": [],
    "address": "吉安市安福县羊狮慕景区（以景区入口为准）"
  },
  {
    "id": "run-da-mall",
    "name": "润达国际购物中心",
    "en": "RUNDA INTERNATIONAL MALL",
    "layer": "city",
    "mapLayer": "civic",
    "mapTag": "商场",
    "themeId": null,
    "status": "pending",
    "sourceType": "unverified",
    "openStatus": "open",
    "positionPrecision": "area",
    "pos": [
      560,
      430
    ],
    "geo": [
      113.855,
      27.638
    ],
    "geoNote": "按公开地址与地图近似定位，未现场核验；商场入口以现场为准。",
    "access": {
      "note": "位于安源区建设路一带，公交/打车前往；具体出入口以现场为准。"
    },
    "visit": null,
    "district": "安源区 · 建设路",
    "image": "",
    "imageAlt": "润达国际购物中心",
    "imageNote": "暂无可靠实拍，待补图。",
    "tagline": "本地人会去的商场与休憩点，适合雨天、等车或补给，不是传统景区。",
    "reason": "旅行不只有景区。商场是本地生活的一类坐标：吃饭、买补给、躲雨、吹空调。先把它作为城市服务点标出来，具体店铺和营业时间以现场为准。",
    "duration": "30–90 分钟",
    "transport": "市区公交或打车；具体入口和停车以现场为准。",
    "cost": "按消费",
    "crowd": [
      "雨天备选",
      "需要补给",
      "带孩子"
    ],
    "fieldNote": "商场是市民生活点，不是旅游景点；不要把它和武功山、孽龙洞混在同一类推荐里。",
    "source": "公开地图检索；未独立核验",
    "sourceUrl": "",
    "checked": "2026-12-04 资料核验（未实地走访）",
    "rating": null,
    "reviews": null,
    "notes": [],
    "address": "安源区建设路（具体入口以现场为准）"
  },
  {
    "id": "ehu-park",
    "name": "鹅湖公园",
    "en": "EHU PARK",
    "layer": "city",
    "mapLayer": "civic",
    "mapTag": "公园",
    "themeId": null,
    "status": "pending",
    "sourceType": "unverified",
    "openStatus": "open",
    "positionPrecision": "area",
    "pos": [
      600,
      460
    ],
    "geo": [
      113.884,
      27.626
    ],
    "geoNote": "按公开地址与地图近似定位，未现场核验；入口以现场为准。",
    "access": {
      "note": "位于安源区公园路一带，公交/打车前往；开放时间以现场公告为准。"
    },
    "visit": null,
    "district": "安源区 · 公园路",
    "image": "",
    "imageAlt": "鹅湖公园",
    "imageNote": "暂无可靠实拍，待补图。",
    "tagline": "市区里的公园和休憩空间。适合散步、看本地人的日常，不是“必去景点”。",
    "reason": "如果行程还有空档，公园比赶下一个景点更像萍乡的日常。这里适合慢走、歇脚，看看本地人怎么使用城市空间。",
    "duration": "40–90 分钟",
    "transport": "市区公交或打车；具体入口以现场为准。",
    "cost": "免费（以现场公告为准）",
    "crowd": [
      "慢旅行",
      "带长辈",
      "行程空档"
    ],
    "fieldNote": "公园是市民生活空间，不承诺景观等级；请按现场开放时间和游园规定使用。",
    "source": "公开地图检索；未独立核验",
    "sourceUrl": "",
    "checked": "2026-12-04 资料核验（未实地走访）",
    "rating": null,
    "reviews": null,
    "notes": [],
    "address": "安源区公园路（具体入口以现场为准）"
  }
];

export const routes = [
  {
    "id": "anyuan-memory",
    "title": "安源：纪念馆、矿区旧址和老城",
    "subtitle": "从纪念馆出发，看看矿区旧址，再回老城吃午饭。",
    "type": "editor",
    "typeLabel": "站长独立设计",
    "theme": "历史",
    "cover": "assets/img/anyuan-memorial-official.jpg",
    "coverAlt": "安源路矿工人运动纪念馆（萍乡市文旅局公开资料图）",
    "coverNote": "封面为萍乡市文旅局公开资料图；正式上线前需确认授权。",
    "duration": "约 4 小时",
    "distance": "约 4–6 公里（含馆内步行）",
    "intensity": "轻松",
    "bestTime": "白天，避开闭馆日",
    "budget": "约 50–100 元 / 人（交通 + 吃饭；纪念馆免费）",
    "start": "安源路矿工人运动纪念馆",
    "end": "萍乡老火车站",
    "suitable": [
      "历史爱好者",
      "第一次来萍乡",
      "雨天可替换部分行程"
    ],
    "intro": "这条半日路线从安源路矿工人运动纪念馆开始。看完展览后，再按现场开放情况了解周边旧址，最后回老城吃午饭。旧址不一定都能入内，行程请留有余地。",
    "why": "纪念馆帮助梳理事件和人物，矿井、铁路和俱乐部旧址则补上工业城市的空间线索。把它们放在一起看，安源的历史会更具体。",
    "warning": "纪念馆周一闭馆；总平巷和部分矿区旧址开放范围有限。请按现场标识参观，不进入围挡区域。",
    "stops": [
      {
        "pointId": "anyuan-memorial",
        "time": "09:00",
        "stay": "90 分钟",
        "transport": "市区打车 / 公交至安源镇",
        "note": "先看常设展，别急着在建筑前拍完就走；周一闭馆。"
      },
      {
        "pointId": "zongpingxiang",
        "time": "10:40",
        "stay": "25 分钟",
        "transport": "步行 6 分钟",
        "note": "以现场开放范围为准，不翻越围挡。"
      },
      {
        "pointId": "anyuan-club",
        "time": "11:10",
        "stay": "30 分钟",
        "transport": "步行 2 分钟",
        "note": "安静看建筑和展陈，不打扰周边居民。"
      },
      {
        "pointId": "nanzheng-street",
        "time": "11:55",
        "stay": "60 分钟",
        "transport": "打车约 8 分钟",
        "note": "午餐与老城短走，具体店铺自行判断。"
      },
      {
        "pointId": "old-railway-station",
        "time": "13:05",
        "stay": "20 分钟",
        "transport": "打车约 4 分钟",
        "note": "站前公共空间，安全第一。"
      }
    ],
    "legs": [
      null,
      {
        "km": 0.4,
        "min": 6,
        "mode": "步行"
      },
      {
        "km": 0.2,
        "min": 2,
        "mode": "步行"
      },
      {
        "km": 6.7,
        "min": 8,
        "mode": "打车"
      },
      {
        "km": 3.4,
        "min": 4,
        "mode": "打车"
      }
    ],
    "accessNote": "萍乡站到纪念馆打车约 10 分钟（9.7 km），萍乡北站约 12 分钟（13.4 km）；公交 3 路、19 路到安源广场。",
    "rainPlan": "雨天可缩短矿区室外停留，把时间留给纪念馆和室内午餐；旧址开放范围仍以现场管理为准。",
    "retreat": "安源镇内步行 10 分钟可回主路打车；半日路线无野线，不需要下撤预案。",
    "budgetRows": [
      {
        "item": "市内交通",
        "amount": "20–40 元"
      },
      {
        "item": "餐饮",
        "amount": "30–60 元"
      },
      {
        "item": "门票 / 讲解",
        "amount": "纪念馆免费；其他旧址以现场为准"
      },
      {
        "item": "合计",
        "amount": "约 50–100 元（交通 + 吃饭）"
      }
    ],
    "tips": [
      "纪念馆的开放时间、预约方式和讲解场次以官方公告为准，出发前再查一次。",
      "安源镇部分旧址可能处于修缮或办公状态，以现场标识为准。",
      "如果下雨，可把室外点位压缩，把时间留给纪念馆和午餐。"
    ],
    "reviews": []
  },
  {
    "id": "spice-night",
    "title": "辣都夜行：广场、老街和一顿夜宵",
    "subtitle": "从广场走进老街，找一家合口味的店吃夜宵。",
    "type": "editor",
    "typeLabel": "站长独立设计",
    "theme": "辣味",
    "cover": "assets/img/hero-food.jpg",
    "coverAlt": "铁锅中翻炒的青椒与肉片",
    "coverNote": "封面为菜品示意图，非特定店铺实拍。",
    "duration": "傍晚至夜间 · 约 3.5 小时",
    "distance": "约 3–4 公里",
    "intensity": "轻松",
    "bestTime": "17:30 之后",
    "budget": "约 60–120 元 / 人（演示预算）",
    "start": "秋收起义广场",
    "end": "老城夜宵带",
    "suitable": [
      "能吃辣",
      "喜欢市井夜生活",
      "不赶末班车"
    ],
    "intro": "傍晚从秋收起义广场出发，沿南正街和周边街巷走走，最后到老城夜宵片区找饭吃。当前只提供寻找范围，不推荐未经核验的具体店铺。",
    "why": "这条路线把傍晚散步和晚饭安排在一起。萍乡的辣味值得尝，但每家店的做法和辣度不同；先看菜单、问价格，再决定点什么。",
    "warning": "点菜前确认辣度、分量和计价方式。肠胃敏感者不要空腹尝试重辣；夜间出行请提前安排返程。",
    "stops": [
      {
        "pointId": "qiushou-square",
        "time": "17:30",
        "stay": "30 分钟",
        "transport": "市区步行 / 公交",
        "note": "先看一眼傍晚的城市，不急着吃。"
      },
      {
        "pointId": "nanzheng-street",
        "time": "18:10",
        "stay": "45 分钟",
        "transport": "步行 10–15 分钟",
        "note": "街巷短走，拍店铺前先征得同意。"
      },
      {
        "pointId": "night-food-belt",
        "time": "19:10",
        "stay": "90 分钟",
        "transport": "步行 / 短途打车",
        "note": "只给片区，不指定店铺；先问辣度与价格。"
      },
      {
        "pointId": "old-railway-station",
        "time": "20:45",
        "stay": "15 分钟",
        "transport": "步行 10–15 分钟",
        "note": "站前广场收尾，注意夜间安全。"
      }
    ],
    "budgetRows": [
      {
        "item": "餐饮",
        "amount": "50–100 元"
      },
      {
        "item": "市内交通",
        "amount": "10–20 元"
      },
      {
        "item": "合计",
        "amount": "约 60–120 元（演示）"
      }
    ],
    "tips": [
      "“微辣”在不同店里的定义可能不同，先小份试味。",
      "不要因为某条短视频排队两小时；把时间留给散步。",
      "夜间拍照关闭闪光灯，不拍陌生人正脸。"
    ],
    "reviews": []
  },
  {
    "id": "city-walk",
    "title": "萍乡城市漫步：从早餐摊走到车站",
    "subtitle": "从一顿早餐开始，走过老街、博物馆和车站周边。",
    "type": "editor",
    "typeLabel": "站长独立设计",
    "theme": "城市",
    "cover": "assets/img/pingxiang-city.jpg",
    "coverAlt": "萍乡市区街道与建筑",
    "coverNote": "封面为萍乡市区街景实景。",
    "duration": "2–4 小时",
    "distance": "约 5–7 公里",
    "intensity": "轻松",
    "bestTime": "上午至午后",
    "budget": "约 30–80 元 / 人（演示预算）",
    "start": "老城早餐带",
    "end": "萍乡老火车站",
    "suitable": [
      "城市观察者",
      "不想赶景点的人",
      "独自旅行"
    ],
    "intro": "从早餐片区出发，依次经过南正街、博物馆、广场和车站周边。几个地点呈现的是城区不同的日常场景；路线可以按体力调整，不必为了“走完全程”硬撑。",
    "why": "早餐摊、老街店面、博物馆和车站，各自记录着城市生活的不同侧面。把它们放在一段步行行程里，能比只看景点更接近萍乡的日常。",
    "warning": "博物馆周一闭馆，节假日安排请查馆方公告；路线较长的路段可以打车，不必全部步行。",
    "stops": [
      {
        "pointId": "breakfast-belt",
        "time": "08:30",
        "stay": "45 分钟",
        "transport": "老城步行",
        "note": "片区示例，不指定店铺；看明码标价再点。"
      },
      {
        "pointId": "nanzheng-street",
        "time": "09:30",
        "stay": "45 分钟",
        "transport": "步行 5–10 分钟",
        "note": "别把它当古镇，观察更新后的街巷尺度。"
      },
      {
        "pointId": "pingxiang-museum",
        "time": "10:30",
        "stay": "60 分钟",
        "transport": "步行 / 公交",
        "note": "开放信息以馆方公告为准。"
      },
      {
        "pointId": "qiushou-square",
        "time": "11:45",
        "stay": "20 分钟",
        "transport": "步行 10 分钟",
        "note": "城市公共空间，短暂停留即可。"
      },
      {
        "pointId": "old-railway-station",
        "time": "12:20",
        "stay": "15 分钟",
        "transport": "步行 15 分钟",
        "note": "站前收尾，可在此午餐或返程。"
      }
    ],
    "budgetRows": [
      {
        "item": "早餐 / 午餐",
        "amount": "25–60 元"
      },
      {
        "item": "市内交通",
        "amount": "0–15 元"
      },
      {
        "item": "合计",
        "amount": "约 30–80 元（演示）"
      }
    ],
    "tips": [
      "博物馆与纪念馆的开放时间不固定，出发前查官方渠道。",
      "城市漫步不必走完所有点，累了就停。",
      "进入菜市场与老街拍摄，先观察是否影响他人。"
    ],
    "reviews": []
  },
  {
    "id": "one-day-city",
    "title": "萍乡城区：早餐、博物馆、老街和夜宵",
    "subtitle": "早餐吃碗粉，白天逛城区，晚上再找一顿萍乡味。",
    "type": "editor",
    "typeLabel": "站长独立设计",
    "theme": "城市 · 辣味",
    "cover": "assets/img/pingxiang-city.jpg",
    "coverAlt": "萍乡市区街道与建筑",
    "coverNote": "封面为萍乡市区街景实景。",
    "duration": "约 8 小时",
    "distance": "约 6–8 公里（含步行）",
    "intensity": "轻松",
    "bestTime": "上午至夜间",
    "budget": "约 80–180 元 / 人（以吃为主；场馆免费）",
    "start": "老城早餐带",
    "end": "老城夜宵带",
    "suitable": [
      "第一次来萍乡",
      "喜欢走路和吃",
      "不想把行程排太满"
    ],
    "intro": "早上从一顿早餐开始，上午逛博物馆，之后走走南正街和秋收起义广场，晚上再安排夜宵。各站之间可以步行或打车，按当天体力调整。",
    "why": "一天里既有早餐和夜宵，也有博物馆、老街和公共空间。节奏不必太赶，留出吃饭、休息和临时调整的时间。",
    "warning": "",
    "stops": [
      {
        "pointId": "breakfast-belt",
        "time": "08:30",
        "stay": "45 分钟",
        "transport": "老城步行",
        "note": "片区示例，不指定店铺；先看明码标价再点。"
      },
      {
        "pointId": "pingxiang-museum",
        "time": "10:10",
        "stay": "75 分钟",
        "transport": "步行 39 分钟（约 2.9 km）",
        "note": "先看城市与工业线索，再走老街会更有感觉；周一闭馆。"
      },
      {
        "pointId": "nanzheng-street",
        "time": "12:10",
        "stay": "70 分钟",
        "transport": "步行 38 分钟（约 2.8 km）",
        "note": "午餐 + 老街短走；不要把它当古镇，观察更新后的街巷尺度。"
      },
      {
        "pointId": "qiushou-square",
        "time": "14:15",
        "stay": "25 分钟",
        "transport": "步行 53 分钟（约 4 km，可打车缩短）",
        "note": "在公共空间坐一会儿，看看城市的速度。"
      },
      {
        "pointId": "old-railway-station",
        "time": "15:15",
        "stay": "20 分钟",
        "transport": "步行 26 分钟（约 2 km）",
        "note": "站前公共空间，注意安全，不进封闭线路。"
      },
      {
        "pointId": "night-food-belt",
        "time": "18:40",
        "stay": "90 分钟",
        "transport": "步行 54 分钟（约 4 km，可打车）",
        "note": "只给片区，不指定店铺；先问辣度和计价。"
      }
    ],
    "legs": [
      null,
      {
        "km": 2.9,
        "min": 39,
        "mode": "步行"
      },
      {
        "km": 2.8,
        "min": 38,
        "mode": "步行"
      },
      {
        "km": 4,
        "min": 53,
        "mode": "步行"
      },
      {
        "km": 2,
        "min": 26,
        "mode": "步行"
      },
      {
        "km": 4,
        "min": 54,
        "mode": "步行"
      }
    ],
    "accessNote": "萍乡站到老城早餐带打车约 4 分钟（3.3 km）；路线包含多段步行，步行距离为估算值，建议穿舒适的鞋，也可按体力改乘车辆。",
    "rainPlan": "雨天减少广场和街巷停留，把时间留给博物馆和室内用餐；夜间往返可选择正规出租车或网约车。",
    "retreat": "市区任意点打车回萍乡站最远约 4 km；走不动就打车，不用硬撑。",
    "budgetRows": [
      {
        "item": "早餐 / 午餐",
        "amount": "30–70 元"
      },
      {
        "item": "晚餐 / 夜宵",
        "amount": "40–80 元"
      },
      {
        "item": "市内交通",
        "amount": "10–30 元（走不动就打车）"
      },
      {
        "item": "门票 / 讲解",
        "amount": "博物馆免费"
      },
      {
        "item": "合计",
        "amount": "约 80–180 元（以吃为主）"
      }
    ],
    "tips": [
      "博物馆、纪念馆的开放时间会调整，出发前查官方渠道。",
      "这是一条“走城市”的路线，不必赶完；累了就在广场或店里坐一会儿。",
      "夜宵先问清辣度和计价方式，不要空腹挑战重辣。"
    ],
    "reviews": []
  },
  {
    "id": "pingxiang-48h",
    "title": "安源、老城与武功山",
    "subtitle": "先走安源和老城，再视天气安排武功山。",
    "type": "editor",
    "typeLabel": "站长独立设计",
    "theme": "综合",
    "cover": "assets/img/wugongshan-summit.jpg",
    "coverAlt": "武功山金顶草甸与山脊（Wikimedia Commons 实景）",
    "coverNote": "封面为 Wikimedia Commons 实景照片；非当次实拍。",
    "duration": "2 天 1 夜 · 交通时间按路网估算",
    "distance": "约 75 km 驾车 + 景区接驳",
    "intensity": "中等",
    "bestTime": "天气稳定的周末",
    "budget": "约 500–800 元 / 人（住宿 + 吃饭 + 门票/索道，不含大交通）",
    "start": "萍乡北站",
    "end": "萍乡北站",
    "suitable": [
      "第一次来萍乡",
      "只有周末两天",
      "愿意早起"
    ],
    "intro": "第一天安排安源和城区，第二天把时间留给武功山。是否上山要看天气、景区开放范围和索道运营情况；条件不合适，就把登山留到下次。",
    "why": "武功山是很多人来萍乡的理由，但山下的安源和老城也值得花时间。两天行程把山野与城市放在一起，第一次来能对萍乡有更完整的认识。",
    "warning": "金顶海拔 1918.3 米。遇到雷雨、大风或大雾不要上山。索道和景交可能临时调整，出发前查看景区公告；本页的演示时间不能替代当天现场指引。",
    "stops": [
      {
        "pointId": "pingxiang-north",
        "time": "D1 09:00",
        "stay": "20 分钟",
        "transport": "高铁抵达",
        "note": "可以先寄存行李，再前往安源。车程为路网估算，实际以当天交通为准。"
      },
      {
        "pointId": "anyuan-memorial",
        "time": "D1 09:50",
        "stay": "100 分钟",
        "transport": "打车约 12 分钟（13.4 km）",
        "note": "先参观纪念馆，再根据现场开放情况了解周边旧址。闭馆日期和预约方式请在出发前核对。"
      },
      {
        "pointId": "anyuan-club",
        "time": "D1 11:40",
        "stay": "30 分钟",
        "transport": "步行约 1 分钟",
        "note": "若旧址开放，可与纪念馆安排在同一段行程；参观时留意现场提示。"
      },
      {
        "pointId": "nanzheng-street",
        "time": "D1 12:20",
        "stay": "100 分钟",
        "transport": "打车约 8 分钟（6.7 km）",
        "note": "在老城安排午餐和短距离步行。这里是日常街区，不是仿古镇景区。"
      },
      {
        "pointId": "pingxiang-museum",
        "time": "D1 14:10",
        "stay": "60 分钟",
        "transport": "打车约 4 分钟（3.2 km）",
        "note": "可补充了解萍乡的地方历史和工业线索；开放时间以馆方公告为准。"
      },
      {
        "pointId": "night-food-belt",
        "time": "D1 18:30",
        "stay": "90 分钟",
        "transport": "打车约 4 分钟（3.0 km）",
        "note": "晚上可住在老城或车站附近，第二天前往武功山时更容易安排出发时间。"
      },
      {
        "pointId": "wugongshan-visitor-center",
        "time": "D2 07:30",
        "stay": "60 分钟",
        "transport": "打车约 42 分钟（48 km）",
        "note": "到游客服务中心后，先确认票务、景区交通和末班索道，再决定上山时间。"
      },
      {
        "pointId": "wugongshan-summit",
        "time": "D2 09:30",
        "stay": "120 分钟",
        "transport": "景交 + 索道约 90 分钟",
        "note": "山上气温和体感可能明显低于城区。遇到大风或天气转坏，应缩短行程或按现场指引下撤。"
      },
      {
        "pointId": "wugongshan-meadow",
        "time": "D2 12:00",
        "stay": "60 分钟",
        "transport": "步道约 20 分钟",
        "note": "草甸区域遮挡较少，晴天注意防晒，风大时做好保暖。"
      },
      {
        "pointId": "pingxiang-north",
        "time": "D2 16:30",
        "stay": "—",
        "transport": "下山 + 打车约 2 小时",
        "note": "下撤时间应服从当天公告、索道末班和现场管理要求，并为返程留出余量。"
      }
    ],
    "legs": [
      null,
      {
        "km": 13.4,
        "min": 12,
        "mode": "驾车"
      },
      {
        "km": 0.2,
        "min": 1,
        "mode": "驾车"
      },
      {
        "km": 6.7,
        "min": 8,
        "mode": "驾车"
      },
      {
        "km": 3.2,
        "min": 4,
        "mode": "驾车"
      },
      {
        "km": 3,
        "min": 4,
        "mode": "驾车"
      },
      {
        "km": 48.1,
        "min": 42,
        "mode": "驾车"
      },
      {
        "km": null,
        "min": 90,
        "mode": "景交+索道"
      },
      {
        "km": null,
        "min": 20,
        "mode": "步道"
      },
      {
        "km": 48.3,
        "min": 42,
        "mode": "下山后驾车"
      }
    ],
    "accessNote": "萍乡北站到纪念馆约 12 分钟，到武功山游客中心约 42 分钟（均为 OSM 路网估算，未计拥堵）。上武功山可坐北站直达大巴 7:30–17:10（票价 27 元，约 70 分钟），萍乡站直达车 6:40–17:20（票价 22 元，约 70 分钟）。",
    "rainPlan": "D2遇雨、大风或大雾，取消登山计划。先确认室内场馆开放情况，再回市区安排博物馆或老城行程；索道停运时不要改走未经核实的线路。",
    "retreat": "下撤方式和时间以当天开放线路、索道运营及现场指引为准。出发前确认末班时间，为排队和天气变化留出余量；不要只依据本页估算时间作最后判断。",
    "budgetRows": [
      {
        "item": "住宿",
        "amount": "150–300 元 / 晚"
      },
      {
        "item": "餐饮",
        "amount": "120–200 元"
      },
      {
        "item": "交通",
        "amount": "80–150 元（打车/接驳）"
      },
      {
        "item": "门票 + 索道/景交",
        "amount": "门票 70 元 + 索道约 90–175 元（按乘坐段数）"
      },
      {
        "item": "合计",
        "amount": "约 500–800 元（不含大交通）"
      }
    ],
    "tips": [
      "第一天的室内行程可以缓解天气变化带来的不确定性。",
      "武功山日接待量和索道运营会调整，务必提前查官方信息。",
      "不要为了看日出夜爬未经核实的野线；安全比照片重要。"
    ],
    "reviews": []
  }
];

export const stories = [
  {
    "id": "anyuan-1922",
    "category": "history",
    "categoryLabel": "工业与工运",
    "title": "1922年安源大罢工：一万多名工人的五天行动",
    "subtitle": "1922年9月，安源路矿工人提出17项要求，罢工持续五天。",
    "cover": "assets/img/anyuan-memorial-official.jpg",
    "coverAlt": "安源路矿工人运动纪念馆（萍乡市文旅局公开资料图）",
    "coverNote": "纪念馆建筑为公开资料图；历史照片与档案请见文末来源。",
    "date": "2026-11-18",
    "read": "8 分钟",
    "trail": {
      "label": "沿着安源路线走一遍",
      "href": "#/route/anyuan-memory"
    },
    "author": "编辑部",
    "featured": true,
    "lead": "1922年9月14日，安源路矿一万多名工人举行罢工。井下停产，铁路停运。9月18日，路矿当局在协议上签字。这五天，是理解安源工人运动绕不开的一段历史。",
    "body": [
      {
        "type": "p",
        "text": "安源位于萍乡东部，近代因煤矿而兴。1898年，盛宣怀以安源为中心开办萍乡等处煤矿总局；此后修建的株萍铁路把煤运往株洲，也把矿区与更大的交通和市场网络连接起来。矿井、铁路、厂房和工人住区，逐渐形成相互关联的生产与生活空间。"
      },
      {
        "type": "p",
        "text": "1922年9月14日，在中共湘区委领导下，安源路矿一万余名工人举行大罢工，提出保障工人权利、增加工资、发清欠饷、废除封建把头制等17项要求。9月18日，路矿当局在协议上签字，罢工告一段落。"
      },
      {
        "type": "h2",
        "text": "他们是怎么组织起来的"
      },
      {
        "type": "p",
        "text": "1922年2月，中共安源支部建立；同年5月，安源路矿工人俱乐部成立，李立三任主任。俱乐部开展组织、宣传和教育活动。罢工期间，李立三担任总指挥，刘少奇作为工人代表与路矿当局谈判。此前的组织工作，为工人集体表达诉求提供了基础。"
      },
      {
        "type": "image",
        "src": "assets/img/railway-night.jpg",
        "alt": "夜色中驶过萍乡站的列车",
        "caption": "株萍铁路曾承担煤炭运输，也影响了沿线交通和城市生活。"
      },
      {
        "type": "p",
        "text": "刘少奇、朱少连在1923年撰写的《安源路矿工人俱乐部略史》中，用“未伤一人，未败一事，而得到完全胜利”概括这场罢工。这句话出自俱乐部方面留下的记录，引用时也应注意材料的形成背景和叙述立场。"
      },
      {
        "type": "quote",
        "text": "安源大罢工发生在一座已经运转多年的工业城镇。矿井、铁路和工人住区，构成了罢工发生时的社会空间。"
      },
      {
        "type": "h2",
        "text": "今天去安源，先看什么"
      },
      {
        "type": "p",
        "text": "参观可以从纪念馆开始：先了解时间线和相关人物，再根据开放情况查看安源镇周边旧址。地图能帮助你辨认矿井、铁路、工人住区和俱乐部的大致位置。"
      },
      {
        "type": "p",
        "text": "准备去安源的话，建议先看展览，再按开放情况安排周边旧址。出发前确认入口和参观范围，别把未开放的建筑排进行程。"
      }
    ],
    "sources": [
      {
        "label": "中共中央党史和文献研究院 · 安源路矿工人运动",
        "url": "https://www.dswxyjy.org.cn/BIG5/n1/2022/0411/c437095-32396088.html"
      },
      {
        "label": "《人民周刊》· 安源路矿工人大罢工",
        "url": "http://paper.people.com.cn/rmzk/html/2018-09/21/content_1883390.htm"
      },
      {
        "label": "《中国文物报》· 安源工业遗产",
        "url": "http://www.zhongguowenwubao.com/portal/DigitPager/paperDetail/publishdate/2022-08-16/paperId/19281/id/99957"
      },
      {
        "label": "安源路矿工人运动纪念馆官网",
        "url": "http://www.ayjng.cn/"
      }
    ],
    "disclaimer": "本文依据公开资料整理。史实和展陈信息请参照文末来源及馆方公开资料。",
    "reviews": null
  },
  {
    "id": "anyuan-industrial",
    "category": "history",
    "categoryLabel": "工业与工运",
    "title": "到安源，纪念馆之外还可以看什么？",
    "subtitle": "把矿井、铁路、俱乐部和工人住区放回地图，安源的工业城市脉络就清楚了。",
    "cover": "assets/img/anyuan-mine.jpg",
    "coverAlt": "安源矿区周边的工业与山地环境",
    "coverNote": "安源矿区环境实景。",
    "date": "2026-11-12",
    "read": "6 分钟",
    "trail": {
      "label": "在地图上看工业遗产",
      "href": "#/explore?layer=history"
    },
    "author": "编辑部",
    "featured": false,
    "lead": "纪念馆是了解安源的好起点，但它不是全部。矿井、铁路、办公建筑和工人住区分布在不同地点。把这些地点放回同一张地图，才能看出生产、运输和日常生活之间的联系。",
    "body": [
      {
        "type": "p",
        "text": "安源的工业遗产不是一个单独景点，而是由矿井、铁路、厂房、办公建筑和工人住区组成的空间。单看一栋建筑，未必容易理解它的用途；结合地图和相关史料，才能看出生产与运输如何衔接。"
      },
      {
        "type": "h2",
        "text": "先看“怎么运”，再看“怎么建”"
      },
      {
        "type": "p",
        "text": "1898年，盛宣怀在萍乡开办萍乡等处煤矿总局；1899年1月，安源至株洲的运煤铁路动工，萍醴段1903年完工，续修至株洲于1905年冬竣工，全线约90公里，后称株萍铁路。1908年，汉阳铁厂、大冶铁矿与萍乡煤矿合并为汉冶萍煤铁厂矿有限公司。"
      },
      {
        "type": "p",
        "text": "煤矿开采之后，还需要把煤运出去。株萍铁路使安源的煤进入更大的市场，也带动了沿线人口往来和商业活动。铁路因此不仅是运输设施，也影响了萍乡的城市发展。"
      },
      {
        "type": "image",
        "src": "assets/img/pingxiang-station.jpg",
        "alt": "萍乡站站房与站前广场",
        "caption": "今天的萍乡站。铁路的城市记忆仍在站前空间里延续。"
      },
      {
        "type": "p",
        "text": "办公楼、俱乐部和厂房各有用途，也处在不同的生产与管理环节。参观时可以先确认哪些建筑开放，再观察它们与矿井、铁路和工人住区的相对位置。"
      },
      {
        "type": "h2",
        "text": "给第一次看工业遗产的人"
      },
      {
        "type": "p",
        "text": "第一次参观工业遗产，建议注意三件事：先确认开放范围；不进入封闭巷道和围挡区域；观察建筑材料、空间尺度、道路和运输设施。很多历史信息，就藏在这些具体细节里。"
      },
      {
        "type": "p",
        "text": "工业遗产涉及的历史背景较多，一次参观未必都能看懂。先弄清一处设施的用途，或一段铁路与矿区的关系，就已经有收获。"
      }
    ],
    "sources": [
      {
        "label": "《中国文物报》· 萍乡煤矿与株萍铁路",
        "url": "http://www.zhongguowenwubao.com/portal/DigitPager/paperDetail/publishdate/2022-08-16/paperId/19281/id/99957"
      },
      {
        "label": "科普中国 · 汉冶萍公司",
        "url": "https://cloud.kepuchina.cn/h5/detail?id=7110398511450140672"
      },
      {
        "label": "安源路矿工人运动纪念馆官网",
        "url": "http://www.ayjng.cn/"
      }
    ],
    "disclaimer": "本文为编辑整理。工业遗产的开放状态以现场公告为准。",
    "reviews": null
  },
  {
    "id": "pingxiang-stirfry",
    "category": "food",
    "categoryLabel": "饮食与地方文化",
    "title": "萍乡小炒肉，关键不只在辣",
    "subtitle": "一盘小炒肉，讲究的是肉、辣椒和火候。",
    "cover": "assets/img/hero-food.jpg",
    "coverAlt": "铁锅中翻炒的青椒与肉片",
    "coverNote": "菜品示意图，非特定店铺实拍。",
    "date": "2026-11-10",
    "read": "5 分钟",
    "trail": {
      "label": "打开辣味地图",
      "href": "#/explore?layer=food"
    },
    "author": "编辑部",
    "featured": false,
    "lead": "在萍乡点菜，最好先说清自己能吃多辣。小炒肉、炒粉和血鸭都有各自做法，辣度也因店而异。想吃得舒服，点菜时问一句比硬着头皮挑战更实用。",
    "body": [
      {
        "type": "p",
        "text": "萍乡菜属于赣菜体系，因地理位置和饮食交流，也有鲜明的香辣风味。2024年10月，萍乡获全国生态食材评定中心认证“中国生态美食地标辣文化之都”。小炒肉是认识这种口味的一道家常菜：猪肉切片，青椒下锅，大火快炒，重点在肉的嫩度、辣椒香气和火候。"
      },
      {
        "type": "h2",
        "text": "一盘小炒肉，怎么判断火候"
      },
      {
        "type": "p",
        "text": "很多地方都有辣椒炒肉，萍乡小炒肉的好坏，也要看具体做法：肉是否嫩，辣椒有没有香气，汤汁是否适合拌饭。它是家常菜，不必用摆盘或辣度来判断高下。"
      },
      {
        "type": "image",
        "src": "assets/img/food-pork-alt.jpg",
        "alt": "青椒与肉片在锅中翻炒",
        "caption": "小炒肉的关键是火候与辣椒的香气，菜品照片仅作示意。"
      },
      {
        "type": "p",
        "text": "一桌家常菜里，可能还有烟熏肉、腊味、米粉和汤菜。辣味常与腌制、烟熏、炒制等做法一起出现，构成地方饮食的日常。"
      },
      {
        "type": "h2",
        "text": "怎么点，才不辜负这道菜"
      },
      {
        "type": "p",
        "text": "点菜前先问辣度，第一次尝试可以从小份开始。不要用“越辣越正宗”判断一家店；肉的口感、辣椒香气和火候同样重要。不常吃辣的人，也不必勉强挑战高辣度。"
      },
      {
        "type": "p",
        "text": "如果没有明确目标，可以看看菜单和明码标价，再观察店内当天的出餐情况。具体哪家店值得推荐，仍要靠实地走访和持续复核。"
      }
    ],
    "sources": [
      {
        "label": "人民网江西频道 · 萍乡辣味美食报道（2025-04-24）",
        "url": "http://jx.people.com.cn/"
      },
      {
        "label": "江西省文化和旅游厅",
        "url": "https://dct.jiangxi.gov.cn/"
      }
    ],
    "disclaimer": "本文为饮食文化编辑整理，不构成具体店铺推荐。菜品图片为示意图。",
    "reviews": null
  },
  {
    "id": "food-three-ways",
    "category": "food",
    "categoryLabel": "饮食与地方文化",
    "title": "到萍乡，可以从这三样味道开始",
    "subtitle": "莲花血鸭、烟熏肉和炒粉，三种食物，三种做法。",
    "cover": "assets/img/food-duck.jpg",
    "coverAlt": "红辣椒与鸭肉炖煮的地方风味菜",
    "coverNote": "菜品示意图，非莲花县特定店铺实拍。",
    "date": "2026-11-04",
    "read": "7 分钟",
    "trail": {
      "label": "走一遍辣都夜行",
      "href": "#/route/spice-night"
    },
    "author": "编辑部",
    "featured": false,
    "lead": "到萍乡，可以先认识几样常见地方风味：莲花血鸭、小炒烟熏肉和炒粉。它们的食材、做法和食用场景不同，也能带你了解当地厨房的日常。",
    "body": [
      {
        "type": "p",
        "text": "莲花血鸭是萍乡饮食中辨识度较高的一道地方菜。2021年，它入选江西省商务厅公布的赣菜“十大名菜”；其烹饪技艺于2009年入选江西省级非物质文化遗产。鸭肉切块，与辣椒、姜蒜同炒，最后以鸭血入锅收汁。具体做法因店、因家庭而异，辣度和口感并没有唯一标准。"
      },
      {
        "type": "p",
        "text": "关于莲花血鸭的起源，民间流传着不同说法，其中一些故事缺少可核对的原始文献。与其急着判断哪一种说法“最正宗”，不如先了解这道菜常用的食材和做法，再到当地尝尝不同店家的版本。"
      },
      {
        "type": "image",
        "src": "assets/img/chili-jars.jpg",
        "alt": "货架上一罐罐红辣椒制品",
        "caption": "辣椒制品是地方厨房的日常储备，照片为市场场景示意。"
      },
      {
        "type": "h2",
        "text": "烟熏与腊味，先从保存食材说起"
      },
      {
        "type": "p",
        "text": "烟熏肉和腊味首先与食材保存有关。过去缺少冷链条件，烟熏、风干和盐渍可以延长肉类的保存时间。如今这些做法也形成了独特风味，常与辣椒、蒜苗等一起烹调。"
      },
      {
        "type": "p",
        "text": "辣味和地方气候、物产及家庭饮食习惯都有关系，但不必把它解释成某种单一的地域性格。不同家庭、餐馆和个人的口味各不相同，尝地方菜也不等于一定要吃得很辣。"
      },
      {
        "type": "h2",
        "text": "吃地方菜的三条边界"
      },
      {
        "type": "p",
        "text": "尝地方菜时，可以记住三点：不同店家有不同做法；一家店不能代表整个地方；辣度可以沟通，不必勉强自己。"
      }
    ],
    "sources": [
      {
        "label": "江西省商务厅 · 赣菜“十大名菜”发布（2021）",
        "url": "https://www.jiangxi.gov.cn/"
      },
      {
        "label": "央广网 · 莲花血鸭非遗报道（2021-02-01）",
        "url": "http://jx.cnr.cn/"
      },
      {
        "label": "人民网江西频道 · 萍乡辣味美食报道（2025-04-24）",
        "url": "http://jx.people.com.cn/"
      }
    ],
    "disclaimer": "本文为饮食文化编辑整理，不构成具体店铺推荐。菜品图片为示意图。",
    "reviews": null
  },
  {
    "id": "wugong-weather",
    "category": "outdoor",
    "categoryLabel": "山野与户外",
    "title": "去武功山，先看天气窗口",
    "subtitle": "出发前看天气、开放范围和索道安排，别把周末押在“应该会晴”上。",
    "cover": "assets/img/wugongshan-ridge.jpg",
    "coverAlt": "武功山起伏的绿色高山草甸与山脊",
    "coverNote": "武功山山野实景。",
    "date": "2026-11-16",
    "read": "7 分钟",
    "trail": {
      "label": "查看山野点位",
      "href": "#/explore?layer=outdoor"
    },
    "author": "编辑部",
    "featured": false,
    "lead": "武功山以高山草甸和连续山脊闻名，天气变化也快。周末行程有限，别把上山计划建立在“应该会晴”上。先核对景区开放、索道运营和天气预报，再决定是否出发。",
    "body": [
      {
        "type": "p",
        "text": "武功山位于萍乡东南方向，主峰白鹤峰（金顶）海拔1918.3米，2020年1月被文化和旅游部确定为国家5A级旅游景区。景区以高山草甸和连续山脊闻名。山脊视野开阔，但遮挡较少；晴天、云雾和阵雨可能在较短时间内交替出现。"
      },
      {
        "type": "h2",
        "text": "先把“上山”当成一道选择题"
      },
      {
        "type": "p",
        "text": "出发前至少确认三件事：景区当天是否开放、索道是否运营、天气预报是否支持登山。任何一项不确定，都应降低行程强度或改期，不要因为已经抵达萍乡就勉强上山。"
      },
      {
        "type": "image",
        "src": "assets/img/wugongshan-camp.jpg",
        "alt": "暮色中的武功山山脊与草甸",
        "caption": "山脊的黄昏。光线变化很快，下撤时间要预留。"
      },
      {
        "type": "p",
        "text": "山上体感温度可能低于城区，风大时尤其明显。夏季也建议准备防风外层；雨后步道容易湿滑，鞋底抓地力不足时应缩短行程或调整路线。"
      },
      {
        "type": "h2",
        "text": "别把“野线”当捷径"
      },
      {
        "type": "p",
        "text": "社交平台上的“逃票路线”“小众穿越”通常缺少最新开放状态、下撤点和救援信息。武功山景区2021年6月发布公告，明确禁止从非开发区域上山和组织穿越活动。未经核实的线路不适合作为普通游客的行程方案。请走景区开放路线，按标识行进，并留意天气变化。"
      },
      {
        "type": "p",
        "text": "金顶是山脊上的一个重要观景点，但游览体验不只在登顶。沿开放步道行走时，也可以留意草甸、山势和云层的变化；前提是给下山留出充足时间。"
      }
    ],
    "sources": [
      {
        "label": "文化和旅游部 · 5A 级景区数据页",
        "url": "https://sjfw.mct.gov.cn/site/dataservice/culdetails?curId=10&id=34936"
      },
      {
        "label": "武功山景区官网 · 通知公告",
        "url": "http://www.wugongshan.cn/user/notice.htm"
      },
      {
        "label": "中国天气网 · 武功山景区",
        "url": "https://www.weather.com.cn/weather1d/10124090502A.shtml"
      }
    ],
    "disclaimer": "本文为户外科普与编辑观察，不构成徒步领队建议。出行前请核实景区开放与天气信息。",
    "reviews": null
  },
  {
    "id": "wugong-safety",
    "category": "outdoor",
    "categoryLabel": "山野与户外",
    "title": "武功山遇上雨，什么时候该下撤？",
    "subtitle": "雷雨、大风或大雾出现时，及时调整或取消行程。",
    "cover": "assets/img/wugongshan-ruins.jpg",
    "coverAlt": "雾气中的山脊遗址与草甸",
    "coverNote": "武功山山野实景。",
    "date": "2026-11-02",
    "read": "6 分钟",
    "trail": {
      "label": "打开行前工具",
      "href": "#/tools"
    },
    "author": "编辑部",
    "featured": false,
    "lead": "提到安源，很多人会想到1922年大罢工。但在工人运动发生之前，煤矿和铁路已经改变了这里的生产与城镇生活。把工业发展和工人运动放在一起看，才能理解安源在近代中国历史中的位置。",
    "body": [
      {
        "type": "p",
        "text": "武功山的徒步体验很依赖天气条件。大风、雷雨、低温和大雾会迅速改变路况与体感。即使走的是景区开放路线，也需要留意天气预警和现场提示。"
      },
      {
        "type": "h2",
        "text": "出发前的四件事"
      },
      {
        "type": "p",
        "text": "出发前做好四项检查：确认景区开放范围和索道运营；查看天气预报及强对流、大风、降温预警；把行程和预计返回时间告诉同行者或住宿方；准备离线地图、照明设备和必要补给。"
      },
      {
        "type": "image",
        "src": "assets/img/wugongshan-banner.jpg",
        "alt": "武功山连绵的绿色山脊",
        "caption": "开阔的山脊也意味着少遮挡、天气变化快。"
      },
      {
        "type": "p",
        "text": "装备不一定要昂贵，但要可靠。防滑鞋、防风外层、保暖层、雨具、头灯、饮水和能量补给都应按路线准备。不要默认山上随时能买到需要的物品，旺季补给点也可能排队或售罄。"
      },
      {
        "type": "h2",
        "text": "三个立即下撤的信号"
      },
      {
        "type": "p",
        "text": "出现雷声、能见度快速下降，或队伍中有人明显失温、体力不支时，应停止前进并按现场指引下撤。不要为了“再走十分钟就到”继续冒险。"
      },
      {
        "type": "p",
        "text": "不要把社交平台上的“野线攻略”当作开放许可。线路信息可能过期，也可能没有经过管理部门确认。无法确认入口、开放状态和救援条件时，不要贸然前往。"
      }
    ],
    "sources": [
      {
        "label": "武功山景区官网 · 通知公告",
        "url": "http://www.wugongshan.cn/user/notice.htm"
      },
      {
        "label": "中国天气网 · 武功山景区",
        "url": "https://www.weather.com.cn/weather1d/10124090502A.shtml"
      },
      {
        "label": "中国气象局 · 气象科普",
        "url": "https://www.cma.gov.cn/"
      },
      {
        "label": "1898",
        "url": "盛宣怀以安源为中心开办萍乡等处煤矿总局。"
      },
      {
        "label": "1905",
        "url": "株萍铁路全线建成，约 90 公里，把安源的煤接入更大的市场。"
      },
      {
        "label": "1908",
        "url": "汉阳铁厂、大冶铁矿、萍乡煤矿合并为汉冶萍煤铁厂矿有限公司。"
      },
      {
        "label": "1922",
        "url": "2 月中共安源支部建立，5 月工人俱乐部成立；9 月 14 日大罢工爆发，18 日签字。"
      },
      {
        "label": "1927",
        "url": "9 月湘赣边界秋收起义爆发，安源是重要策源地与爆发地之一。"
      },
      {
        "label": "今天",
        "url": "矿区遗存、相关旧址和纪念馆，仍是了解安源工业史与工人运动史的重要线索。"
      },
      {
        "label": "01 先有煤矿，才有工业城镇",
        "url": "1898年，盛宣怀在萍乡开办煤矿，以安源为重要矿区。煤炭开采需要井巷、运输、动力和大量工人，相关设施和聚落也逐渐围绕矿区发展。"
      },
      {
        "label": "02 株萍铁路连接矿区与市场",
        "url": "安源至株洲运煤铁路于1899年动工，萍醴段1903年完工，1905年冬全线竣工，全长约90公里。铁路改变了煤炭运输，也带动了沿线人口往来和商业活动。"
      },
      {
        "label": "03 汉冶萍进入近代煤铁工业体系",
        "url": "1908年，汉阳铁厂、大冶铁矿与萍乡煤矿合并为汉冶萍煤铁厂矿有限公司。萍乡煤矿由此与其他工业基地形成更紧密的生产和运输联系。"
      },
      {
        "label": "04 工人组织逐渐形成",
        "url": "1922年2月，中共安源支部建立；5月，安源路矿工人俱乐部成立，李立三任主任。俱乐部开展组织、宣传和教育活动，为工人表达诉求和开展集体行动提供了基础。"
      },
      {
        "label": "05 1922年9月的五天罢工",
        "url": "9月14日，安源路矿一万多名工人举行大罢工，提出17项要求；9月18日，路矿当局在协议上签字。"
      },
      {
        "label": "06 今天如何看安源工业遗产",
        "url": "总平巷、工人俱乐部旧址、煤矿办公建筑和纪念馆分布在不同地点。结合地图、铁路走向和工人住区，可以进一步理解矿区生产与城镇生活。部分旧址可能不对外开放，入口和参观范围以现场公告为准。"
      },
      {
        "label": "中共中央党史和文献研究院 · 安源路矿工人运动",
        "url": "https://www.dswxyjy.org.cn/BIG5/n1/2022/0411/c437095-32396088.html"
      },
      {
        "label": "《人民周刊》· 安源路矿工人大罢工",
        "url": "http://paper.people.com.cn/rmzk/html/2018-09/21/content_1883390.htm"
      },
      {
        "label": "《中国文物报》· 安源工业遗产",
        "url": "http://www.zhongguowenwubao.com/portal/DigitPager/paperDetail/publishdate/2022-08-16/paperId/19281/id/99957"
      },
      {
        "label": "安源路矿工人运动纪念馆",
        "url": "http://www.ayjng.cn/"
      }
    ],
    "disclaimer": "本文为户外安全科普，不构成专业领队或救援建议。请根据自身情况谨慎决策。",
    "reviews": null
  },
  {
    "id": "fireworks-shangli",
    "category": "culture",
    "categoryLabel": "民俗与地方文化",
    "title": "上栗花炮：一支烟花背后的手艺与县城",
    "subtitle": "从“花炮故里”到花炮文化博览园，理解上栗除了烟花还有一条产业与生活线。",
    "cover": "assets/img/shangli-fireworks.jpg",
    "coverAlt": "上栗夜空中的烟花与观看人群（人民网公开报道图）",
    "coverNote": "人民网公开报道图；授权待确认。",
    "date": "2026-12-04",
    "read": "6 分钟",
    "trail": {
      "label": "把花炮地点放进地图",
      "href": "#/theme/sound"
    },
    "author": "编辑部",
    "featured": true,
    "lead": "上栗的花炮不只是一场节庆表演。它背后有制作手艺、家庭作坊、产业园区，也有一座县城如何把“花炮故里”讲给外来者听的问题。",
    "body": [
      {
        "type": "p",
        "text": "上栗县位于萍乡北部，花炮是当地长期存在的产业和民俗。公开报道里，上栗被称为“花炮故里”；这个称呼既指向历史，也指向今天仍在运转的生产、销售和节庆活动。"
      },
      {
        "type": "h2",
        "text": "先看手艺，再看烟花"
      },
      {
        "type": "p",
        "text": "花炮制作包含纸筒、装药、引线、封装等多道工序。对游客来说，博览园的价值不是“打卡一个烟花拍照点”，而是把花炮的历史、制作技艺和产业变化放在同一个展陈里。上栗县花炮文化博览园公开介绍中提到花炮文化博物馆、制作技艺馆和产业馆等展区。"
      },
      {
        "type": "p",
        "text": "需要说明的是，花炮涉及易燃易爆物品。哪些区域能看、哪些体验能参加，必须以园区当天安排和安全规定为准；不要自行携带或燃放。"
      },
      {
        "type": "h2",
        "text": "把上栗放回萍乡的行程里"
      },
      {
        "type": "p",
        "text": "上栗在萍乡市区以北，和武功山、安源不在同一个方向。它更适合单独安排半天，或者作为从上栗北上的顺路点。若行程只有一两天，不必为了“集齐主题”硬加；把它留到对花炮文化真正感兴趣的时候。"
      },
      {
        "type": "p",
        "text": "地图上把花炮文化博览园放在“历史文化”图层，是为了说明它和工运历史同属地方文化记忆；但在主题页里，它属于“寻声萍乡——花炮”，不与武功山、孽龙洞等自然景区混为一类。"
      }
    ],
    "sources": [
      {
        "label": "人民网 · 江西上栗：满城烟花共欢腾",
        "url": "http://m.people.cn/n4/2024/1002/c1491-21257647.html"
      },
      {
        "label": "中国网 · 上栗：“花炮故里”释放影像光彩",
        "url": "http://news.china.com.cn/txt/2025-11/04/content_118159251.htm"
      },
      {
        "label": "携程 · 上栗县花炮文化博览园",
        "url": "https://you.ctrip.com/sight/shangli2403/141034206.html"
      }
    ],
    "disclaimer": "本文依据公开报道与平台页面整理；花炮生产、展馆开放和燃放规定请以当地官方公告为准。",
    "reviews": null
  }
];

export const anyuanTopic = {
  id: 'anyuan',
  kicker: 'SPECIAL / 安源专题',
  title: '安源：一座煤矿城市的百年记忆',
  subtitle: '从煤矿和株萍铁路说起，再看1922年安源工人运动及今天的工业遗存。',
  lead: '提到安源，很多人会想到1922年大罢工。但在工人运动发生之前，煤矿和铁路已经改变了这里的生产与城镇生活。把工业发展和工人运动放在一起看，才能理解安源在近代中国历史中的位置。',
  cover: 'assets/img/anyuan-memorial-official.jpg',
  coverAlt: '安源路矿工人运动纪念馆（萍乡市文旅局公开资料图）',
  timeline: [
    { year: '1898', text: '盛宣怀以安源为中心开办萍乡等处煤矿总局。' },
    { year: '1905', text: '株萍铁路全线建成，约 90 公里，把安源的煤接入更大的市场。' },
    { year: '1908', text: '汉阳铁厂、大冶铁矿、萍乡煤矿合并为汉冶萍煤铁厂矿有限公司。' },
    { year: '1922', text: '2 月中共安源支部建立，5 月工人俱乐部成立；9 月 14 日大罢工爆发，18 日签字。' },
    { year: '1927', text: '9 月湘赣边界秋收起义爆发，安源是重要策源地与爆发地之一。' },
    { year: '今天', text: '矿区遗存、相关旧址和纪念馆，仍是了解安源工业史与工人运动史的重要线索。' },
  ],
  chapters: [
    { no: '01', title: '先有煤矿，才有工业城镇', text: '1898年，盛宣怀在萍乡开办煤矿，以安源为重要矿区。煤炭开采需要井巷、运输、动力和大量工人，相关设施和聚落也逐渐围绕矿区发展。' },
    { no: '02', title: '株萍铁路连接矿区与市场', text: '安源至株洲运煤铁路于1899年动工，萍醴段1903年完工，1905年冬全线竣工，全长约90公里。铁路改变了煤炭运输，也带动了沿线人口往来和商业活动。' },
    { no: '03', title: '汉冶萍进入近代煤铁工业体系', text: '1908年，汉阳铁厂、大冶铁矿与萍乡煤矿合并为汉冶萍煤铁厂矿有限公司。萍乡煤矿由此与其他工业基地形成更紧密的生产和运输联系。' },
    { no: '04', title: '工人组织逐渐形成', text: '1922年2月，中共安源支部建立；5月，安源路矿工人俱乐部成立，李立三任主任。俱乐部开展组织、宣传和教育活动，为工人表达诉求和开展集体行动提供了基础。' },
    { no: '05', title: '1922年9月的五天罢工', text: '9月14日，安源路矿一万多名工人举行大罢工，提出17项要求；9月18日，路矿当局在协议上签字。' },
    { no: '06', title: '今天如何看安源工业遗产', text: '总平巷、工人俱乐部旧址、煤矿办公建筑和纪念馆分布在不同地点。结合地图、铁路走向和工人住区，可以进一步理解矿区生产与城镇生活。部分旧址可能不对外开放，入口和参观范围以现场公告为准。' },
  ],
  sources: [
    { label: '中共中央党史和文献研究院 · 安源路矿工人运动', url: 'https://www.dswxyjy.org.cn/BIG5/n1/2022/0411/c437095-32396088.html' },
    { label: '《人民周刊》· 安源路矿工人大罢工', url: 'http://paper.people.com.cn/rmzk/html/2018-09/21/content_1883390.htm' },
    { label: '《中国文物报》· 安源工业遗产', url: 'http://www.zhongguowenwubao.com/portal/DigitPager/paperDetail/publishdate/2022-08-16/paperId/19281/id/99957' },
    { label: '安源路矿工人运动纪念馆', url: 'http://www.ayjng.cn/' },
  ],
  relatedRoute: 'anyuan-memory',
  relatedStories: ['anyuan-1922', 'anyuan-industrial'],
  relatedPoints: ['anyuan-memorial', 'zongpingxiang', 'anyuan-club'],
};

export const storyCategories = [
  {
    "id": "all",
    "label": "全部"
  },
  {
    "id": "history",
    "label": "工业与工运"
  },
  {
    "id": "food",
    "label": "饮食与地方文化"
  },
  {
    "id": "outdoor",
    "label": "山野与户外"
  },
  {
    "id": "culture",
    "label": "民俗与地方文化"
  }
];


export const transportGuides = [
  {
    id: 'rail',
    kicker: '01 / 铁路',
    title: '萍乡有两个主要铁路站点',
    summary: '萍乡北站以高铁为主，萍乡站以普速列车为主。两站位置不同，去老城、安源或武功山都要另算接驳时间。',
    points: ['车次、候车和换乘信息以 12306 与车站公告为准。', '夜间到站，提前确认公交末班时间和网约车上车点。', '遇到站前揽客或“低价直达武功山”的说法，先问清车辆资质、价格和上车地点，再决定是否乘坐。'],
    link: { label: '打开 12306', url: 'https://www.12306.cn/' },
  },
  {
    id: 'city',
    kicker: '02 / 市内',
    title: '老城可以步行，跨片区要安排交通',
    summary: '城区部分点位适合步行串联；去安源、武功山和其他县区，则要提前考虑公交、打车或接驳。',
    points: ['地图上的直线距离不等于实际步行时间，老城街巷也可能绕路。', '去武功山要给接驳和排队留时间，节假日尤其如此。', '夜间返程提前确认车辆，不要把末班车当作默认选项。'],
    link: { label: '打开真实地图', url: '#/explore' },
  },
  {
    id: 'mountain',
    kicker: '03 / 上山',
    title: '上山前先确认景区交通',
    summary: '游客中心、索道和景区交通会受天气、客流与季节影响。当天能否上山、能走到哪里，请以景区公告和现场指引为准。',
    points: ['萍乡北站直达大巴 7:30–17:10，票价 27 元，约 70 分钟。', '萍乡站直达车 6:40–17:20，票价 22 元，约 70 分钟。', '索道 4–10 月 8:20–17:10；11–3 月 8:30–16:30；节假日可能延时。', '自驾停车白天 10 元、过夜 20 元；先查开放状态再决定上山。'],
    link: { label: '查看景区官方渠道', url: 'http://www.wugongshan.cn/' },
  },
];

export const packingGroups = [
  {
    id: 'base',
    title: '基础',
    items: ['身份证 / 预约凭证', '少量现金', '充电宝与数据线', '雨衣或折叠伞', '垃圾袋'],
  },
  {
    id: 'hike',
    title: '山野',
    items: ['防滑徒步鞋', '速干衣与保暖层', '防风外层', '头灯 / 手电', '饮水 1.5L 以上', '能量补给', '登山杖'],
  },
  {
    id: 'safety',
    title: '安全',
    items: ['离线地图 / 轨迹', '口哨', '简易急救包', '紧急联系人信息', '备用袜子'],
  },
];

export const intensityLevels = [
  {
    id: 'city',
    label: '城市漫步',
    meters: '2–4 小时',
    distance: '5–8 公里',
    climb: '基本无爬升',
    fit: '初次城市漫步者',
    note: '以街巷、博物馆和公共空间为主。路线长短可按体力调整，出发前留意天气与场馆开放时间。',
    color: '#4b6372',
  },
  {
    id: 'half',
    label: '半日轻徒步',
    meters: '3–5 小时',
    distance: '6–10 公里',
    climb: '累计爬升 300–600 米',
    fit: '有基础体力',
    note: '需要防滑鞋、饮水和雨具。不要以城市公园的强度想象山野。',
    color: '#356a50',
  },
  {
    id: 'full',
    label: '全天山脊',
    meters: '6–10 小时',
    distance: '12–20 公里',
    climb: '累计爬升 800 米以上',
    fit: '有徒步经验',
    note: '必须看天气窗口、开放状态与下撤方案。不建议独自尝试未核实线路。',
    color: '#97603c',
  },
  {
    id: 'multi',
    label: '多日穿越',
    meters: '1–2 天',
    distance: '20 公里以上',
    climb: '视线路而定',
    fit: '专业规划',
    note: '涉及住宿、补给、天气与备案。本原型不提供任何未核实穿越路线。',
    color: '#bf4530',
  },
];

export const dishes = [
  {
    name: '莲花血鸭',
    en: 'LIANHUA BLOOD DUCK',
    note: '鸭肉与辣椒、姜蒜同炒，最后以鸭血收汁。各家做法不同，点菜时可以先问辣度和食材。',
    tag: '地方菜',
    image: 'assets/img/food-duck.jpg',
    imageNote: '菜品示意图',
  },
  {
    name: '萍乡小炒肉',
    en: 'STIR-FRIED PORK',
    note: '青椒与猪肉大火快炒，吃的是肉的嫩度、辣椒香气和锅气。各家做法与辣度会有差异。',
    tag: '家常',
    image: 'assets/img/food-pork.jpg',
    imageNote: '菜品示意图',
  },
  {
    name: '烟熏肉',
    en: 'SMOKED PORK',
    note: '烟熏和风干原本有保存食材的作用，如今也成了地方风味。常见做法会搭配辣椒、蒜苗等一起炒。',
    tag: '保存食',
    image: 'assets/img/food-pork-alt.jpg',
    imageNote: '菜品示意图',
  },
  {
    name: '萍乡炒粉',
    en: 'FRIED RICE NOODLES',
    note: '炒粉常见于早餐。各家用料、火候和辣度不同，想吃清淡些可以点单时先说明。',
    tag: '主食',
    image: 'assets/img/food-rice-noodles.jpg',
    imageNote: '菜品示意图',
  },
  {
    name: '辣椒与腌菜',
    en: 'CHILI & PICKLES',
    note: '辣椒和腌菜常见于家庭厨房。不同家庭和店铺的配方各有差别，适合留意当地人的日常吃法。',
    tag: '风物',
    image: 'assets/img/chili-jars.jpg',
    imageNote: '市场场景示意图',
  },
  {
    name: '本地早餐',
    en: 'LOCAL BREAKFAST',
    note: '米粉、包子、油条和瓦罐汤等都可以作为早餐选择。',
    tag: '早餐',
    image: 'assets/img/food-noodles.jpg',
    imageNote: '菜品示意图',
  },
];

export const rainyPlans = [
  {
    title: '把山路换成室内参观',
    tag: '雨天方案 A',
    text: '可以考虑安源纪念馆和萍乡市博物馆，减少室外行程。出门前确认闭馆日与预约要求。',
    href: '#/explore?layer=history',
    link: '查看历史点位',
  },
  {
    title: '少走一段，找地方坐坐',
    tag: '雨天方案 B',
    text: '可以从早餐或午餐开始，沿南正街短走一段，再找家店休息。雨势变大就减少户外停留。',
    href: '#/route/city-walk',
    link: '打开城市漫步',
  },
  {
    title: '天气不合适，就不登山',
    tag: '安全方案',
    text: '雷雨、大风或大雾时不要上山。天气不合适就改期，别为了赶行程冒险。',
    href: '#/tools?focus=weather',
    link: '查看天气入口',
  },
];

export const liveDataModules = [
  {
    id: 'opening',
    kicker: 'OPENING / 01',
    title: '景区开放状态',
    status: '尚未接入',
    text: '索道、景区交通和开放范围可能临时调整。本页暂未接入实时公告，请出发前查看景区官方通知。',
    link: { label: '武功山官方渠道', url: 'http://www.wugongshan.cn/' },
    note: '是否开放、索道是否运营，请以景区当天公告为准；不要仅凭旧攻略安排行程。',
  },
  {
    id: 'transport',
    kicker: 'TRANSPORT / 02',
    title: '交通班次',
    status: '尚未接入',
    text: '本站没有接入实时班次，不提供静态时刻表。车次请查 12306，市内接驳请以现场信息和正规地图服务为准。',
    link: { label: '12306', url: 'https://www.12306.cn/' },
    note: '节假日与雨天请额外预留接驳时间。',
  },
];

export const photoCredits = [
  {
    "file": "Wugongshan / Wugongshan2",
    "author": "eldridge",
    "license": "CC0",
    "note": "武功山山野实景",
    "url": "https://commons.wikimedia.org/wiki/File:Wugongshan.jpg"
  },
  {
    "file": "Wugongshan3",
    "author": "Aneun_9",
    "license": "CC0",
    "note": "武功山草甸实景",
    "url": "https://commons.wikimedia.org/wiki/File:Wugongshan3.jpg"
  },
  {
    "file": "Wugongshan 8350",
    "author": "Doctoroftcm",
    "license": "CC BY-SA 3.0",
    "note": "武功山山脊",
    "url": "https://commons.wikimedia.org/wiki/File:Wugongshan_8350.jpg"
  },
  {
    "file": "Wugongshan jisi yizhi 8424",
    "author": "Doctoroftcm",
    "license": "CC BY-SA 3.0",
    "note": "武功山遗址环境",
    "url": "https://commons.wikimedia.org/wiki/File:Wugongshan_jisi_yizhi_8424.jpg"
  },
  {
    "file": "Pingxiang Wugongshan banner1",
    "author": "Dcpeets",
    "license": "CC BY-SA 4.0",
    "note": "武功山全景",
    "url": "https://commons.wikimedia.org/wiki/File:Pingxiang_Wugongshan_banner1.jpg"
  },
  {
    "file": "Pingxiang Anyuan 2018.07.01 系列",
    "author": "Zhangzhugang",
    "license": "CC BY-SA 4.0",
    "note": "安源镇与纪念馆",
    "url": "https://commons.wikimedia.org/wiki/File:Pingxiang_Anyuan_2018.07.01_09-34-18.jpg"
  },
  {
    "file": "201609 Z99 passes Pingxiang Station",
    "author": "MNXANL",
    "license": "CC BY-SA 4.0",
    "note": "萍乡铁路夜景",
    "url": "https://commons.wikimedia.org/wiki/File:201609_Z99_passes_Pingxiang_Station.jpg"
  },
  {
    "file": "Pingxiang Railway Station",
    "author": "AdeZoet",
    "license": "CC BY-SA 4.0",
    "note": "萍乡站",
    "url": "https://commons.wikimedia.org/wiki/File:Pingxiang_Railway_Station.jpg"
  },
  {
    "file": "Pingxiang, JX, PRC",
    "author": "Chinaculturefriend",
    "license": "CC BY-SA 3.0",
    "note": "萍乡市区街景",
    "url": "https://commons.wikimedia.org/wiki/File:Pingxiang,_JX,_PRC.jpg"
  },
  {
    "file": "Shangli, Pingxiang, Jiangxi, China - panoramio",
    "author": "Ethan Lee",
    "license": "CC BY-SA 3.0",
    "note": "山野环境（黑白处理）",
    "url": "https://commons.wikimedia.org/wiki/File:Shangli,_Pingxiang,_Jiangxi,_China_-_panoramio.jpg"
  },
  {
    "file": "Hunan cuisine, fried pork with pepper",
    "author": "Huangdan2060",
    "license": "CC BY 3.0",
    "note": "小炒肉示意",
    "url": "https://commons.wikimedia.org/wiki/File:Hunan_cuisine,_fried_pork_with_pepper.jpg"
  },
  {
    "file": "Lajiao Chaorou at Xiangzhongyuan Hunan Cuisine",
    "author": "N509FZ",
    "license": "CC BY-SA 4.0",
    "note": "辣椒炒肉示意",
    "url": "https://commons.wikimedia.org/wiki/File:Lajiao_Chaorou_at_Xiangzhongyuan_Hunan_Cuisine,_Beijing_(20240131171227).jpg"
  },
  {
    "file": "Stewed Duck in Beer, Jiangxi cuisine",
    "author": "Sherbet",
    "license": "CC BY 2.5",
    "note": "鸭肴示意",
    "url": "https://commons.wikimedia.org/wiki/File:Stewed_Duck_in_Beer,_Jiangxi_cuisine.jpg"
  },
  {
    "file": "Stir-fried rice noodles in Nanchang",
    "author": "N509FZ",
    "license": "CC BY-SA 4.0",
    "note": "炒粉示意",
    "url": "https://commons.wikimedia.org/wiki/File:Stir-fried_rice_noodles_in_Nanchang_(20190619175008).jpg"
  },
  {
    "file": "Breakfast noodles in Haikou - 01",
    "author": "Anna Frodesiak",
    "license": "CC0",
    "note": "早餐粉面示意",
    "url": "https://commons.wikimedia.org/wiki/File:Breakfast_noodles_in_Haikou_-_01.jpg"
  },
  {
    "file": "Chinese food in Hunan",
    "author": "CHENG SHIYI",
    "license": "CC0",
    "note": "辣味菜品示意",
    "url": "https://commons.wikimedia.org/wiki/File:Chinese_food_in_Hunan.jpg"
  },
  {
    "file": "辣椒玻璃甕與醃菜玻璃甕",
    "author": "Junyu-K",
    "license": "CC BY 4.0",
    "note": "辣椒市场场景示意",
    "url": "https://commons.wikimedia.org/wiki/File:20240809_%E4%B8%80%E5%AE%B6%E6%B9%96%E5%8D%97%E6%96%99%E7%90%86%E9%A4%90%E5%BB%B3%E9%96%80%E5%8F%A3%E5%8F%B3%E5%81%B4%E7%9A%84%E8%BE%A3%E6%A4%92%E7%8E%BB%E7%92%83%E7%94%95%E8%88%87%E9%86%83%E8%8F%9C%E7%8E%BB%E7%92%83%E7%94%95.jpg"
  },
  {
    "file": "安源路矿工人运动纪念馆（萍乡市文旅局公开资料图）",
    "author": "萍乡市文旅局",
    "license": "公开资料图，授权待确认",
    "note": "纪念馆建筑，正式上线前需授权",
    "url": "http://pxwly.cn/show/scenicspot/detail?id=238"
  },
  {
    "file": "Trip.com 萍乡博物馆实拍",
    "author": "Trip.com 用户",
    "license": "用户生成内容，授权待确认",
    "note": "萍乡博物馆建筑（原型示意）",
    "url": "https://tw.trip.com/travel-guide/attraction/pingxiang/pingxiang-museum-38428208"
  },
  {
    "file": "南正街路演活动（凤凰网）",
    "author": "凤凰网",
    "license": "公开报道图，授权待确认",
    "note": "南正街活动现场",
    "url": "https://jx.ifeng.com/c/8qQ7xi9MQhq"
  },
  {
    "file": "孽龙洞入口（新华网）",
    "author": "新华网",
    "license": "公开报道图，授权待确认",
    "note": "孽龙洞入口",
    "url": "https://jiangxi.jxnews.com.cn/system/2024/07/10/020565558.shtml"
  },
  {
    "file": "武功山新山门游客服务中心（中国江西网）",
    "author": "中国江西网",
    "license": "公开报道图，授权待确认",
    "note": "游客服务中心建筑",
    "url": "http://news.china.com.cn/2017-09/25/content_41650023.htm"
  },
  {
    "file": "黄矮生态食府菜品（携程）",
    "author": "携程用户/商家",
    "license": "公开页面图，授权待确认",
    "note": "餐厅菜品图",
    "url": "https://you.ctrip.com/food/pingxiang714/16311926.html"
  },
  {
    "file": "萍乡北站站房（百度百科）",
    "author": "百度百科",
    "license": "公开图，授权待确认",
    "note": "萍乡北站站房夜景",
    "url": "https://baike.baidu.com/item/%E8%90%8D%E4%B9%A1%E5%8C%97%E7%AB%99/866940"
  },
  {
    "file": "龙山村反穿路线（Trip.com）",
    "author": "Trip.com 用户",
    "license": "用户生成内容，授权待确认",
    "note": "龙山村反穿路线山脊",
    "url": "https://tw.trip.com/moments/detail/luxi-1445977-149185198/"
  },
  {
    "file": "上栗烟花（人民网）",
    "author": "人民网",
    "license": "公开报道图，授权待确认",
    "note": "上栗花炮文化主题图",
    "url": "http://m.people.cn/n4/2024/1002/c1491-21257647.html"
  }
];




export const verificationLegend = [
  {
    id: 'official',
    label: '官方信息',
    text: '根据公开官方资料整理。正式版会记录来源链接和采集日期；当前原型没有与官方数据库实时连接。',
  },
  {
    id: 'verified',
    label: '实地核验',
    text: '编辑完成现场走访，并记录现场照片、到达方式、开放状态和核验日期后，才会使用此标记。本原型尚未进行真实走访。',
  },
  {
    id: 'local',
    label: '本地投稿',
    text: '由当地居民或长期居住者提供线索，尚未完成独立核验。页面会明确标注投稿状态。',
  },
  {
    id: 'pending',
    label: '待核验',
    text: '资料不足、开放状态不清楚或不同来源之间存在冲突时，标记为待核验。此类点位不进入推荐，也不作为行程依据。',
  },
];

/* ---------- helper ---------- */

export const getPoint = (id) => points.find((p) => p.id === id);
export const getRoute = (id) => routes.find((r) => r.id === id);
export const getStory = (id) => stories.find((s) => s.id === id);
export const getLayer = (id) => layers.find((l) => l.id === id);

export const pointOverall = (point) => {
  if (!point.rating) return null;
  const vals = Object.values(point.rating.dims);
  if (!vals.length) return null;
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
};

export const routesForPoint = (pointId) => routes.filter((r) => r.stops.some((s) => s.pointId === pointId));

export const countByLayer = (layerId) => points.filter((p) => p.layer === layerId).length;
export const getMapLayer = (id) => mapLayers.find((l) => l.id === id);
export const getTheme = (id) => themes.find((t) => t.id === id);
export const countByMapLayer = (id) => points.filter((p) => p.mapLayer === id).length;
export const pointsForTheme = (id) => points.filter((p) => p.themeId === id);
export const storiesForTheme = (theme) => stories.filter((s) => theme.storyIds?.includes(s.id));
export const routesForTheme = (theme) => routes.filter((r) => theme.routeIds?.includes(r.id));





