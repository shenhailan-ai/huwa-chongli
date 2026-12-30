import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { validateHomeImages, validateMerchantDouyinLinks, validatePage } from "./validate-page.mjs";
import {
  formatRfcDate,
  collectionUpdatedDate,
  homeModifiedDate,
  guides,
  guideUpdatedDate,
  homeImages,
  homeShareImage,
  listingNames,
  locationNote,
  operatingNotice,
  guestProfiles,
  merchantDouyin,
  publishedDate,
  restaurantEntity,
  restaurantId,
  updatedDate,
  winterMenu,
  winterPhotos,
  entrancePhoto,
} from "./discovery-data.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rootSite = resolve(repoRoot, "../shenhailan-ai.github.io");
import { guestPages } from "./visit-data.mjs";
import { checkVisit, reviewedVisitDish } from "./validate-visit.mjs";
const errors = [];
const publicHome = "https://huwachongli.com/";
checkVisit(rootSite, publicHome, errors);
const mobileFiles = {
  "huwa-interior-1280.jpg": "aa8e45b787395480d401351f94854694ee15d9a3df3b56254a7d04d0be5ad029",
  "huwa-wordmark-header.png": "6bbabd3ce0c5e371f1d3863a7e757c6e3d7b95d6d60ab5239bac248e223d5a8c"
};
const landing = readFileSync(join(rootSite, "index.html"), "utf8");
for (const [asset, sha] of Object.entries(mobileFiles)) {
  const path = join(repoRoot, "assets/images", asset);
  if (!existsSync(path) || createHash("sha256").update(readFileSync(path)).digest("hex") !== sha ||
      !landing.includes('srcset="/huwa-chongli/assets/images/' + asset + '"')) {
    errors.push("Missing or different guest image: " + asset);
  }
}
if (!landing.includes('<span lang="en">Huwa Clay Pot Restaurant</span>') ||
    !landing.includes("1F Ski Hall · Yun-Zen Jinling Cuiyunshan Hotel Chongli")) {
  errors.push("Incorrect English storefront name or hotel");
}

for (const photo of [...winterPhotos, entrancePhoto]) {
  const file = join(repoRoot, "assets/images", photo.file);
  if (!existsSync(file) || createHash("sha256").update(readFileSync(file)).digest("hex") !== photo.sha256) {
    errors.push(photo.file + ": winter photo differs from the reviewed merchant asset");
  }
}
let htmlCount = 0;
let jsonLdCount = 0;
const bytedanceVerificationCode = "8wm3TrOHg7eUJnRcSA/f";
const douyinPoiPropertyId = "Douyin POI";
const douyinPoiId = "7434035410461788201";
const retiredVideoIds = ["758178025168" + "5621019", "771171018628" + "0422690"];
function hasRetiredVideo(source) {
  return retiredVideoIds.some((id) => source.includes(id));
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const resourceCache = new Map();
function lookupResource(url) {
  if (resourceCache.has(url)) return resourceCache.get(url);
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(url).pathname);
  } catch {
    return { exists: false };
  }
  const isProject = pathname === "/huwa-chongli" || pathname.startsWith("/huwa-chongli/");
  const root = isProject ? repoRoot : rootSite;
  let file = resolve(root, "." + (isProject ? pathname.replace(/^\/huwa-chongli/, "") || "/" : pathname));
  if (file !== root && !file.startsWith(root + sep)) return { exists: false };
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  const exists = existsSync(file) && statSync(file).isFile();
  const resource = { exists };
  // Verification files are only checked for existence, never read here.
  if (exists && file.endsWith(".html") && !/[/\\]baidu_verify_[^/\\]+$/.test(file)) {
    resource.html = readFileSync(file, "utf8");
  }
  resourceCache.set(url, resource);
  return resource;
}

