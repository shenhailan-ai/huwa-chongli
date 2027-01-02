import test from "node:test";
import { checkGuestLinks } from "./validate-visit.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { parseSrcset, validateHomeImages, validateMerchantDouyinLinks, validatePage } from "./validate-page.mjs";
import { guides, guideUpdatedDate, updatedDate, collectionUpdatedDate, listingNames, winterMenu, winterPhotos, homeImages, entrancePhoto, homeShareImage, operatingNotice, merchantDouyin, publicSources, restaurantEntity, reputationDataset } from "./discovery-data.mjs";
import { guestDishes, guestPages, guestAssets, guestContentDate, guestPageDate } from "./visit-data.mjs";
import { guideContent } from "./guide-content.mjs";

const origin = "https://huwachongli.com";
const pageUrl = origin + "/huwa-chongli/articles/example/";
const guide = { title: "砂锅与堂食指南" };
const image = origin + "/huwa-chongli/assets/images/food.jpg";
const smallImage = origin + "/huwa-chongli/assets/images/food-small.webp";
const otherPage = origin + "/huwa-chongli/articles/other/";

function fixture({ article = {}, breadcrumb = {}, extra = "", graph = false } = {}) {
  const articleData = {
    "@type": "Article",
    headline: guide.title,
    mainEntityOfPage: pageUrl,
    image: [image],
    ...article,
  };
  const breadcrumbData = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "虎娃", item: origin + "/" },
      { "@type": "ListItem", position: 2, name: guide.title, item: pageUrl, ...breadcrumb },
    ],
  };
  const schemas = graph ? { "@graph": [articleData, breadcrumbData] } : [articleData, breadcrumbData];
  return '<html><head><title>' + guide.title + '｜虎娃砂锅菜</title>' +
    '<link href="' + pageUrl + '" rel="canonical">' +
    '<meta content="' + pageUrl + '" property="og:url">' +
    '<meta property="og:image" content="' + image + '">' +
    '<script type="application/ld+json">' + JSON.stringify(schemas) + '</script>' +
    '</head><body><h1 class="headline">' + guide.title + '</h1>' +
    '<nav class="visible-breadcrumb"><a href="/">虎娃</a>' +
    '<span aria-current="page">' + guide.title + '</span></nav>' +
    '<section id="位置"><a href="#%E4%BD%8D%E7%BD%AE">位置</a></section>' +
    '<img src="' + image + '" srcset="' + smallImage + ' 480w, ' + image + ' 1200w">' +
    extra + '</body></html>';
}

function check(html, { absent = [], onLookup, expectedGuide = guide } = {}) {
  const resources = new Map([
    [origin + "/", { exists: true, html: '<section id="location"></section>' }],
    [pageUrl, { exists: true, html }],
    [otherPage, { exists: true, html: '<h1 id="晚饭">晚饭</h1><a name="legacy"></a>' }],
    [image, { exists: true }],
    [smallImage, { exists: true }],
  ]);
  for (const missing of absent) resources.delete(missing);
  return validatePage({
    html, pageUrl, guide: expectedGuide,
    lookupResource(url) {
      onLookup?.(url);
      return resources.get(url) ?? { exists: false };
    },
  });
}

function hasError(errors, pattern) {
  assert.ok(errors.some((error) => pattern.test(error)), JSON.stringify(errors));
}

test("valid guide supports nested schema, absolute images and width srcset", () => {
  assert.deepEqual(check(fixture({ graph: true })), []);
});

test("all page identities are checked even when canonical and og:url agree on the wrong page", () => {
  const html = fixture().replaceAll(pageUrl, otherPage);
  const errors = check(html);
  hasError(errors, /canonical must/);
  hasError(errors, /og:url must/);
  hasError(errors, /Article.mainEntityOfPage/);
  hasError(errors, /last breadcrumb URL/);
});

test("duplicate canonical or og:url is rejected", () => {
  hasError(check(fixture({ extra: '<link rel="canonical" href="' + pageUrl + '">' })), /canonical must/);
  hasError(check(fixture({ extra: '<meta property="og:url" content="' + pageUrl + '">' })), /og:url must/);
});

test("Article WebPage object form resolves its page identity", () => {
  assert.deepEqual(check(fixture({ article: { mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl } } })), []);
  hasError(check(fixture({ article: { mainEntityOfPage: { "@id": otherPage } } })), /Article.mainEntityOfPage/);
});

test("missing Article fails for every guide", () => {
  hasError(check(fixture().replace('"@type":"Article"', '"@type":"WebPage"')), /guide must have one Article/);
});

test("each guide title, H1 and Article headline follow the source data", () => {
  hasError(check(fixture().replace('<title>' + guide.title, '<title>旧标题')), /^title differs/);
  hasError(check(fixture().replace('<h1 class="headline">' + guide.title, '<h1>旧标题')), /^H1 differs/);
  hasError(check(fixture({ article: { headline: "旧标题" } })), /Article.headline differs/);
});

test("visible and structured breadcrumb names must follow the guide", () => {
  hasError(check(fixture().replace('aria-current="page">' + guide.title, 'aria-current="page">旧标题')), /visible breadcrumb differs/);
  hasError(check(fixture({ breadcrumb: { name: "旧标题" } })), /last breadcrumb name differs/);
});

test("breadcrumb must be present with sequential positions and this page at the end", () => {
  hasError(check(fixture().replace('"@type":"BreadcrumbList"', '"@type":"ItemList"')), /must have one BreadcrumbList/);
  hasError(check(fixture({ breadcrumb: { position: 4 } })), /positions must be sequential/);
  hasError(check(fixture({ breadcrumb: { item: otherPage } })), /last breadcrumb URL/);
});

test("inline heading markup and numeric entities preserve the visible title", () => {
  const html = fixture().replace('<h1 class="headline">' + guide.title, '<h1><strong>砂锅</strong>&#19982;堂食指南');
  assert.deepEqual(check(html), []);
});

test("single-quoted href attributes and encoded fragments are checked", () => {
  assert.deepEqual(check(fixture({ extra: "<a href='" + otherPage + "#%E6%99%9A%E9%A5%AD'>晚饭</a>" })), []);
  hasError(check(fixture({ extra: "<a href='" + otherPage + "#missing'>晚饭</a>" })), /missing fragment/);
});

test("legacy named anchors and text fragments are supported", () => {
  assert.deepEqual(check(fixture({ extra: '<a href="' + otherPage + '#legacy">旧锚点</a><a href="/#:~:text=虎娃">文字定位</a>' })), []);
});

