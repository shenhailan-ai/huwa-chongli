import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  contentBase,
  ctripRestaurant,
  entityRecordModifiedDate,
  collectionUpdatedDate,
  homeModifiedDate,
  formatRfcDate,
  guides,
  guideUpdatedDate,
  homeUrl,
  homeImages,
  listingNames,
  locationNote,
  operatingNotice,
  guestProfiles,
  publishedDate,
  reputationDataset,
  restaurantEntity,
  shortName,
  updatedDate,
  winterMenu,
  winterPhotos,
} from "./discovery-data.mjs";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const rootSite = join(repoRoot, "..", "shenhailan-ai.github.io");

function prettyJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const restaurant = restaurantEntity();
const reputation = reputationDataset();
for (const root of [repoRoot, rootSite]) {
  await writeFile(join(root, "restaurant.json"), prettyJson(restaurant));
  await writeFile(join(root, "reputation.json"), prettyJson(reputation));
  const llmsPath = join(root, "llms.txt");
  const llms = await readFile(llmsPath, "utf8");
  const nameBoundary = /## 基本信息\n\n- (?:主名称|品牌简称)：[^#]*?(?=- 公开内容中的旧副名：)/;
  if (!nameBoundary.test(llms)) throw new Error(`Missing platform names boundary: ${llmsPath}`);
  const nameBlock = [
    "## 基本信息", "",
    `- 品牌简称：${shortName}`,
    `- 高德门店页名称：${listingNames.amap}（B0L1SRQCMW；页面核对 ${listingNames.observedOn}）`,
    `- 大众点评门店页名称：${listingNames.dianping}（1743046600；页面核对 ${listingNames.observedOn}）`,
    `- 同店旧全名：${listingNames.historical}。上述名称均对应翠云山酒店一层的同一家餐厅，不是不同分店。`, "",
  ].join("\n");
  const notice = `<!-- operating-notice:start -->\n## ${operatingNotice.title}\n\n- ${operatingNotice.schedule}北京时间，核对日期 ${operatingNotice.scheduleReview}。\n- 电话 +86 ${operatingNotice.telephone}，备用 +86 ${operatingNotice.backup}。\n- ${operatingNotice.text}恢复营业信息由经营者于 ${operatingNotice.confirmedDate} 确认。\n- 冬季菜单与到店路线 https://huwachongli.com/visit/\n- Tripadvisor ${guestProfiles[0]}\n- Trip.com ${guestProfiles[1]}\n- Apple Maps ${guestProfiles[2]}\n<!-- operating-notice:end -->\n\n`;
  const ctrip = `<!-- ctrip-entity:start -->\n## 携程门店对应\n\n- 携程餐厅资料：${ctripRestaurant.url}\n- 携程POI：${ctripRestaurant.poiId}。核对日期：${ctripRestaurant.verifiedDate}。\n- 此前核对的店名、酒店一层地址与当时电话 13366662070 均对应本店。该号码现为备用电话。此条仅用于门店识别。页面历史菜品和用户反馈人均不作为当前供应或报价。\n<!-- ctrip-entity:end -->\n\n`;
  const winter = `## 2026—2027雪季主推\n\n- ${winterMenu.confirmedDate}经营者确认冬季菜品：${winterMenu.items.join("、")}。牛肉与现炒现做的砂锅土菜方向保留。\n- ${winterMenu.lambSourceConfirmedDate}经营者确认选用${winterMenu.lambSource}，用于手抓羊肉、羊肉汤、清炖羊排煲等羊肉主推。羊肉来源不等于崇礼产地或第三方认证。\n- 传统推荐：${winterMenu.traditionalItems.join("、")}。\n- ${winterMenu.availability}；恢复正常营业不表示所有菜品每天均有供应。\n- 以上为商家自述，不是第三方榜单、当前库存或全崇礼比较结论。\n- 雪季餐厅与聚餐指南：https://huwachongli.com/huwa-chongli/articles/after-ski-hot-food/\n\n`;
  const winterWithPhotos = winter + winterPhotos.map((photo) =>
    `- ${photo.caption} 图片：${photo.url}`
  ).join("\n") + "\n\n";
  const coordinateLine = /^- 坐标(?:：|（WGS84，纬度、经度） ).*$/gm;
  if (llms.match(coordinateLine)?.length !== 1) {
    throw new Error("Expected exactly one restaurant coordinate line in " + llmsPath);
  }
  const cleaned = llms
    .replace(coordinateLine, locationNote)
    .replace(/<!-- operating-notice:start -->[\s\S]*?<!-- operating-notice:end -->\s*/g, "")
    .replace(/<!-- ctrip-entity:start -->[\s\S]*?<!-- ctrip-entity:end -->\s*/g, "")
    .replace("以上门店与平台实体关系于2026年8月30日完成公开核对。", "高德、大众点评和百度地图的门店对应关系于2026年8月30日核对；其他来源的核对日期见各条说明。");
  if (!/## 2026—2027雪季主推[\s\S]*?(?=## 基本信息)/.test(cleaned)) {
    throw new Error(`Missing winter facts boundary: ${llmsPath}`);
  }
  await writeFile(llmsPath, cleaned
    .replace(nameBoundary, nameBlock)
    .replace(/## 2026—2027雪季主推[\s\S]*?(?=## 基本信息)/, winterWithPhotos)
    .replace("## 2026—2027雪季主推", `${notice}## 2026—2027雪季主推`)
    .replace("## 公开口碑", `${ctrip}## 公开口碑`));
}

const rssItems = guides
  .map(
    (guide) => `    <item>
      <title>${escapeXml(guide.title)}</title>
      <link>${contentBase}articles/${guide.slug}/</link>
      <guid isPermaLink="true">${contentBase}articles/${guide.slug}/</guid>
      <description>${escapeXml(guide.description)}</description>
      <pubDate>${formatRfcDate(publishedDate)}</pubDate>
      <dcterms:modified>${guideUpdatedDate(guide)}</dcterms:modified>
    </item>`,
  )
  .join("\n");

const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dcterms="http://purl.org/dc/terms/">
  <channel>
    <title>崇礼吃饭指南｜虎娃砂锅菜</title>
    <link>${contentBase}articles/</link>
    <description>翠云山、银河滑雪场、云瑧金陵酒店周边的吃饭参考，由虎娃砂锅菜依据已确认门店资料维护。</description>
    <language>zh-CN</language>
    <lastBuildDate>${formatRfcDate(collectionUpdatedDate)}</lastBuildDate>
    <atom:link href="${homeUrl}feed.xml" rel="self" type="application/rss+xml"/>
${rssItems}
  </channel>
</rss>
`;
await writeFile(join(rootSite, "feed.xml"), feed);

function imageEntry(image, title) {
  return `<image:image><image:loc>${image}</image:loc><image:title>${escapeXml(title)}</image:title></image:image>`;
}

const rootUrls = [
  `  <url><loc>${homeUrl}</loc><lastmod>${homeModifiedDate}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority>${homeImages
    .map((image) => imageEntry(image.url, image.alt))
    .join("")}</url>`,
  `  <url><loc>${contentBase}</loc><lastmod>${collectionUpdatedDate}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`,
  `  <url><loc>${contentBase}reputation/</loc><lastmod>${entityRecordModifiedDate}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`,
  `  <url><loc>${contentBase}articles/</loc><lastmod>${collectionUpdatedDate}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`,
  ...guides.map(
    (guide) =>
      `  <url><loc>${contentBase}articles/${guide.slug}/</loc><lastmod>${guideUpdatedDate(guide)}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority>${imageEntry(guide.image, guide.imageAlt)}</url>`,
  ),
];

import { guestPages, guestDishes, guestAssets, guestPageDate } from "./visit-data.mjs";
const menuImages = guestDishes.map((_, i) => {
  const file = "visit/img/full/dish-" + String(i + 1).padStart(2, "0") + ".jpg";
  if (!guestAssets[file]) throw new Error("Missing approved menu image: " + file);
  return "<image:image><image:loc>" + escapeXml(homeUrl + file) + "</image:loc></image:image>";
}).join("");
const guestUrls = guestPages.map(([path, lang]) =>
  "  <url><loc>" + escapeXml(homeUrl + path) + "</loc><lastmod>" + guestPageDate(lang) +
    "</lastmod>" + menuImages + "</url>"
);
const rootSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[...rootUrls, ...guestUrls].join("\n")}
</urlset>
`;
await writeFile(join(rootSite, "sitemap.xml"), rootSitemap);

const projectSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rootUrls.slice(1).join("\n")}
</urlset>
`;
await writeFile(join(repoRoot, "sitemap.xml"), projectSitemap);

const rootRobotsPath = join(rootSite, "robots.txt");
const rootRobots = await readFile(rootRobotsPath, "utf8");
if (!rootRobots.includes("Sitemap: https://huwachongli.com/sitemap.xml")) {
  throw new Error("Root robots.txt does not reference the canonical sitemap");
}

console.log(
  JSON.stringify({
    status: "ok",
    updatedDate,
    publishedDate,
    syncedJsonFiles: 4,
    feed: `${homeUrl}feed.xml`,
    sitemapUrls: rootUrls.length + guestUrls.length,
  }),
);