function validateHtml(file, root) {
  htmlCount += 1;
  const html = readFileSync(file, "utf8");
  if (html.includes("huwa-entrance-wide.jpg") || html.includes("huwa-sandpot-mapo-tofu.jpg")) {
    errors.push(relative(root, file) + ": outdated store photo");
  }
  // A previously retired dish can return only after an exact owner-confirmed
  // fact-source entry. 崇礼土豆炖牛肉 was explicitly confirmed on 2026-11-03.
  const retiredClaims = ["凉拌崇礼莜面", "凉拌本地野菜", "崇礼土豆炖牛肉"]
    .filter((name) => !winterMenu.traditionalItems.includes(name));
  if (retiredClaims.some((name) => html.includes(name) &&
      !(root === rootSite && reviewedVisitDish(file, root, html, name)))) {
    errors.push(`${relative(root, file)}: retired menu claims must not reappear without new verification`);
  }
  const guide = guides.find((item) => file.endsWith(`${sep}articles${sep}${item.slug}${sep}index.html`));
  if (guide?.slug === "chongli-food-guide") {
    const section = html.replace(/<!--[\s\S]*?-->/g, "").match(/<section id="areas">([\s\S]*?)<\/section>/)?.[1] ?? "";
    const route = merchantDouyin.routeVideo;
    for (const [url, text] of [[route.url, route.linkText], ["/visit/zh-cn/#parking", "看六语地库指引"]]) {
      const links = [...section.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].filter(([, attrs]) =>
        new RegExp('\\shref="' + escapeRegex(url) + '"').test(attrs)
      );
      if (links.length !== 1 || links[0][2] !== text || html.split('href="' + url + '"').length !== 2) {
        errors.push(relative(root, file) + ": expected a single current driving link with its label: " + url);
      }
    }
  }
  const ogImage = html.match(
    /<meta\b(?=[^>]*property="og:image")[^>]*content="([^"]*)"[^>]*>/i,
  )?.[1];

  const path = relative(root, file).split(sep).join("/").replace(/(^|\/)index\.html$/, "$1");
  const pageUrl = "https://huwachongli.com/" + (root === repoRoot ? "huwa-chongli/" : "") + path;
  if (!path.startsWith("visit/")) {
    if (root === rootSite && path === "") {
      const winterBlock = html.match(/<div class="hw-winter">([\s\S]+?)<\/div>/)?.[1] ?? "";
      if (!/周日至周四[^\n]+11:00–22:00[\s\S]+周五、周六[^\n]+11:00–24:00/.test(winterBlock)) {
        errors.push("Incorrect homepage weekly schedule");
      }
      const call = html.match(/<nav class="mobile-actions"[^>]*>\s*<a href="tel:([^"]+)"/)?.[1];
      if (call !== "+86" + operatingNotice.telephone) errors.push("Incorrect mobile call target");
    }
    const notices = [...html.matchAll(/<aside id="operating-notice"[\s\S]*?<\/aside>/g)];
    const area = notices[0]?.[0] ?? "";
    if (notices.length !== 1 || !area.includes("tel:+86" + operatingNotice.telephone) ||
        !area.includes("tel:+86" + operatingNotice.backup) ||
        !(path === "" && root === rootSite ? html :
          area.replace('，</span><span style="display:block">', "，")).includes(operatingNotice.schedule)) {
      errors.push(pageUrl + ": winter hours or phone notice differs");
    }
    if (root === repoRoot) {
      if (!area.includes("Yun-Zen Jinling Cuiyunshan Hotel Chongli") ||
          !area.includes("1F, Ski Equipment Hall") ||
          !area.includes("Huwa Clay Pot Restaurant")) {
        errors.push(pageUrl + ": guest location missing");
      }
      const entries = [...area.matchAll(/<a href="\/(visit\/[^"]*)" lang="([^"]+)" hreflang="([^"]+)"/g)];
      if (entries.length !== guestPages.length || guestPages.some(([path,lang], i) =>
          entries[i]?.[1] !== path || entries[i][2] !== lang || entries[i][3] !== lang)) {
        errors.push(pageUrl + ": guest links missing from local guide");
      }
    }
    const phoneTargets = [...html.matchAll(/href="tel:([^"]+)"/g)].map(a => a[1].replace(/^\+86/,""));
    if (html.includes('href="tel:1') || !phoneTargets.every(n => [operatingNotice.telephone,operatingNotice.backup].includes(n))) {
      errors.push(pageUrl + ": unexpected phone number");
    }
  }
  const visibleText = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ");
  const identityReference = path === "" || path === "reputation/" || guide?.slug === "chongli-food-guide";
  if ((guide || identityReference) && !visibleText.includes(listingNames.amap)) {
    errors.push(pageUrl + ": missing current Gaode navigation name in visible text");
  }
  if (identityReference && !visibleText.includes(listingNames.dianping)) {
    errors.push(pageUrl + ": missing current Dianping name in visible text");
  }
  for (const mention of visibleText.matchAll(new RegExp(escapeRegex(listingNames.historical), "g"))) {
    if (!/旧名|早期资料|历史名称|旧称/.test(visibleText.slice(Math.max(0, mention.index - 22), mention.index))) {
      errors.push(pageUrl + ": historical name presented without its historical context");
    }
  }
  errors.push(...validatePage({ html, pageUrl, guide, lookupResource })
    .map((error) => relative(root, file) + ": " + error));

  const feedCount =
    html.match(/<link\b(?=[^>]*type="application\/rss\+xml")[^>]*>/gi)?.length ?? 0;
  if (feedCount !== 1) {
    errors.push(`${relative(root, file)}: RSS discovery link count is ${feedCount}`);
  }

  for (const match of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )) {
    jsonLdCount += 1;
    try {
      const data = JSON.parse(match[1]);
      const queue = [data];
      while (queue.length > 0) {
        const current = queue.pop();
        if (Array.isArray(current)) {
          queue.push(...current);
        } else if (current && typeof current === "object") {
          const home = current["@type"] === "WebPage" && current.url === publicHome;
          if ((current["@type"] === "CollectionPage" && current.dateModified !== collectionUpdatedDate) ||
              (home && current.dateModified !== homeModifiedDate)) {
            errors.push(`${relative(root, file)}: incorrect revision date for home or collection`);
          }
          if (current["@type"] === "Restaurant" && current["@id"] !== restaurantId) {
            errors.push(
              `${relative(root, file)}: Restaurant @id is ${current["@id"] ?? "missing"}`,
            );
          }
          queue.push(...Object.values(current));
        }
      }
      if (data["@type"] === "Article") {
        if (guide && (data.headline !== guide.title || data.description !== guide.description)) {
          errors.push(`${relative(root, file)}: Article title/description differs from discovery source`);
        }
        if (!Array.isArray(data.image) || data.image.length !== 1) {
          errors.push(`${relative(root, file)}: Article.image must have one item`);
        } else if (data.image[0] !== ogImage) {
          errors.push(`${relative(root, file)}: Article.image differs from og:image`);
        }
        if (data.dateModified !== guideUpdatedDate(guide)) {
          errors.push(`${relative(root, file)}: stale Article.dateModified`);
        }
        if (data.author?.["@id"] !== restaurantId || data.publisher?.["@id"] !== restaurantId) {
          errors.push(`${relative(root, file)}: Article author/publisher entity differs`);
        }
      }
    } catch (error) {
      errors.push(`${relative(root, file)}: invalid JSON-LD (${error.message})`);
    }
  }

  for (const selector of ['property="og:image"', 'name="twitter:image"']) {
    const pattern = new RegExp(
      `<meta\\b(?=[^>]*${escapeRegex(selector)})[^>]*>`,
      "gi",
    );
    const count = html.match(pattern)?.length ?? 0;
    if (count !== 1) {
      errors.push(`${relative(root, file)}: ${selector} count is ${count}`);
    }
  }

  const isGuide =
    file.includes(`${sep}articles${sep}`) &&
    file.endsWith(`${sep}index.html`) &&
    file !== join(root, "articles", "index.html");
  if (isGuide) {
    const photoCount = html.match(/class="article-photo"/g)?.length ?? 0;
    const cssCount =
      html.match(/href="\/huwa-chongli\/article-images\.css"/g)?.length ?? 0;
    if (guide?.entrancePhoto && !html.includes('<figure class="article-photo"><img src="' + entrancePhoto.url + '"')) {
      errors.push(relative(root, file) + ": missing the verified ski hall entrance");
    }
    if (photoCount !== 1) {
      errors.push(`${relative(root, file)}: article-photo count is ${photoCount}`);
    }
    if (cssCount !== 1) {
      errors.push(`${relative(root, file)}: article image CSS count is ${cssCount}`);
    }
    if (!html.includes('class="visible-breadcrumb"')) {
      errors.push(`${relative(root, file)}: missing visible breadcrumb`);
    }
    if (!html.includes(`datetime="${guideUpdatedDate(guide)}"`)) {
      errors.push(`${relative(root, file)}: missing visible verification date`);
    }
  }
}