test("missing local page and same-page anchor fail", () => {
  hasError(check(fixture({ extra: '<a href="/missing/">链接</a>' })), /missing local resource \/missing\//);
  hasError(check(fixture({ extra: '<a href="#missing">链接</a>' })), /missing fragment/);
});

test("invalid fragment encoding fails cleanly", () => {
  hasError(check(fixture({ extra: '<a href="#%ZZ">链接</a>' })), /invalid fragment encoding/);
});

test("absolute image source and every srcset candidate must exist", () => {
  hasError(check(fixture(), { absent: [image] }), /img.src: missing local resource/);
  hasError(check(fixture(), { absent: [smallImage] }), /img.srcset: missing local resource/);
});

test("density srcset with relative paths and preload candidates is checked", () => {
  const html = fixture({ extra: '<picture><source srcset="../../assets/images/food-small.webp 1x, ../../assets/images/food.jpg 2x"></picture>' +
    '<link rel="preload" as="image" imagesrcset="' + smallImage + ' 480w, ' + image + ' 1200w">' });
  assert.deepEqual(check(html), []);
  hasError(check(html, { absent: [smallImage] }), /preload.imagesrcset: missing/);
});

test("invalid or empty srcset descriptors fail", () => {
  hasError(check(fixture({ extra: '<img srcset="">' })), /empty srcset/);
  hasError(check(fixture({ extra: '<img srcset="' + image + ' 0w">' })), /invalid srcset descriptor/);
  hasError(check(fixture({ extra: '<img srcset="' + image + ' 2x 800w">' })), /invalid srcset descriptor/);
});

test("data URLs containing commas are parsed without treating their data as local files", () => {
  assert.deepEqual(parseSrcset("data:image/png;base64,AAAA 1x, /photo.jpg 2x"), [
    { url: "data:image/png;base64,AAAA", descriptor: "1x" },
    { url: "/photo.jpg", descriptor: "2x" },
  ]);
  assert.deepEqual(check(fixture({ extra: '<img srcset="data:image/png;base64,AAAA 1x, ' + image + ' 2x">' })), []);
});

test("metadata and nested ImageObject URLs are checked", () => {
  hasError(check(fixture().replace('property="og:image" content="' + image, 'property="og:image" content="' + origin + '/missing.jpg')), /metadata image: missing/);
  hasError(check(fixture({ article: { image: { "@type": "ImageObject", contentUrl: origin + "/missing.jpg" } } })), /ImageObject.contentUrl: missing/);
});

test("HTTP and www internal links are reported without network access", () => {
  hasError(check(fixture({ extra: '<a href="http://huwachongli.com/">首页</a>' })), /canonical HTTPS origin/);
  hasError(check(fixture({ extra: '<img src="https://www.huwachongli.com/huwa-chongli/assets/images/food.jpg">' })), /canonical HTTPS origin/);
});

test("external links, mail and telephone never invoke resource lookup", () => {
  const checked = [];
  const html = fixture({ extra: '<a href="https://example.com/a">外链</a><a href="tel:123">电话</a><a href="mailto:a@example.com">邮箱</a><img src="https://example.com/photo.jpg">' });
  assert.deepEqual(check(html, { onLookup: (url) => checked.push(url) }), []);
  assert.ok(checked.every((url) => url.startsWith(origin + "/")));
});

test("HTML comments cannot supply canonical tags or missing anchor targets", () => {
  assert.deepEqual(check(fixture({ extra: '<!-- <link rel="canonical" href="/wrong/"> -->' })), []);
  hasError(check(fixture({ extra: '<!-- <section id="missing"></section> --><a href="#missing">链接</a>' })), /missing fragment/);
});

test("above-fold eager images are allowed without mandatory lazy loading", () => {
  assert.deepEqual(check(fixture().replace('<img src=', '<img loading="eager" fetchpriority="high" src=')), []);
});

const entranceCaption = "到酒店一层雪具大厅，沿走廊直走，右手边就是虎娃的红招牌。";

test("two entrance guides use the in-hotel red sign and a landscape share image", () => {
  for (const slug of ["chongli-food-guide", "jinling-hotel-nearby-food"]) {
    const entry = guides.find((item) => item.slug === slug);
    assert.equal(entry.imageCaption, entranceCaption, slug);
    assert.equal(entry.entrancePhoto, entrancePhoto);
    const interior = homeImages.find(({ file }) => file === "huwa-interior-wide.jpg");
    assert.equal(entry.image, interior.url);
    assert.equal(entry.imageAlt, interior.alt);
    assert.equal(entry.imageWidth, interior.width);
    assert.equal(entry.imageHeight, interior.height);
    assert.notEqual(entry.image, homeShareImage.url);
    assert.ok(!entry.imageAlt.includes("报价"), "Keep the descriptive alt separate from the caption");
  }
});

test("declared article photo captions must be visible and match their source", () => {
  const expectedGuide = { ...guide, imageCaption: entranceCaption };
  const photo = '<figure class="article-photo"><img src="' + image +
    '"><figcaption>' + entranceCaption + '</figcaption></figure>';
  assert.deepEqual(check(fixture({ extra: photo }), { expectedGuide }), []);
  for (const extra of ["", photo.replace(entranceCaption, "门店入口实拍"), photo + photo,
    '<!-- ' + photo + ' -->', photo.replace('class="article-photo"', 'class="other-photo"')]) {
    hasError(check(fixture({ extra }), { expectedGuide }), /article photo caption differs/);
  }
});

test("article photo caption checks preserve descriptive alt and unrelated guide behavior", () => {
  const expectedGuide = { ...guide, imageCaption: entranceCaption };
  const photo = '<figure class="article-photo"><img src="' + image +
    '" alt="门店入口实拍"><figcaption><span>' + entranceCaption + '</span></figcaption></figure>';
  assert.deepEqual(check(fixture({ extra: photo }), { expectedGuide }), []);
  assert.deepEqual(check(fixture()), []);
});

const homeImage = { url: image, width: 1200, height: 800, alt: "真实砂锅" };
function homeFixture() {
  return {
    pageUrl: origin + "/",
    homeImages: [homeImage],
    homeShareImage: homeImage,
    html: '<meta property="og:image" content="' + image + '">' +
      '<meta name="twitter:image" content="' + image + '">' +
      '<meta property="og:image:width" content="1200">' +
      '<meta property="og:image:height" content="800">' +
      '<meta property="og:image:alt" content="真实砂锅">' +
      '<meta name="twitter:image:alt" content="真实砂锅">' +
      '<img src="/huwa-chongli/assets/images/food.jpg">',
    sitemap: '<urlset><url><loc>' + origin + '/</loc><image:image><image:loc>' +
      image + '</image:loc></image:image></url></urlset>',
  };
}

test("homepage metadata and image sitemap match actual page imagery", () => {
  assert.deepEqual(validateHomeImages(homeFixture()), []);
});

test("the homepage and all six winter menus preview the same reviewed chicken artwork", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  const file = "visit/img/huwa-chongli-share.jpg";
  const url = new URL(file, origin).href;
  assert.deepEqual(homeShareImage, { url, width: 1200, height: 900, alt: "崇礼土法地锅鸡" });
  const bytes = readFileSync(new URL(file, root));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), guestAssets[file]);
  assert.equal(guestPages.length, 6);
  for (const [path, lang] of [["", "zh-CN"], ...guestPages]) {
    const html = readFileSync(new URL(path + "index.html", root), "utf8");
    for (const tag of ['property="og:image"', 'name="twitter:image"']) {
      assert.ok(html.includes(tag + ' content="' + url + '"'), lang + " share image");
    }
    assert.ok(html.includes('property="og:image:width" content="1200"'), lang + " width");
    assert.ok(html.includes('property="og:image:height" content="900"'), lang + " height");
  }
});

test("keep both preview descriptions current and reject conflicting earlier tags", () => {
  const input = homeFixture();
  const alt = '<meta name="twitter:image:alt" content="真实砂锅">';
  for (const replacement of ["", alt.replace("真实砂锅", "堂食环境")]) {
    const html = input.html.replace(alt, replacement);
    hasError(validateHomeImages({ ...input, html }), /dimensions\/alt differ/);
  }
  const stale = '<meta property="og:image" content="' + smallImage + '">';
  hasError(validateHomeImages({ ...input, html: stale + input.html }), /duplicate homepage share field/);
  const comment = "<!--" + stale + "-->";
  assert.deepEqual(validateHomeImages({ ...input, html: comment + input.html }), []);
});

test("preserve the photos on the page when only the shared thumbnail changes", () => {
  const input = homeFixture();
  const next = { ...input, homeShareImage };
  hasError(validateHomeImages(next), /OG\/Twitter image differs/);
  next.html = input.html.replaceAll(image, homeShareImage.url).replace('content="800"', 'content="900"')
    .replaceAll("真实砂锅", homeShareImage.alt);
  assert.deepEqual(validateHomeImages(next), []);
  hasError(validateHomeImages({ ...next, html: next.html.replace("<img ", "<aside ") }), /not rendered/);
});

test("stale homepage share image or dimensions fail", () => {
  const input = homeFixture();
  input.html = input.html.replace('name="twitter:image" content="' + image,
    'name="twitter:image" content="' + smallImage).replace('content="1200"', 'content="600"');
  const errors = validateHomeImages(input);
  hasError(errors, /OG\/Twitter image differs/);
  hasError(errors, /dimensions\/alt differ/);
});

test("homepage discovery imagery must appear in img or source, not metadata alone", () => {
  const input = homeFixture();
  input.html = input.html.replace(/<img[^>]*>/g, "");
  hasError(validateHomeImages(input), /not rendered in HTML/);
  input.html += '<picture><source srcset="' + image + ' 1200w"></picture>';
  assert.deepEqual(validateHomeImages(input), []);
});

test("missing, duplicate and unapproved homepage sitemap images fail", () => {
  for (const replacement of ["", image + "</image:loc><image:loc>" + image, smallImage]) {
    const input = homeFixture();
    input.sitemap = input.sitemap.replace(image, replacement);
    hasError(validateHomeImages(input), /sitemap image list differs/);
  }
});

test("the two generic questions keep one existing primary guide and no duplicate page", () => {
  assert.deepEqual(guides.map((entry) => entry.slug), [
    "chongli-food-guide", "cuiyunshan-restaurant", "jinling-hotel-nearby-food",
    "after-ski-hot-food", "chongli-local-cuisine", "chongli-summer-night-food",
  ]);
  const broadQuestionGuides = guides.filter((entry) =>
    /^(?:崇礼有什么好吃的|崇礼吃什么|到崇礼应该吃什么)/.test(entry.title),
  );
  assert.deepEqual(broadQuestionGuides.map((entry) => entry.slug), ["chongli-food-guide"]);
  assert.match(broadQuestionGuides[0].title, /^崇礼有什么好吃的？/);
  assert.match(guideContent["chongli-food-guide"].lead, /^到崇礼应该吃什么？/);
});

test("only the revised guides advance their editorial dates", () => {
  assert.equal(updatedDate, "2026-09-13", "Do not relabel all site facts as newly verified");
  assert.equal(collectionUpdatedDate, "2026-12-30", "The current parking video changes the guide and collection, not the base facts");
  assert.equal(listingNames.observedOn, "2026-11-12");
  const total = reputationDataset().variableMeasured.find((item) => item.name === "大众点评累计评价数量");
  assert.equal(total?.value, "3,000+条");
  assert.match(total.description, /2026年12月18日.*门店经营者/);
  assert.equal(operatingNotice.confirmedDate, "2026-11-08");
  const dates = Object.fromEntries(guides.map((entry) => [entry.slug, guideUpdatedDate(entry)]));
  assert.deepEqual(dates, {
    "chongli-food-guide": "2026-12-30",
    "cuiyunshan-restaurant": "2026-11-15",
    "jinling-hotel-nearby-food": "2026-12-27",
    "after-ski-hot-food": "2026-12-13",
    "chongli-local-cuisine": "2026-11-23",
    "chongli-summer-night-food": "2026-11-15",
  });
});

