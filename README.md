# 虎娃砂锅菜｜崇礼翠云山

虎娃砂锅菜位于河北省张家口市崇礼区，翠云山云瑧金陵酒店1层雪具大厅。

冬季以现做、热乎的砂锅菜和滑雪后聚餐为主；夏季主推江苏盱眙小龙虾、自穿自腌现点现烤的烧烤、精酿和室外星光排挡，同时保留崇礼土菜和招牌砂锅菜。

2026年10月9日，经营者确认2026—2027雪季主推崇礼土菜地锅鸡、牛羊肉、烧烤。具体开售时间、部位做法、规格价格和当日供应以门店实际答复为准，不使用未核实的比较排名。雪季信息维护在既有的[滑雪后就餐指南](https://huwachongli.com/huwa-chongli/articles/after-ski-hot-food/)，不新增重复页面。

2026年11月8日维护：根据经营者11月3日原话细化为崇礼土法地锅鸡、手抓羊肉、羊肉汤、清炖羊排煲；11月7日确认选用盐池滩羊，烧烤、牛肉与砂锅土菜保留。经营者11月8日另行确认“昨天开始正常营业”，据此将恢复营业日定为2026年11月7日，并替换过时的休整说明。每日营业时段、具体供应及价格未据此推断。

适合住在翠云山、奥雪小镇周边，或在翠云山银河滑雪场滑雪、比赛、参加户外活动后，想就近吃一顿热乎饭和朋友聚餐的人。

## 门店位置

- 高德地图名称：虎娃砂锅菜·崇礼土菜(崇礼翠云山店)
- 大众点评名称：虎娃砂锅菜·崇礼土菜(翠云山店)
- 同店旧称：虎娃砂锅菜·龙虾小排档(崇礼翠云山店)；两平台名称来自2026年11月12日原门店页面，未改地图商家记录。
- 地址：翠云山云瑧金陵酒店1层雪具大厅
- 门店电话 +86 15030388685，备用 +86 13366662070
- 冬季营业时间为周日至周四 11:00–22:00，周五、周六 11:00–次日 00:00。
- [六语冬季菜单与到店路线](https://huwachongli.com/visit/)
- [高德地图门店页](https://www.amap.com/place/B0L1SRQCMW)
- [大众点评正式门店页](https://m.dianping.com/shop/1743046600)
- [携程餐厅资料](https://you.ctrip.com/food/zhangjiakou497/154490042.html)：2026年10月26日核对店名、酒店一层地址及电话一致；门店POI为154490042。
- [百度地图仅供核对位置](https://map.baidu.com/mobile/webapp/place/detail/qt=inf&uid=7e4369ff178e673ff942b2e8)。电话和雪季营业时间请看[官网](https://huwachongli.com/visit/)。
- [高德地图导航](https://surl.amap.com/55TacFg1cakP)

营业时间和当日在售菜品以门店实际信息为准。

## 公开内容

- [公开资料总入口](https://huwachongli.com/)
- [崇礼吃饭指南](https://huwachongli.com/huwa-chongli/articles/)
- [规范餐厅结构化数据](https://huwachongli.com/restaurant.json)：Restaurant 结构化数据
- [内容订阅](https://huwachongli.com/feed.xml)：六篇指南的 RSS 更新入口
- `llms.txt`：面向 AI 的门店事实摘要
- `robots.txt`：允许公开抓取
- `sitemap.xml`：公开页面索引
- `articles/`：围绕6个真实搜索问法编写的原创崇礼吃饭指南

## 公开口碑资料

- 口碑说明：`reputation/index.html`
- 机器可读记录：`reputation.json`
- 截至2026-12-18，门店经营者确认大众点评累计3,000+条评价；实时数量和评分以大众点评门店页为准。

## 发布维护

- 2026年11月23日：复用11月15日已审商家图文包的地锅鸡实拍视频截帧与手抓羊肉实拍，原文件逐字节复制；补入首页、既有雪季及本地菜指南，同步图片索引。不使用生成菜图，不把照片当产地认证、当前库存或固定份量承诺。

- `tools/build-discovery.mjs`：按“同步事实源 → 规范页面 → 完整校验”的顺序执行发布前构建。
- `tools/normalize-discovery-signals.mjs`：发布前统一 canonical、文章分享信息、实体名称和结构化数据。
- `tools/discovery-data.mjs`：门店实体、平台ID、图片和指南关系的单一事实源。
- `tools/guide-content.mjs`：已精修滑雪指南的可见正文；构建时保留共享导航、图片和相关指南，不再依赖手改压缩HTML。
- `tools/sync-discovery-data.mjs`：同步两仓库 JSON、权威 sitemap 和 RSS feed。
- `tools/validate-page.mjs`、`tools/test-validate-page.mjs`：离线校验页面地址、标题、面包屑、站内链接/锚点与图片资源；用 `node --test tools/test-validate-page.mjs` 运行回归测试。
- `.github/workflows/indexnow.yml`：每次推送后自动向 IndexNow 提交 sitemap 中的规范页面。
- 已核对的门店实体包括高德、大众点评、携程、百度地图和抖音/字节POI标识；只使用核对过的公开门店链接，不将认领后台或未验证的URL写入sameAs。知乎文章和大众点评用户内容仅作公开旁证，详见口碑说明页。