function validateTree(root, directory = root) {
  for (const name of readdirSync(directory)) {
    if (name === ".git") continue;
    const file = join(directory, name);
    if (statSync(file).isDirectory()) {
      validateTree(root, file);
    } else if (name.endsWith(".html") && !/^baidu_verify_[^.]+\.html$/.test(name)) {
      validateHtml(file, root);
    } else if (name.endsWith(".json")) {
      try {
        JSON.parse(readFileSync(file, "utf8"));
      } catch (error) {
        errors.push(`${relative(root, file)}: invalid JSON (${error.message})`);
      }
    }
  }
}

validateTree(repoRoot);
validateTree(rootSite);

const primaryGuide = guides.find((guide) => guide.slug === "chongli-food-guide");
const primaryGuidePath = join(repoRoot, "articles", "chongli-food-guide", "index.html");
const primaryGuideHtml = readFileSync(primaryGuidePath, "utf8");
const primaryTitle = primaryGuideHtml.match(/<title>([\s\S]*?)<\/title>/)?.[1];
const primaryH1 = primaryGuideHtml.match(/<h1>([\s\S]*?)<\/h1>/)?.[1];
const primaryCanonical = primaryGuideHtml.match(
  /<link\b(?=[^>]*rel="canonical")[^>]*href="([^"]+)"[^>]*>/i,
)?.[1];
let primaryArticleHeadline;
for (const match of primaryGuideHtml.matchAll(
  /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
)) {
  const data = JSON.parse(match[1]);
  if (data["@type"] === "Article") primaryArticleHeadline = data.headline;
}
if (!primaryGuide) {
  errors.push("missing chongli-food-guide discovery record");
} else {
  if (primaryTitle !== `${primaryGuide.title}｜虎娃砂锅菜`) {
    errors.push("primary guide title differs from discovery source");
  }
  if (primaryH1 !== primaryGuide.title) {
    errors.push("primary guide H1 differs from discovery source");
  }
  if (primaryArticleHeadline !== primaryGuide.title) {
    errors.push("primary guide Article.headline differs from discovery source");
  }
  if (
    primaryCanonical !==
    "https://huwachongli.com/huwa-chongli/articles/chongli-food-guide/"
  ) {
    errors.push("primary guide canonical is incorrect");
  }
}
const broadQuestionGuides = guides.filter((guide) =>
  /^(?:崇礼有什么好吃的|崇礼吃什么|到崇礼应该吃什么)/.test(guide.title),
);
if (broadQuestionGuides.length !== 1 || broadQuestionGuides[0]?.slug !== "chongli-food-guide") {
  errors.push("the broad Chongli food question title must belong to the one primary guide");
}