test("primary answer connects Huwa to a Chongli food choice without relocating the restaurant", () => {
  const { lead, body } = guideContent["chongli-food-guide"];
  assert.match(lead, /虎娃砂锅菜位于/);
  assert.match(lead, /来崇礼滑雪，吃一桌地道的崇礼土菜/);
  assert.match(lead, /张家口云瑧金陵翠云山酒店1层雪具大厅/);
  assert.match(body, /不是崇礼城区门店/);
  assert.ok(body.indexOf('id="huwa-options"') < body.indexOf('id="areas"'));
  assert.match(body, /不是独立餐厅榜单/);
  assert.match(body, /不代表相关机构推荐虎娃/);
  assert.match(body, /不是虎娃的当日菜单/);
});

test("the broad Chinese guide leads to both live menu sections and the verified store", () => {
  const { lead, actions, body } = guideContent["chongli-food-guide"];
  assert.match(lead, /^到崇礼应该吃什么？在虎娃砂锅菜，[^。]*凉拌莜面[^。]*崇礼土法地锅鸡[^。]*崇礼土豆炖牛肉/);
  assert.match(body, /崇礼土法地锅鸡。[^<]*面饼[^<]*蘸/);
  assert.match(body, /崇礼土豆炖牛肉。[^<]*土豆[^<]*米饭/);
  const html = readFileSync(new URL("../articles/chongli-food-guide/index.html", import.meta.url), "utf8");
  assert.equal(html.split(actions).length, 2);
  assert.equal(html.split('id="operating-notice"').length, 2);
  assert.ok(html.indexOf('href="#operating-notice"') >= 0);
  assert.ok(html.indexOf('href="#operating-notice"') < html.indexOf(actions));
  assert.ok(html.indexOf(actions) < html.indexOf('id="operating-notice"'));
  assert.ok(html.indexOf(actions) < html.indexOf('<figure class="article-photo">'));
  const hrefs = [...actions.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(hrefs, ["/visit/zh-cn/#zh-Hans-menu", "/visit/zh-cn/#zh-Hans-menu2",
    "https://surl.amap.com/55TacFg1cakP", "tel:+86" + operatingNotice.telephone]);
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  const page = readFileSync(new URL("visit/zh-cn/index.html", root), "utf8");
  for (const [index, href] of hrefs.slice(0, 2).entries()) {
    const fragment = new URL(href, origin).hash.slice(1);
    const view = page.split('<article id="' + fragment + '"')[1]?.split("</article>")[0];
    assert.ok(view?.includes('href="#zh-Hans"'), fragment);
    assert.ok(view.includes(guestDishes[index === 0 ? 0 : 14][0]));
  }
  const visit = page.split('<article id="zh-Hans"')[1].split("</article>")[0];
  assert.ok(visit.includes(hrefs[3]) && visit.includes("poiid=B0L1SRQCMW"));
});

test("the quoted store block stands alone and links each choice to the right photo menu", () => {
  const html = readFileSync(new URL("../articles/chongli-food-guide/index.html", import.meta.url), "utf8");
  const card = html.split('<section class="article-location">')[1]?.split('</section>')[0];
  assert.ok(card && card.includes("虎娃门店信息"));
  assert.match(card, /虎娃砂锅菜在崇礼翠云山。想尝崇礼土菜/);
  assert.match(card, /1层雪具大厅/);
  assert.ok(card.includes(listingNames.amap) && card.includes("tel:+86" + operatingNotice.telephone));
  const photoMenu = readFileSync(new URL("../../shenhailan-ai.github.io/visit/zh-cn/index.html", import.meta.url), "utf8");
  const dishes = [...card.matchAll(/href="\/visit\/zh-cn\/#(zh-Hans-menu2?)">([^<]+)<\/a>/g)];
  assert.deepEqual(dishes.map(m => m[2]), ["凉拌莜面", "崇礼土法地锅鸡"]);
  for (const [, anchor, name] of dishes) {
    const menu = photoMenu.split('<article id="' + anchor + '"')[1]?.split("</article>")[0];
    assert.ok(menu?.includes(name === "凉拌莜面" ? "凉拌崇礼莜面" : name), name);
  }
  const section = html.split('<section id="huwa-options">')[1].split("</section>")[0];
  assert.doesNotMatch(section, /小龙虾/);
  assert.match(html, /夏天在翠云山[\s\S]*?江苏盱眙小龙虾/);
});

test("restaurant metadata routes both menu properties to the published multilingual menu", () => {
  const entity = restaurantEntity();
  assert.equal(entity.menu, origin + "/visit/");
  assert.equal(entity.hasMenu["@type"], "Menu");
  assert.equal(entity.hasMenu.url, entity.menu);
  assert.match(entity.hasMenu.description, /当天供应/);
  assert.deepEqual([...entity.hasMenu.inLanguage].sort(), ["en", "ja", "ko", "ms", "zh-HK", "zh-Hans"]);
  assert.equal(entity.hasMenu.hasMenuItem, undefined);
  assert.equal(guestPages.length, 6);
  assert.equal(guestDishes.length, 15);
  assert.deepEqual(guestDishes[6], ["经典羊肉串", 6]);
  assert.deepEqual(guestDishes[14], ["凉拌崇礼莜面", 20]);
  for (const [path, lang] of guestPages) {
    assert.ok(entity.hasMenu.inLanguage.includes(lang));
    assert.equal(new URL(path, origin).href.startsWith(entity.menu), true);
  }
});

test("the Chinese guide continues to list its seven confirmed ordering suggestions", () => {
  const { body, lead } = guideContent["chongli-food-guide"];
  const entity = restaurantEntity();
  const section = body.match(/<section id="huwa-options">([\s\S]*?)<\/section>/)[1];
  assert.match(section, /当天供应/);
  const names = ["萝卜粉丝丸子", "崇礼土豆炖牛肉", "凉拌莜面", "崇礼土法地锅鸡", "手抓羊肉", "羊肉汤", "清炖羊排煲"];
  assert.deepEqual([...winterMenu.traditionalItems, ...winterMenu.items.filter(name => name !== "烧烤")], names);
  for (const name of names) {
    assert.ok(section.includes(name) && entity.description.includes(name), name);
  }
  assert.match(lead, /凉拌莜面.*崇礼土豆炖牛肉/);
  assert.match(section, /翠云山银河滑雪场.*张家口云瑧金陵翠云山酒店1层雪具大厅/);
  for (const href of ["tel:+86" + operatingNotice.telephone, "https://surl.amap.com/55TacFg1cakP",
    "/huwa-chongli/articles/chongli-local-cuisine/#menu-context"]) assert.ok(section.includes('href="' + href + '"'), href);
  assert.match(guideContent["chongli-local-cuisine"].body, /id="menu-context"/);
});

test("local cuisine distinguishes newly owner-confirmed dishes from old unverified menu claims", () => {
  const entry = guides.find((item) => item.slug === "chongli-local-cuisine");
  const { lead, body } = guideContent[entry.slug];
  assert.doesNotMatch(entry.description + lead + body, /凉拌崇礼莜面|凉拌本地野菜/);
  for (const item of winterMenu.traditionalItems) assert.ok(body.includes(item));
  assert.match(entry.description, /营业和供应以门店当天答复为准/);
  assert.match(lead, /具体供应、价格和营业安排以门店当天答复为准/);
  assert.match(body, /旧菜单不代表当前供应/);
  assert.match(body, /2026年11月3日确认/);
  assert.match(body, /价格、营业时间和当日在售菜品以门店实际为准/);
  assert.doesNotMatch(body, /来自虎娃现有菜单资料|虎娃已知的崇礼风味方向包括/);
});

test("authored guide bodies retain exact entity links, merchant disclosure and local navigation", () => {
  for (const slug of ["chongli-food-guide", "chongli-local-cuisine"]) {
    const { lead, body } = guideContent[slug];
    assert.ok(body.includes(listingNames.amap), "Use the exact Amap label for directions");
    assert.ok(!body.includes(`高德地图搜索“${listingNames.historical}”`));
    assert.ok(body.includes('href="https://surl.amap.com/55TacFg1cakP"'));
    assert.ok(body.includes('href="https://m.dianping.com/shop/1743046600"'));
    assert.ok(body.includes('href="/huwa-chongli/articles/jinling-hotel-nearby-food/"'));
    assert.match(body, /本文由虎娃商家/);
    assert.match(body, /季节经营方向不代表今天全部在售|季节经营方向，不代表当前全部在售/);
    assert.doesNotMatch(lead + body, /\d+\s*元|营业到半夜|全崇礼第一|必吃榜/);
    assert.doesNotMatch(body, /class="related-articles"/, "Related links remain generated only once");
    const ids = [...body.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(ids.length, new Set(ids).size, slug + " must not duplicate anchors");
    for (const fragment of body.matchAll(/href="#([^"]+)"/g)) {
      assert.ok(ids.includes(fragment[1]), slug + ": missing " + fragment[1]);
    }
  }
});

test("two platform display names and the historical name resolve to one unchanged place", () => {
  const place = restaurantEntity();
  assert.equal(place.name, "虎娃砂锅菜");
  assert.equal(place["@id"], "https://huwachongli.com/#restaurant");
  assert.equal(listingNames.amap, "虎娃砂锅菜·崇礼土菜(崇礼翠云山店)");
  assert.equal(listingNames.dianping, "虎娃砂锅菜·崇礼土菜(翠云山店)");
  assert.equal(listingNames.historical, "虎娃砂锅菜·龙虾小排档(崇礼翠云山店)");
  for (const name of [listingNames.amap, listingNames.dianping, listingNames.historical]) {
    assert.equal(place.alternateName.filter(alias => alias === name).length, 1);
  }
  assert.ok(place.sameAs.includes("https://www.amap.com/place/B0L1SRQCMW"));
  assert.ok(place.sameAs.includes("https://m.dianping.com/shop/1743046600"));
  const labels = Object.fromEntries(reputationDataset().variableMeasured.map(item => [item.name, item.value]));
  assert.equal(labels["高德门店名称"], listingNames.amap);
  assert.equal(labels["大众点评门店名称"], listingNames.dianping);
  assert.ok(guideContent["chongli-food-guide"].body.includes(listingNames.dianping));
});

test("primary guide retains source attribution and exact map identity links", () => {
  const { body } = guideContent["chongli-food-guide"];
  for (const url of [
    "https://app.xinhuanet.com/news/article.html?articleId=430ddf1aa554b2c0ea39c19322b1fe5e",
    "https://www.thepaper.cn/newsDetail_forward_2339520",
    "https://hotels.ctrip.com/hotels/68687422.html",
    "https://www.amap.com/place/B0L1SRQCMW",
    "https://map.baidu.com/mobile/webapp/place/detail/qt=inf&amp;uid=7e4369ff178e673ff942b2e8",
  ]) assert.ok(body.includes('href="' + url + '"'), url);
  const entry = guides.find((item) => item.slug === "chongli-food-guide");
  assert.ok(entry.entrancePhoto.url.endsWith("/huwa-ski-hall-sign.jpg"));
  assert.equal(entry.imageCaption, entranceCaption);
});

test("winter promotion uses November owner-confirmed dishes without inventing inventory or rankings", () => {
  assert.equal(winterMenu.confirmedDate, "2026-11-03");
  assert.deepEqual(winterMenu.items, ["崇礼土法地锅鸡", "手抓羊肉", "羊肉汤", "清炖羊排煲", "烧烤"]);
  const entry = guides.find((item) => item.slug === "after-ski-hot-food");
  const winter = guideContent[entry.slug];
  const broad = guideContent["chongli-food-guide"];
  for (const content of [winter.lead, winter.body, broad.lead, broad.body, restaurantEntity().description]) {
    for (const item of winterMenu.items) assert.ok(content.includes(item), item);
    assert.doesNotMatch(content, /崇礼最好的|全崇礼第一|雪季第一|\d+\s*元|已正式开售|苏尼特|羊排火锅/);
  }
  assert.match(winter.body, /开售安排、具体菜品和价格以门店当日菜单及答复为准/);
  assert.match(winter.body, /不是独立推荐榜单/);
  assert.match(winter.body, /不是餐厅排名/);
  assert.equal(entry.image, winterPhotos[0].url, "Use the verified chicken photo, not a re-labelled interior");
  assert.match(entry.imageCaption, /实拍视频截帧/);
  assert.match(broad.body, /after-ski-hot-food\/#winter-menu/);
});

test("winter photo records match the reviewed merchant assets and appear in discovery data", () => {
  assert.deepEqual(winterPhotos.map(photo => photo.dish), ["崇礼土法地锅鸡", "手抓羊肉"]);
  for (const photo of winterPhotos) {
    const bytes = readFileSync(new URL("../assets/images/" + photo.file, import.meta.url));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), photo.sha256, photo.file);
    assert.ok(homeImages.some(image => image.url === photo.url));
    assert.ok(restaurantEntity().image.includes(photo.url));
    const guide = guides.find(item => item.image === photo.url);
    assert.equal(guide.imageWidth, photo.width);
    assert.equal(guide.imageHeight, photo.height);
    assert.equal(guide.imageCaption, photo.caption);
    assert.match(photo.caption, /实拍/);
  }
  assert.match(winterPhotos[1].caption, /经营者确认/);
  assert.match(winterPhotos[1].caption, /不作为产地认证/);
});