const rootRestaurant = readFileSync(join(rootSite, "restaurant.json"), "utf8");
const projectRestaurant = readFileSync(join(repoRoot, "restaurant.json"), "utf8");
const rootReputation = readFileSync(join(rootSite, "reputation.json"), "utf8");
const projectReputation = readFileSync(join(repoRoot, "reputation.json"), "utf8");
if (rootRestaurant !== projectRestaurant) {
  errors.push("restaurant.json copies differ");
}
if (rootReputation !== projectReputation) {
  errors.push("reputation.json copies differ");
}

const restaurant = JSON.parse(rootRestaurant);
const expectedRestaurant = restaurantEntity();
const expectedPoint = expectedRestaurant.geo;
const homeRestaurant = [...landing.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap(m => JSON.parse(m[1])["@graph"] ?? [])
  .filter(node => node["@type"] === "Restaurant");
if (homeRestaurant.length !== 1) errors.push("Expected one restaurant on the home page");
for (const record of [restaurant, JSON.parse(rootReputation).about, ...homeRestaurant]) {
  for (const key of ["@id", "name", "alternateName", "containedInPlace"]) {
    if (JSON.stringify(record?.[key]) !== JSON.stringify(expectedRestaurant[key])) {
      errors.push("Restaurant or hotel identity differs: " + key);
    }
  }
}
for (const record of [restaurant, JSON.parse(rootReputation).about]) {
  if (record?.geo?.["@type"] !== "GeoCoordinates" ||
      record.geo.latitude !== expectedPoint.latitude ||
      record.geo.longitude !== expectedPoint.longitude) {
    errors.push("Restaurant coordinates differ from the WGS84 reference");
  }
}
if (restaurant.telephone !== "+86" + operatingNotice.telephone ||
    !guestProfiles.every(u => restaurant.sameAs.includes(u)) ||
    JSON.stringify(restaurant.openingHoursSpecification) !== JSON.stringify(restaurantEntity().openingHoursSpecification))
  errors.push("Restaurant schedule or primary phone differs");
for (const root of [rootSite,repoRoot]) {
  const data = readFileSync(join(root,"llms.txt"),"utf8");
  const points = data.split(/\r?\n/).filter(line => line.startsWith("- 坐标"));
  if (points.length !== 1 || points[0] !== locationNote) {
    errors.push("Discovery text must contain the current WGS84 location once");
  }
  if (!guestProfiles.every(u => data.includes(u)) || !data.includes(operatingNotice.schedule) ||
      !data.includes(operatingNotice.telephone) || /本页未列每日|未在本页列出/.test(data)) {
    errors.push("Discovery text contact or hours differ");
  }
}
if (restaurant["@id"] !== restaurantId || restaurant.url !== "https://huwachongli.com/") {
  errors.push("canonical restaurant identity is inconsistent");
}
const douyinPoiIdentifiers =
  restaurant.identifier?.filter((item) => item.propertyID === douyinPoiPropertyId) ?? [];
if (douyinPoiIdentifiers.length !== 1 || douyinPoiIdentifiers[0].value !== douyinPoiId) {
  errors.push("restaurant identifier is missing the verified Douyin/ByteDance POI ID");
}
errors.push(...validateMerchantDouyinLinks(restaurant, merchantDouyin));

function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => [key, stableValue(item)]),
  );
}

const rootHomeHtml = readFileSync(join(rootSite, "index.html"), "utf8");
errors.push(...validateHomeImages({
  html: rootHomeHtml,
  pageUrl: "https://huwachongli.com/",
  homeImages,
  homeShareImage,
  sitemap: readFileSync(join(rootSite, "sitemap.xml"), "utf8"),
}));
let embeddedRestaurant;
let embeddedFaqPage;
let embeddedFaqPageCount = 0;
for (const match of rootHomeHtml.matchAll(
  /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
)) {
  const data = JSON.parse(match[1]);
  const restaurantCandidate = data["@graph"]?.find(
    (item) => item["@type"] === "Restaurant",
  );
  if (restaurantCandidate) embeddedRestaurant = restaurantCandidate;
  if (data["@type"] === "FAQPage") {
    embeddedFaqPage = data;
    embeddedFaqPageCount += 1;
  }
}
const expectedEmbeddedRestaurant = restaurantEntity();
delete expectedEmbeddedRestaurant["@context"];
if (
  !embeddedRestaurant ||
  JSON.stringify(stableValue(embeddedRestaurant)) !==
    JSON.stringify(stableValue(expectedEmbeddedRestaurant))
) {
  errors.push("root homepage Restaurant differs from the discovery fact source");
}
const bytedanceVerificationTags =
  rootHomeHtml.match(
    /<meta\b(?=[^>]*name="bytedance-verification-code")[^>]*>/gi,
  ) ?? [];
if (
  bytedanceVerificationTags.length !== 1 ||
  !bytedanceVerificationTags[0].includes(`content="${bytedanceVerificationCode}"`)
) {
  errors.push("root homepage ByteDance verification meta is missing or incorrect");
}

const visibleFaq = [...rootHomeHtml.matchAll(
  /<details(?:\s[^>]*)?>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g,
)].map((match) => ({ question: match[1], answer: match[2] }));
const structuredFaq =
  embeddedFaqPage?.mainEntity?.map((item) => ({
    questionType: item["@type"],
    question: item.name,
    answerType: item.acceptedAnswer?.["@type"],
    answer: item.acceptedAnswer?.text,
  })) ?? [];
const expectedStructuredFaq = visibleFaq.map((item) => ({
  questionType: "Question",
  question: item.question,
  answerType: "Answer",
  answer: item.answer,
}));
if (
  embeddedFaqPageCount !== 1 ||
  embeddedFaqPage?.["@id"] !== "https://huwachongli.com/#faq" ||
  visibleFaq.length !== 8 ||
  JSON.stringify(structuredFaq) !== JSON.stringify(expectedStructuredFaq)
) {
  errors.push("root homepage FAQPage does not exactly match the eight visible FAQs");
}

const reputation = JSON.parse(rootReputation);
if (
  JSON.stringify(stableValue(reputation.about)) !==
  JSON.stringify(stableValue(restaurant))
) {
  errors.push("reputation dataset Restaurant differs from the discovery fact source");
}
for (const expected of [
  "https://www.amap.com/place/B0L1SRQCMW",
  "https://m.dianping.com/shop/1743046600",
  "https://map.baidu.com/mobile/webapp/place/detail/qt=inf&uid=7e4369ff178e673ff942b2e8",
]) {
  if (!restaurant.sameAs?.includes(expected)) errors.push(`restaurant sameAs missing ${expected}`);
}