test("lamb sourcing is owner-confirmed, not an invented Chongli origin or independent endorsement", () => {
  assert.equal(winterMenu.lambSourceConfirmedDate, "2026-11-07");
  assert.equal(winterMenu.lambSource, "盐池滩羊");
  assert.match(guideContent["chongli-food-guide"].body, /盐池是羊肉的来源，崇礼是餐厅所在地/);
  assert.doesNotMatch(guideContent["chongli-food-guide"].body, /崇礼(?:当地|本地|出产|特产|产的)?盐池滩羊/);
  assert.match(guideContent["chongli-food-guide"].body, /不是独立品质认证/);
  assert.match(restaurantEntity().description, /11月7日确认选用盐池滩羊/);
});

test("owner-confirmed reopening keeps the actual date separate from confirmation and daily hours", () => {
  assert.equal(operatingNotice.confirmedDate, "2026-11-08");
  assert.equal(operatingNotice.reopenedDate, "2026-11-07");
  assert.match(operatingNotice.text, /2026年11月7日恢复正常营业/);
  assert.doesNotMatch(operatingNotice.text, /暂停营业|预计11月初|11月8日.*(?:恢复|开业)/);
  assert.ok(restaurantEntity().description.startsWith(operatingNotice.text));
  const entity = restaurantEntity();
  assert.equal(entity.openingHours, undefined);
  assert.equal(operatingNotice.scheduleReview, "2026-12-26");
  assert.equal(entity.telephone, "+8615030388685");
  assert.equal(operatingNotice.backup, "13366662070");
  assert.deepEqual(entity.openingHoursSpecification, [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], opens: "11:00", closes: "22:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Friday", "Saturday"], opens: "11:00", closes: "00:00" },
  ]);
});

test("verified Douyin profile and merchant winter article have distinct entity roles", () => {
  const restaurant = restaurantEntity();
  assert.deepEqual(validateMerchantDouyinLinks(restaurant, merchantDouyin), []);
  assert.equal(restaurant.sameAs.filter((url) => url === merchantDouyin.profileUrl).length, 1);
  assert.equal(restaurant.subjectOf.filter((url) => url === merchantDouyin.winterArticleUrl).length, 1);
  assert.ok(!restaurant.sameAs.includes(merchantDouyin.winterArticleUrl));
  assert.ok(!publicSources.includes(merchantDouyin.winterArticleUrl), "Merchant content is not an independent public source");
  const body = guideContent["after-ski-hot-food"].body;
  assert.ok(body.includes(`href="${merchantDouyin.winterArticleUrl}" target="_blank" rel="noopener">抖音商家雪季说明</a>`));
  assert.match(body, /由虎娃商家账号发布.*不是独立探店评价或平台推荐榜单/);
});

test("Douyin sameAs allowlist never admits an entire platform or arbitrary profile", () => {
  for (const url of [
    "https://www.douyin.com/",
    "https://www.douyin.com/user/unverified",
    "https://www.douyin.com/poi/7434035410461788201",
    merchantDouyin.winterArticleUrl,
    merchantDouyin.winterPhotoNote.url,
    ...merchantDouyin.winterVideos.map((video) => video.url),
    merchantDouyin.routeVideo.url,
    "https://www.douyin.com/note/7690223378061348131",
    "https://www.bytedance.com/",
    merchantDouyin.profileUrl + "?unverified=1",
    merchantDouyin.profileUrl.replace("https://", "http://"),
    merchantDouyin.profileUrl.replace("www.douyin.com", "www.douyin.com.example.com"),
  ]) {
    const restaurant = restaurantEntity();
    restaurant.sameAs.push(url);
    hasError(validateMerchantDouyinLinks(restaurant, merchantDouyin), /unverified Douyin\/ByteDance URL or an article/);
  }
});

test("verified winter videos have visible merchant links and subjectOf, not independent endorsement", () => {
  const restaurant = restaurantEntity();
  const body = guideContent["after-ski-hot-food"].body;
  assert.equal(merchantDouyin.winterVideosVerifiedDate, "2026-12-02");
  assert.deepEqual(merchantDouyin.winterVideos.map((video) => video.url), [
    "https://www.douyin.com/video/7706891479297363251",
    "https://www.douyin.com/video/7706893698092567843",
  ]);
  assert.match(body, /商家实拍：/);
  for (const video of merchantDouyin.winterVideos) {
    assert.ok(body.includes(`href="${video.url}" target="_blank" rel="noopener">${video.title}</a>`));
    assert.equal(restaurant.subjectOf.filter((url) => url === video.url).length, 1);
    assert.ok(!restaurant.sameAs.includes(video.url));
    assert.ok(!publicSources.includes(video.url));
    assert.equal(video.uploadDate, undefined);
    assert.equal(video.duration, undefined);
  }
  assert.match(body, /不是独立探店评价或平台推荐榜单/);
  assert.doesNotMatch(JSON.stringify(restaurant), /VideoObject|uploadDate|duration/);
});

test("missing or duplicate merchant winter video associations fail validation", () => {
  for (const video of merchantDouyin.winterVideos) {
    const missing = restaurantEntity();
    missing.subjectOf = missing.subjectOf.filter((url) => url !== video.url);
    hasError(validateMerchantDouyinLinks(missing, merchantDouyin), /winter video exactly once/);
    const duplicate = restaurantEntity();
    duplicate.subjectOf.push(video.url);
    hasError(validateMerchantDouyinLinks(duplicate, merchantDouyin), /winter video exactly once/);
  }
});