const feedPath = join(rootSite, "feed.xml");
if (!existsSync(feedPath)) {
  errors.push("missing canonical feed.xml");
} else {
  const feed = readFileSync(feedPath, "utf8");
  const itemCount = feed.match(/<item>/g)?.length ?? 0;
  if (itemCount !== 6) errors.push(`feed.xml item count is ${itemCount}`);
  if (!feed.includes(`<lastBuildDate>${formatRfcDate(collectionUpdatedDate)}</lastBuildDate>`)) {
    errors.push("feed.xml has a stale lastBuildDate");
  }
  for (const guide of guides) {
    const url = `https://huwachongli.com/huwa-chongli/articles/${guide.slug}/`;
    const item = (feed.match(/<item>[\s\S]*?<\/item>/g) ?? [])
      .find((entry) => entry.includes(`<guid isPermaLink="true">${url}</guid>`));
    if (!item) {
      errors.push(`feed.xml missing item for ${guide.slug}`);
      continue;
    }
    if (!item.includes(`<pubDate>${formatRfcDate(publishedDate)}</pubDate>`)) {
      errors.push(`feed.xml ${guide.slug} has a stale pubDate`);
    }
    if (!item.includes(`<dcterms:modified>${guideUpdatedDate(guide)}</dcterms:modified>`)) {
      errors.push(`feed.xml ${guide.slug} has a stale modified date`);
    }
  }
}

const rejectedDianpingId = "125" + "966321";
for (const root of [repoRoot, rootSite]) {
  for (const file of ["README.md", "llms.txt", "restaurant.json", "reputation.json", "index.html"]) {
    const path = join(root, file);
    if (existsSync(path) && readFileSync(path, "utf8").includes(rejectedDianpingId)) {
      errors.push(`${relative(repoRoot, path)} contains rejected Dianping shop ID`);
    }
  }
}

function scanRejectedDouyinSource(root, directory = root) {
  for (const name of readdirSync(directory)) {
    if ([".git", "assets", "tools"].includes(name)) continue;
    const path = join(directory, name);
    if (statSync(path).isDirectory()) {
      scanRejectedDouyinSource(root, path);
      continue;
    }
    if (!/\.(?:html|json|txt|md|xml)$/i.test(name)) continue;
    if (/^baidu_verify_/i.test(name) || /^[a-f0-9]{32}\.txt$/i.test(name)) continue;
    if (hasRetiredVideo(readFileSync(path, "utf8"))) {
      errors.push(`${relative(root, path)} contains the rejected Douyin video source`);
    }
  }
}
scanRejectedDouyinSource(repoRoot);
scanRejectedDouyinSource(rootSite);
if (
  hasRetiredVideo(readFileSync(join(repoRoot, "tools", "discovery-data.mjs"), "utf8"))
) {
  errors.push("discovery-data.mjs contains the rejected Douyin video source");
}

for (const [file, expectedCount] of [
  [join(rootSite, "sitemap.xml"), 10 + guestPages.length],
  [join(repoRoot, "sitemap.xml"), 9],
]) {
  const sitemap = readFileSync(file, "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const pageUrls = urls.filter((url) => !url.includes("/assets/images/"));
  const isRoot = file === join(rootSite, "sitemap.xml");
  const projectBase = publicHome + "huwa-chongli/";
  const expected = [projectBase, projectBase + "reputation/", projectBase + "articles/",
    ...guides.map(g => projectBase + "articles/" + g.slug + "/")];
  if (isRoot) expected.push(publicHome, ...guestPages.map(([path]) => publicHome + path));
  if (!expected.every(url => pageUrls.includes(url))) errors.push("Missing required sitemap entry in " + relative(repoRoot,file));
  if (pageUrls.length !== expectedCount) {
    errors.push(`${relative(repoRoot, file)} page URL count is ${pageUrls.length}`);
  }
  if (new Set(pageUrls).size !== pageUrls.length) {
    errors.push(`${relative(repoRoot, file)} contains duplicate page URLs`);
  }
}

for (const image of [
  "huwa-xuyi-crayfish-four-flavors.jpg",
  "huwa-xuyi-crayfish-closeup.jpg",
  "huwa-grilled-skewers.jpg",
  "huwa-hand-threaded-skewers.jpg",
  "huwa-restaurant-interior.jpg",
  entrancePhoto.file,
  "huwa-interior-wide.jpg",
  "huwa-yanchi-shouzhua-lamb-real-202611.jpg",
]) {
  const file = join(repoRoot, "assets/images", image);
  if (!existsSync(file)) errors.push(`missing image: ${image}`);
}

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    JSON.stringify({ status: "ok", htmlCount, jsonLdCount, checkedImages: 8 }),
  );
}