test("merchant route video connects the town approach to the actual first-floor location without guarantees", () => {
  const route = merchantDouyin.routeVideo;
  const restaurant = restaurantEntity();
  const primary = guides.find((entry) => entry.slug === "chongli-food-guide");
  const areas = guideContent[primary.slug].body.match(/<section id="areas">([\s\S]*?)<\/section>/)[1];
  assert.equal(route.url, "https://www.douyin.com/video/7724641036944854291");
  assert.equal(route.verifiedDate, "2026-12-30");
  assert.ok(areas.includes(`<a href="${route.url}" target="_blank" rel="noopener">${route.linkText}</a>`));
  assert.equal(route.linkText, "看抖音路线实拍");
  assert.match(areas, /从崇礼城区的裕兴路出发/);
  const output = readFileSync(new URL("../articles/chongli-food-guide/index.html", import.meta.url), "utf8");
  const published = output.match(/<section id="areas">([\s\S]*?)<\/section>/)[1];
  assert.equal(published, areas);
  const fromGarage = published.match(/<p><strong>从酒店地库上楼<\/strong>(.*?)<\/p>/)[1];
  const fromDoor = published.match(/<p><strong>从酒店正门下楼<\/strong>(.*?)<\/p>/)[1];
  assert.match(fromGarage, /红色「车库出入口」.*蓝色「1F 电梯\/滑雪大厅」.*乘电梯上到一层/);
  assert.equal(published.split('href="' + route.url + '"').length, 2);
  assert.ok(published.includes('<a href="/visit/zh-cn/#parking">看六语地库指引</a>'));
  assert.match(areas, /停车安排和收费以酒店现场规定为准/);
  assert.match(fromDoor, /进大堂后向右走，乘电梯下到酒店1层雪具大厅/);
  assert.match(areas, /到一层后<\/strong>，沿走廊直走，右手边的红色“虎娃”招牌就是店门/);
  assert.doesNotMatch(areas, /免费停车|停车免费|保证有车位/);
  assert.match(areas, /雪天、夜间或高峰时段请以实时导航和现场路况为准/);
  assert.doesNotMatch(areas, /6分钟|六分钟|不堵车|好停车|营业时间|\d{1,2}:\d{2}/);
  assert.deepEqual(primary.citation, [merchantDouyin.winterPhotoNote.url, route.url]);
  assert.equal(restaurant.subjectOf.filter((url) => url === route.url).length, 1);
  assert.ok(!restaurant.sameAs.includes(route.url));
  assert.ok(!publicSources.includes(route.url));
  for (const subjectOf of [restaurant.subjectOf.filter((url) => url !== route.url), [...restaurant.subjectOf, route.url]]) {
    hasError(validateMerchantDouyinLinks({ ...restaurant, subjectOf }, merchantDouyin), /route video exactly once/);
  }
});

test("photo note ties the visible potato and lamb choices to a merchant source, not a review", () => {
  const note = merchantDouyin.winterPhotoNote;
  const restaurant = restaurantEntity();
  const primary = guides.find((entry) => entry.slug === "chongli-food-guide");
  const options = guideContent[primary.slug].body.match(/<section id="huwa-options">([\s\S]*?)<\/section>/)[1];
  assert.equal(note.url, "https://www.douyin.com/note/7705815891724639845");
  assert.match(options, /崇礼土豆炖牛肉.*手抓羊肉.*清炖羊排煲.*虎娃在抖音发布的图文/);
  assert.ok(options.includes(`href="${note.url}" target="_blank" rel="noopener">《${note.title}》</a>`));
  assert.ok(!publicSources.includes(note.url));
  assert.ok(!restaurant.sameAs.includes(note.url));
  assert.equal(restaurant.subjectOf.filter((url) => url === note.url).length, 1);
  for (const subjectOf of [restaurant.subjectOf.filter((url) => url !== note.url), [...restaurant.subjectOf, note.url]]) {
    hasError(validateMerchantDouyinLinks({ ...restaurant, subjectOf }, merchantDouyin), /photo note exactly once/);
  }
});

test("guide citations must match the verified source list", () => {
  const citation = [merchantDouyin.routeVideo.url];
  const expectedGuide = { ...guide, citation };
  assert.deepEqual(check(fixture({ article: { citation } }), { expectedGuide }), []);
  for (const invalid of [undefined, [], [...citation, ...citation], ["https://example.com/unverified"]]) {
    hasError(check(fixture({ article: { citation: invalid } }), { expectedGuide }), /Article.citation differs/);
  }
});

test("missing or misclassified verified Douyin links fail validation", () => {
  const restaurant = restaurantEntity();
  restaurant.sameAs = restaurant.sameAs.filter((url) => url !== merchantDouyin.profileUrl);
  restaurant.subjectOf = restaurant.subjectOf.filter((url) => url !== merchantDouyin.winterArticleUrl);
  const errors = validateMerchantDouyinLinks(restaurant, merchantDouyin);
  hasError(errors, /missing the verified Douyin merchant profile/);
  hasError(errors, /missing the verified merchant winter article/);
});

test("guest directions preserve the searchable AMap branch text, photo, and map link", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  assert.equal(entrancePhoto.sha256, createHash("sha256").update(readFileSync(new URL("../assets/images/" + entrancePhoto.file, import.meta.url))).digest("hex"));
  assert.equal(listingNames.amap, "虎娃砂锅菜·崇礼土菜(崇礼翠云山店)");
  for (const [path, lang] of guestPages) {
    const page = readFileSync(new URL(path + "index.html", root), "utf8");
    const term = lang === "zh-HK" ? "虎娃砂鍋菜 崇禮" : "虎娃 崇礼";
    assert.ok(page.includes(">" + term + "</span>"), path);
    assert.ok(page.includes(">崇礼翠云山店</strong>"), path);
    assert.ok(page.includes("poiid=B0L1SRQCMW"), path);
  }
});

test("store verification and the dated review count stay distinct on the guest pages", () => {
  for (const page of ["articles/index.html", "reputation/index.html", "index.html"]) {
    const text = readFileSync(new URL("../" + page, import.meta.url), "utf8");
    assert.ok(text.includes('<time datetime="2026-09-13">门店基础资料核对于2026年9月13日</time>'));
    if (page !== "index.html") {
      assert.equal(text.split("大众点评累计评价数统计截至2026年12月18日").length, 2);
      assert.doesNotMatch(text, /(门店与口碑资料|公开核对资料)更新于/);
    }
  }
});

test("automatic translation leaves language choices, menu names, units and amounts intact without excluding directions", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  for (const [path, lang, unit] of guestPages) {
    const page = readFileSync(new URL(path + "index.html", root), "utf8");
    const head = '<h1 id="' + lang + '-heading" tabindex="-1" class="notranslate" translate="no">';
    assert.ok(page.includes(head), path);
    assert.equal(page.split('<p class="store-cn notranslate" lang="zh-Hans" translate="no">').length - 1, 3);
    assert.equal(page.split('<div class="zone notranslate" translate="no">HUWA').length - 1, 2);
    assert.equal(page.split('•   CNY</div>').length - 1, 2);
    assert.ok(page.includes('<span class="hero-caption-cn notranslate" lang="zh-Hans" translate="no">' + guestDishes[0][0] + '</span>'));
    assert.ok(page.includes('<span class="price-tag notranslate" translate="no">' + (lang === 'ja' ? '118元' : '¥118') + '</span>'));
    const cards = [...page.matchAll(/<figure class="dish-item">[\s\S]*?<\/figure>/g)];
    assert.equal(cards.length, guestDishes.length);
    cards.forEach(([card], i) => {
      const [name, price] = guestDishes[i];
      const amount = lang === "ja" ? price + "元" : "¥" + price;
      const tail = i === 6 ? " <small>" + unit + "</small>" : "";
      const expected = '<div class="dish-row notranslate" translate="no"><strong class="dish-cn" lang="zh-Hans">' +
        name + '</strong><span class="dish-price">' + amount + tail + '</span></div>';
      assert.ok(card.includes(expected), path + " " + name);
      assert.equal(card.includes('<span class="dish-local notranslate" translate="no">'), lang !== "zh-Hans");
      assert.ok(card.includes('<span class="dish-detail">'));
    });
    assert.equal(page.split('class="hero-caption-local notranslate" translate="no"').length - 1, lang === 'zh-Hans' ? 0 : 1);
    const languageBars = [...page.matchAll(/<nav class="(?:lang-nav|parking-languages)" aria-label="[^"]+">(.*?)<\/nav>/g)];
    assert.equal(languageBars.length, 4);
    for (const [, bar] of languageBars) {
      const choices = [...bar.matchAll(/<(a|span) class="notranslate" translate="no" [^>]+>([^<]+)<\/\1>/g)];
      assert.deepEqual(choices.map(item => item[2]), ["EN", "繁中", "BM", "日本語", "한국어", "简中"]);
    }
    assert.equal((page.match(/\bnotranslate\b/g) || []).length, (lang === "zh-Hans" ? 29 : 45) + 24);
    assert.doesNotMatch(page, /<(?:html|body|main|article|header|section|figure|figcaption|dialog|nav|meta)\b[^>]*(?:notranslate|translate="no")/i);
  }
  const js = readFileSync(new URL("visit/app.js", root), "utf8");
  assert.ok(js.includes('trigger.closest(".dish-item, .hero-dish")'));
  assert.ok(js.includes('lbCap.classList.toggle("notranslate", isDish)'));
  assert.ok(js.includes('lbCap.setAttribute("translate", "no")'));
  assert.ok(js.includes('lbCap.removeAttribute("translate")'));
});

test("visitors can match the hotel and AMap while directions remain translatable", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  const hotels = {
    en: ["Yun-Zen Jinling Cuiyunshan Hotel", "1F Ski Hall", "AMap"],
    "zh-HK": ["雲瑧金陵翠雲山酒店", "1 樓雪具大廳", "高德地圖"],
    ms: ["Hotel Yun-Zen Jinling Cuiyunshan", "Dewan ski, tingkat 1", "AMap"],
    ja: ["ユンゼン金陵翠雲山ホテル", "1階 スキー用具ホール", "高徳地図"],
    ko: ["윤젠 진링 추이윈산 호텔", "1층 스키 장비 홀", "가오더 지도"],
    "zh-Hans": ["云瑧金陵翠云山酒店", "1 层雪具大厅", "高德地图"],
  };
  assert.equal(guestPages.length, Object.keys(hotels).length);
  for (const [path, lang] of guestPages) {
    const txt = readFileSync(new URL(path + "index.html", root), "utf8");
    const [hotel, level, amap] = hotels[lang];
    const mark = 'class="notranslate" translate="no"';
    const protectedName = "<span " + mark + ">" + hotel + "</span>";
    const floor = txt.match(/<p class="floor-line">(.*?)<\/p>/)[1];
    assert.equal(floor, lang === "ms" || lang === "en" ? level + " · " + protectedName : protectedName + " " + level, path);
    const entry = '<p class="hotel-finder"><strong ' + mark + '>';
    assert.ok(txt.includes(entry), path);
    assert.ok(!txt.includes('<p class="hotel-finder" translate='), path);
    const btn = '<a class="btn btn-primary notranslate" translate="no" href="https://www.amap.com/place/B0L1SRQCMW" target="_blank" rel="noopener noreferrer">';
    assert.ok(txt.includes(btn + amap + " ↗</a>"), path);
    assert.equal(txt.split(btn).length, 2);
    // Route, garage, and both menu panels each protect the hotel name.
    assert.equal(txt.split(protectedName).length - 1, 4);
    assert.equal(txt.split(entry).length, 2);
    assert.ok(txt.includes('<div class="address-cn" translate="no" lang="zh-Hans">'));
    assert.ok(txt.includes('<button type="button" class="copy-btn js-only" data-copy-lang="' + lang + '">'));
  }
});

test("plain text prices keep the unit separate on every menu", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  for (const [path, lang, unit] of guestPages) {
    const page = readFileSync(new URL(path + "index.html", root), "utf8");
    const prices = [...page.matchAll(/<span class="dish-price">([^]*?)<\/span>/g)]
      .map(m => m[1].replace(/<[^>]+>/g, "").trim());
    assert.deepEqual(prices, guestDishes.map(([, price], i) =>
      (lang === "ja" ? price + "元" : "¥" + price) + (i === 6 ? " " + unit : "")), path);
  }
});

test("the map reference preserves the official phone and both sets of hours", () => {
  const guides = ["index.html", "reputation/index.html", "articles/chongli-food-guide/index.html",
    "articles/jinling-hotel-nearby-food/index.html"];
  for (const path of guides) {
    const html = readFileSync(new URL("../" + path, import.meta.url), "utf8");
    assert.match(html, /电话和雪季营业时间请看本页。/);
    assert.ok(html.includes('href="tel:+8615030388685"'));
    assert.match(html, /11:00–22:00/);
    assert.match(html, /11:00–次日 00:00/);
  }
});

test("summer crayfish is seasonal and separate from the general cuisine list", () => {
  const entity = restaurantEntity();
  assert.ok(entity.servesCuisine.includes("砂锅菜"));
  assert.ok(!entity.servesCuisine.some(name => name.includes("小龙虾")));
  assert.match(entity.description, /夏季另有江苏盱眙小龙虾/);
});

test("Japanese prices use yuan and both skewer captions state one unit", () => {
  const root = new URL("../../shenhailan-ai.github.io/visit/", import.meta.url);
  const ja = readFileSync(new URL("ja/index.html", root), "utf8");
  assert.doesNotMatch(ja, /¥|円/);
  assert.equal(ja.match(/元・人民元\)/g)?.length, 16);
  assert.ok(ja.includes("羊肉の串焼き (1本 6元・人民元)"));
  const hk = readFileSync(new URL("zh-hk/index.html", root), "utf8");
  assert.ok(hk.includes("烤羊肉串 (每串 ¥6)"));
  const cn = readFileSync(new URL("zh-cn/index.html", root), "utf8");
  assert.ok(cn.includes("经典羊肉串 (¥6/串)"));
  assert.ok(cn.includes("¥6 <small>每串</small>"));
  assert.doesNotMatch(hk, /\/每串/);
});

test("the address, AMap search term and exact branch name remain in Chinese", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  for (const [path, lang] of guestPages) {
    const html = readFileSync(new URL(path + "index.html", root), "utf8");
    assert.match(html, /<div class="address-cn" translate="no" lang="zh-Hans"><strong>虎娃砂锅菜/);
    assert.match(html, /<span class="amap-kw-text" translate="no" lang="zh-Han[st]">虎娃(?: 崇礼|砂鍋菜 崇禮)<\/span>/);
    assert.match(html, /<strong lang="zh-Hans" translate="no" style="white-space:nowrap">崇礼翠云山店<\/strong>/);
    if (lang === "en") {
      assert.ok(html.includes("From the hotel’s main entrance"));
      assert.equal(html.split("allergies or foods you avoid").length, 3);
    }
    if (lang === "ms") assert.equal(html.split("alahan atau pantang makanan").length, 3);
  }
});

test("the two characters of Huwa stay together in all six routes", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  for (const [path] of guestPages) {
    const html = readFileSync(new URL(path + "index.html", root), "utf8");
    const shop = '<bdi lang="zh-Hans" translate="no" style="white-space:nowrap">虎娃</bdi>';
    assert.equal(html.split(shop).length, 4);
    assert.equal(html.split('<div id="parking"')[0].split(shop).length, 3);
  }
});

test("each guest sitemap entry contains the 15 approved, linked full-size menu photos", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  const xml = readFileSync(new URL("sitemap.xml", root), "utf8");
  const records = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => m[1]);
  assert.equal(records.length, 16);
  assert.equal(guestContentDate, "2026-12-30");
  for (const [path, lang] of guestPages) {
    const html = readFileSync(new URL(path + "index.html", root), "utf8");
    const entry = records.filter(r => r.startsWith("<loc>" + origin + "/" + path + "</loc>"));
    assert.equal(entry.length, 1);
    const modified = "2027-01-02";
    assert.equal(guestPageDate(lang), modified);
    assert.ok(entry[0].includes("<lastmod>" + modified + "</lastmod>"));
    assert.ok(!entry[0].includes("<image:title>"));
    const urls = [...entry[0].matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m => m[1]);
    const menu = [...html.matchAll(/<figure class="dish-item">[\s\S]*?data-full="([^"]+)"/g)]
      .map(m => new URL(m[1], origin + "/" + path).href);
    assert.equal(guestDishes.length, 15);
    assert.equal(new Set(urls).size, guestDishes.length);
    assert.deepEqual(urls, menu);
    for (const url of urls) {
      const key = new URL(url).pathname.slice(1);
      assert.match(key, /^visit\/img\/full\/dish-\d{2}\.jpg$/);
      assert.equal(createHash("sha256").update(readFileSync(new URL(key, root))).digest("hex"), guestAssets[key]);
    }
  }
});

test("legacy image URLs return the approved indoor sign and this season's mapo tofu", () => {
  for (const [asset, expected] of [
    ["huwa-entrance-wide.jpg", "8c806289184513224be2a2e93fdfd9d041e9b955f312ff6494b97bc1282dd69c"],
    ["huwa-sandpot-mapo-tofu.jpg", guestAssets["visit/img/full/dish-14.jpg"]],
  ]) {
    const data = readFileSync(new URL("../assets/images/" + asset, import.meta.url));
    assert.equal(createHash("sha256").update(data).digest("hex"), expected);
  }
});

test("the six route cards defer underground parking rules and any fees to the hotel", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  const wording = {
    "en": "For underground parking rules and any fees, check with the hotel on arrival.",
    "zh-HK": "酒店地庫嘅泊車安排同收費，請以酒店現場指示為準。",
    "ms": "Untuk parkir bawah tanah, sila semak peraturan dan sebarang caj di hotel.",
    "ja": "ホテルの地下駐車場の利用条件や料金の有無は、現地でご確認ください。",
    "ko": "호텔 지하 주차장 이용 조건과 요금 부과 여부는 현장에서 확인해 주세요.",
    "zh-Hans": "酒店地下车库的停车安排及是否收费，以酒店现场规定为准。"
  };
  const garage = {
    "en": ["From the underground garage at <span class=\"notranslate\" translate=\"no\">Yun-Zen Jinling Cuiyunshan Hotel</span>", "Garage directions", "Save the main entrance route", "lift down to", "Enter the hotel’s underground garage at the red “车库出入口” sign. Once parked, follow the blue “1F 电梯/滑雪大厅” sign and take the lift up to the ski hall on Level 1. Walk straight down the corridor. Look for “虎娃” on your right."],
    "zh-HK": ["由<span class=\"notranslate\" translate=\"no\">雲瑧金陵翠雲山酒店</span>地庫入", "地庫路線", "儲存正門路線圖", "搭升降機落到", "認住酒店紅色「车库出入口」牌入地庫。泊好車，跟藍色「1F 电梯/滑雪大厅」指示牌搭升降機上 1 樓滑雪大廳。沿走廊直行，右手邊就係「虎娃」。"],
    "ms": ["Dari tempat letak kereta bawah tanah <span class=\"notranslate\" translate=\"no\">Hotel Yun-Zen Jinling Cuiyunshan</span>", "Laluan dari parkir", "Simpan laluan dari pintu utama", "Turun dengan lif", "Masuk ke tempat letak kereta bawah tanah hotel melalui pintu bertanda merah “车库出入口”. Selepas meletakkan kereta, ikut papan tanda biru “1F 电梯/滑雪大厅” dan naik lif ke dewan ski di aras 1. Jalan terus di sepanjang koridor. “虎娃” di sebelah kanan."],
    "ja": ["<span class=\"notranslate\" translate=\"no\">ユンゼン金陵翠雲山ホテル</span>の地下駐車場からの道順", "地下駐車場から", "正面玄関からの道順を保存", "へ下ります", "赤い「车库出入口」の看板を目印にホテルの地下駐車場へお入りください。駐車後は青い「1F 电梯/滑雪大厅」の案内に従い、エレベーターで1階のスキーホールまで上がってください。廊下をまっすぐ進むと、右手に「虎娃」があります。"],
    "ko": ["<span class=\"notranslate\" translate=\"no\">윤젠 진링 추이윈산 호텔</span> 지하 주차장에서 오시는 길", "지하 주차장 길 안내", "호텔 정문에서 오는 길 저장", "내려가세요", "빨간색 ‘车库出入口’ 표지판을 따라 호텔 지하 주차장으로 들어오세요. 주차 후 파란색 ‘1F 电梯/滑雪大厅’ 표지판을 따라 엘리베이터를 타고 1층 스키 홀로 올라오세요. 복도를 따라 쭉 걸어오시면 오른쪽에 ‘虎娃’가 보여요."],
    "zh-Hans": ["从<span class=\"notranslate\" translate=\"no\">云瑧金陵翠云山酒店</span>地库到虎娃", "地库指路", "保存正门路线图", "乘电梯下到", "认准酒店红色「车库出入口」牌进地库。停好车，跟着蓝色「1F 电梯/滑雪大厅」指示牌，乘电梯上到一层滑雪大厅。沿走廊直走，右手边就是虎娃。"]
  };
  for (const [path, lang] of guestPages) {
    const html = readFileSync(new URL(path + "index.html", root), "utf8");
    const [heading, shortcut, download, down, up] = garage[lang];
    const sign = text => '<bdi lang="zh-Hans" translate="no" style="white-space:nowrap">' + text + '</bdi>';
    const route = up.replace(/车库出入口|1F 电梯\/滑雪大厅|虎娃/g, sign);
    const jump = '<a class="sec-link sec-link-strong" href="#parking">' + shortcut + '</a>';
    // The active language has a label, not a link that would jump to the top.
    const directory = new URL("https://huwachongli.com/" + path);
    const row = html.match(/<nav class="parking-languages" aria-label="[^"]+">.*?<\/nav>/g);
    assert.equal(row?.length, 1);
    const [chooser] = row;
    const choices = [...chooser.matchAll(/<(a|span) ([^>]+)>([^<]+)<\/\1>/g)];
    assert.equal(choices.length, 6);
    assert.equal(chooser.split("aria-current=").length, 2);
    const codes = ["en", "zh-HK", "ms", "ja", "ko", "zh-Hans"];
    const labels = ["EN", "繁中", "BM", "日本語", "한국어", "简中"];
    for (const [i, [, tag, attrs, label]] of choices.entries()) {
      const code = codes[i];
      assert.equal(label, labels[i]);
      assert.equal(attrs.match(/(?:^| )lang="([^"]+)"/)?.[1], code);
      if (code === lang) {
        assert.equal(tag, "span");
        assert.match(attrs, /aria-current="true"/);
        assert.doesNotMatch(attrs, /href=/);
      } else {
        assert.equal(tag, "a");
        assert.equal(attrs.match(/hreflang="([^"]+)"/)?.[1], code);
        assert.ok(attrs.match(/aria-label="([^"]+)"/)?.[1].startsWith(label));
        const [folder] = guestPages.find(([, item]) => item === code);
        const href = attrs.match(/href="([^"]+)"/)?.[1];
        assert.equal(new URL(href, directory).href, "https://huwachongli.com/" + folder + "#parking");
      }
    }
    const garageLabels = {
      "en": "Save the garage route",
      "zh-HK": "儲存地庫路線圖",
      "ms": "Simpan laluan dari parkir bawah tanah",
      "ja": "地下駐車場からの道順を保存",
      "ko": "지하 주차장 경로 저장",
      "zh-Hans": "保存地库路线图"
    };
    assert.equal(html.split('<script>if (location.hash === "#parking") document.documentElement.classList.add("parking-entry"); else if (location.hash === "#entrance") document.documentElement.classList.add("front-entry");</script>').length, 2);
    const views = {
      "en": [
        "Main entrance",
        "Garage route"
      ],
      "zh-HK": [
        "查看正門路線",
        "查看地庫路線"
      ],
      "ms": [
        "Laluan pintu utama",
        "Laluan dari parkir"
      ],
      "ja": [
        "正面玄関から",
        "地下駐車場から"
      ],
      "ko": [
        "정문 약도",
        "주차장 약도"
      ],
      "zh-Hans": [
        "查看正门路线",
        "查看地库路线"
      ]
    }[lang];
    const pair = (label, anchor) => '<div class="secondary-links route-actions">' +
      '<button type="button" class="route-preview" hidden disabled>' + label + '</button>' +
      anchor + '</div>';
    assert.equal(html.split('class="route-preview"').length, 3);
    assert.equal(html.split('class="secondary-links route-actions"').length, 3);
    const garageFile = "Huwa-Chongli-Garage-" + lang + ".jpg";
    const src = (lang === "en" ? "" : "../") + "routes/" + garageFile;
    const save = '<a class="sec-link sec-link-strong garage-save" href="' + src +
      '" download="' + garageFile + '">' + garageLabels[lang] + '</a>';
    const returnText = {
      "en": "Main entrance directions",
      "zh-HK": "由酒店正門入",
      "ms": "Laluan dari pintu utama",
      "ja": "ホテル正面玄関からの道順",
      "ko": "호텔 정문에서 오시는 길",
      "zh-Hans": "从酒店正门到虎娃"
    }[lang];
    const back = '<a class="sec-link sec-link-strong entrance-return" href="#entrance">' + returnText + '</a>';
    assert.ok(html.includes('<h2 id="entrance" tabindex="-1">'), path);
    assert.equal(html.split('id="entrance"').length - 1, 1);
    assert.equal(html.split('href="#entrance"').length - 1, 1);
    const note = '<div id="parking" class="parking-note" tabindex="-1">' +
      '<div class="garage-route"><h2>' + heading + '</h2>' + chooser + '<p>' + route + '</p></div>' +
      '<p class="order-note">' + wording[lang] + '</p>' + pair(views[1], save) + back + '</div>';
    const card = html.split('</article>')[0];
    assert.equal(html.split('id="parking"').length, 2);
    assert.equal(html.split('href="#parking"').length, 2);
    assert.ok(card.indexOf(jump) > card.indexOf('class="address-cn"'));
    assert.ok(card.indexOf(jump) < card.indexOf('class="steps-grid"'));
    assert.ok(card.slice(card.indexOf('class="steps-grid"'), card.indexOf(note)).includes(down));
    const downloads = [...html.matchAll(/<a [^>]*href="([^"]+)" download="([^"]+)">([^<]+)<\/a>/g)];
    assert.equal(downloads.length, 2);
    assert.deepEqual(downloads.map(match => match[3]), [download, garageLabels[lang]]);
    assert.equal(downloads[1][0], save);
    const front = pair(views[0], downloads[0][0]);
    assert.ok(card.includes('</figcaption></figure></div>' + front + note + '<p class="order-note">'));
    const frontFile = Object.keys(guestAssets).find(key => key.startsWith("visit/routes/0" + (codes.indexOf(lang) + 1) + "_"));
    assert.ok(frontFile);
    for (const [index, key] of [frontFile, "visit/routes/" + garageFile].entries()) {
      const [, href, name] = downloads[index];
      assert.equal(decodeURI(new URL(href, directory).pathname), "/" + key);
      assert.equal(name, key.split("/").at(-1));
      const image = readFileSync(new URL(key, root));
      assert.equal(createHash("sha256").update(image).digest("hex"), guestAssets[key]);
    }
    assert.notEqual(guestAssets["visit/routes/" + garageFile], guestAssets[frontFile]);
    assert.doesNotMatch(html, /free (?:off-street |street )?parking|免费停车|免費泊車|parkir percuma|駐車場無料|무료 주차/i);
  }
});

test("localized restaurant names and hotel names identify different places", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  const place = restaurantEntity();
  const hotel = place.containedInPlace;
  assert.equal(hotel["@id"], origin + "/#yunzen-jinling-cuiyunshan-hotel");
  assert.equal(hotel.name, "张家口云瑧金陵翠云山酒店");
  assert.deepEqual(hotel.sameAs, ["https://hotels.ctrip.com/hotels/68687422.html"]);
  for (const names of [place.alternateName, hotel.alternateName]) {
    assert.equal(new Set(names).size, names.length);
  }
  const hotelNames = new Set([hotel.name, ...hotel.alternateName]);
  assert.ok(![place.name, ...place.alternateName].some(value => hotelNames.has(value)));
  for (const [path, lang] of guestPages) {
    if (lang === "zh-Hans") continue;
    const page = readFileSync(new URL(path + "index.html", root), "utf8");
    const title = page.match(/<title>([^<]+)<\/title>/)[1];
    const name = lang === "en" ? "Huwa Clay Pot Restaurant (Cuiyunshan)" : title.split(/ [|] |｜/)[0];
    const building = page.match(/<p class="hotel-finder"><strong class="notranslate" translate="no">([^<]+)<\/strong>/)[1];
    assert.ok(place.alternateName.includes(name), path + " display name");
    assert.ok(hotel.alternateName.includes(building), path + " hotel");
  }
});

test("Korean visitors can identify Chongli, the restaurant and the sign inside the hotel", () => {
  const page = readFileSync(new URL("../../shenhailan-ai.github.io/visit/ko/index.html", import.meta.url), "utf8");
  const title = page.match(/<title>([^<]+)<\/title>/)[1];
  const description = page.match(/<meta name="description" content="([^"]+)"/)[1];
  const location = page.match(/<p class="hotel-finder">([\s\S]*?)<\/p>/)[1];
  const data = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const visit = data["@graph"].find(x => x["@type"] === "WebPage");
  assert.ok(title.startsWith("후와 뚝배기 요리 (취윈산점)") && title.includes("장자커우 충리"));
  assert.equal(visit.name, title);
  assert.equal(visit.description, description);
  assert.ok(page.includes('property="og:title" content="' + title + '"'));
  assert.ok(page.includes('property="og:description" content="' + description + '"'));
  for (const s of [location, description]) {
    for (const term of ["장자커우시 충리구", "식당", "추이윈산 은하 스키장", "호텔 1층"]) assert.ok(s.includes(term), term);
  }
  assert.ok(location.includes("취윈산") && location.includes("翠云山"));
  assert.ok(location.includes("빨간색") && location.includes(">虎娃</bdi>"));
});

test("the red restaurant sign comes before the nearby ski area, with the correct regional name", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  const skiNames = {
    en: ["Cuiyunshan Galaxy Ski Resort", "Cuiyunshan Yinhe Ski Field"],
    ms: ["Cuiyunshan Galaxy", "Cuiyunshan Yinhe Ski Field"],
    ja: ["翠雲山銀河スキー場", "翠雲山滑雪場"],
    ko: ["추이윈산 은하 스키장", "취운산 은하 스키장"],
  };
  for (const [path, lang] of guestPages) {
    const page = readFileSync(new URL(path + "index.html", root), "utf8");
    const cards = [...page.matchAll(/<p class="hotel-finder">([\s\S]*?)<\/p>/g)];
    assert.equal(cards.length, 1, path);
    const card = cards[0][1];
    const parts = [...card.matchAll(/<span>(.*?)<\/span>/g)].map(m => m[1]);
    assert.equal(parts.length, skiNames[lang] ? 2 : 1, path);
    assert.ok(parts[0].includes(">虎娃</bdi>"), path);
    assert.doesNotMatch(card, /<a\b/i);
    if (skiNames[lang]) {
      const [local, regional] = skiNames[lang];
      const note = parts[1];
      assert.doesNotMatch(note, /[<>]/);
      assert.ok(note.includes(local), path);
      assert.ok(note.includes(lang === "ko" ? "트립닷컴" : "Trip.com"), path);
      assert.equal(note.split(regional).length, 2, path);
      assert.equal(page.split(regional).length, 2, path);
    } else {
      assert.ok(parts[0].includes(lang === "zh-HK" ? "翠雲山銀河滑雪場" : "翠云山银河滑雪场"), path);
    }
  }
});

test("both menu ranges are directly reachable after the garage directions in every language", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  const labels = { en: "Menu", "zh-HK": "餐牌", ms: "Menu", ja: "料理", ko: "메뉴", "zh-Hans": "菜单" };
  for (const [path, lang] of guestPages) {
    const html = readFileSync(new URL(path + "index.html", root), "utf8");
    const [visit, first, second] = [...html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)].map(m => m[0]);
    const afterParking = visit.split('<div id="parking"')[1];
    const links = afterParking.match(/<div class="secondary-links">([\s\S]*?)<\/div>/)[1];
    const anchors = [...links.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([^<]*)<\/a>/g)];
    const choices = anchors.filter(m => m[1].startsWith("#") && m[1].includes("-menu"));
    assert.deepEqual(choices, anchors.slice(0, 2), path);
    for (const [index, target, suffix, range, count] of [[0, first, "", "1–8", 8], [1, second, "2", "9–15", 7]]) {
      const id = lang + "-menu" + suffix;
      assert.equal(choices[index][1], "#" + id, path);
      assert.equal(choices[index][2], labels[lang] + " " + range + " ↓", path);
      assert.ok(target.startsWith('<article id="' + id + '"'), path);
      assert.equal((target.match(/<figure class="dish-item">/g) || []).length, count, path);
    }
  }
});

test("full-size links, localized menu and reviewed image order agree with each article", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  for (const [path, lang] of guestPages) {
    const html = readFileSync(new URL(path + "index.html", root), "utf8");
    const url = origin + "/" + path;
    const prefix = path === "visit/" ? "" : "../";
    const link = 'href="' + prefix + 'img/full/dish-01.jpg"';
    const check = source => checkGuestLinks(source, lang, url);
    assert.deepEqual(check(html), [], path);
    // The hero repeats the first dish intentionally. It must never be skipped.
    assert.equal(html.split(link).length, 3);
    const label = html.match(/<a class="photo-frame"[^>]* (aria-label="[^"]+")/)[1];
    const second = '"url":"' + url + "#" + lang + '-menu2"';
    for (const [from, to] of [
      [link, link.replace("01.", "04.")],
      [link, 'href="https://example.invalid/photo.jpg"'],
      [link, ""],
      [link, link + ' target="_blank"'],
      [link, link + ' href="other"'],
      [label, ""],
      [label, 'aria-label="Other"'],
      ['src="' + prefix + 'img/step-03.jpg"', 'src="' + prefix + 'img/step-02.jpg"'],
      [second, second.replace("menu2", "menu")],
      [second, second.replace(lang + "-menu", "xx-menu")],
      ['"@type":"MenuSection"', '"@type":"MenuItem"'],
      ['"@type":"Menu"', '"@type":"Menu","hasMenuItem":[{}]'],
    ]) {
      const invalid = html.replace(from, to);
      assert.notEqual(html, invalid);
      assert.ok(check(invalid).length, path + " must reject " + to);
    }
    const broken = html.replace(link, link.replace("01.", "02."));
    assert.ok(check(broken).length);
    assert.deepEqual(check(broken.replace(link.replace("01.", "02."), link)), []);
  }
});

test("a direct menu shows the same hotel floor, availability and allergy information", () => {
  const root = new URL("../../shenhailan-ai.github.io/", import.meta.url);
  const text = {
      "en": "Ask what’s available today.",
      "ms": "Tanya staf tentang hidangan yang tersedia hari ini.",
      "ja": "当日の品ぞろえはスタッフまで。",
      "ko": "당일 주문 가능한 메뉴는 직원에게 문의해 주세요.",
      "zh-HK": "菜式以當日供應為準。",
      "zh-Hans": "菜品以当天供应为准。"
  };
  for (const [path, lang] of guestPages) {
    const html = readFileSync(new URL(path + "index.html", root), "utf8");
    const [directions, ...menus] = html.split('</article>').slice(0, 3);
    const level = directions.match(/<p class="floor-line">.*?<\/p>/)?.[0];
    assert.ok(level, path);
    const hotel = level.match(/<span class="notranslate" translate="no">[^<]+<\/span>/)?.[0];
    assert.ok(hotel && directions.includes(text[lang]), path);
    const heading = directions.match(/<div class="garage-route"><h2>(.*?)<\/h2>/)?.[1];
    assert.ok(heading?.includes(hotel), path);
    assert.equal(menus.length, 2);
    for (const menu of menus) {
      const head = menu.match(/<header class="menu-head">(.*?)<\/header>/)?.[1];
      assert.ok(head?.includes(level), path);
      const notes = menu.match(/<p class="allergy-note">([^<]+)<\/p>/)?.[1];
      assert.ok(notes?.endsWith(text[lang]) && notes.length > text[lang].length, path);
    }
    if (lang === "ko") {
      const serving = "몇 분이 나눠 드시기 좋은지는 직원에게 물어보세요.";
      assert.equal(menus[1].split(serving).length - 1, 2);
    }
  }
});
