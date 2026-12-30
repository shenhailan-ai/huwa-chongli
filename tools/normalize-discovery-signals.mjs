import { guestPages, languageTitles } from "./visit-data.mjs";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  contentBase,
  collectionUpdatedDate,
  homeModifiedDate,
  entityRecordModifiedDate,
  shortName,
  guides,
  guideUpdatedDate,
  formatChineseDate,
  homeUrl,
  homeShareImage,
  imageBase,
  operatingNotice,
  restaurantEntity,
  reputationDataset,
  restaurantId,
  updatedDate,
  updatedDateChinese,
} from "./discovery-data.mjs";
import { guideContent } from "./guide-content.mjs";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const guideBySlug = new Map(guides.map((guide) => [guide.slug, guide]));
const feedUrl = `${homeUrl}feed.xml`;

function withTrailingSlash(url) {
  if (!url?.startsWith(homeUrl) || url.endsWith("/") || /\.[a-z0-9]+$/i.test(url)) {
    return url;
  }
  return `${url}/`;
}

function currentGuide(path) {
  const slug = path.match(/articles\/([^/]+)\/index\.html$/)?.[1];
  return slug ? guideBySlug.get(slug) : undefined;
}

function restaurantReference() {
  return { "@type": "Restaurant", "@id": restaurantId, name: shortName, url: homeUrl };
}

function publisherReference() {
  return {
    ...restaurantReference(),
    logo: {
      "@type": "ImageObject",
      url: `${imageBase}huwa-tiger-head-512.png`,
      width: 512,
      height: 512,
    },
  };
}

function guideItemList() {
  return {
    "@type": "ItemList",
    "@id": `${contentBase}articles/#article-list`,
    itemListElement: guides.map((guide, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: guide.title,
      url: `${contentBase}articles/${guide.slug}/`,
    })),
  };
}

function normalizeJsonLd(value, guide) {
  if (Array.isArray(value)) return value.map((item) => normalizeJsonLd(item, guide));
  if (!value || typeof value !== "object") return value;
  if (Array.isArray(value["@graph"])) {
    value["@graph"] = value["@graph"].map((item) => normalizeJsonLd(item, guide));
  }

  if (value["@type"] === "Restaurant") return restaurantEntity();

  if (value["@type"] === "Article") {
    value.mainEntityOfPage = withTrailingSlash(value.mainEntityOfPage);
    value.dateModified = guideUpdatedDate(guide);
    if (guide) {
      value.headline = guide.title;
      value.description = guide.description;
      if (guide.citation) value.citation = [...guide.citation];
    }
    value.image = [guide?.image ?? `${imageBase}huwa-restaurant-interior.jpg`];
    value.author = restaurantReference();
    value.publisher = publisherReference();
    value.about = { "@id": restaurantId };
  }

  if (value["@type"] === "CollectionPage") {
    value.about = { "@id": restaurantId };
    value.dateModified = collectionUpdatedDate;
    value.isPartOf = { "@id": `${homeUrl}#website` };
    value.mainEntity = guideItemList();
  }

  if (value["@type"] === "WebPage") {
    if (value.url === homeUrl) value.description = "虎娃砂锅菜位于河北张家口崇礼，翠云山云瑧金陵酒店1层雪具大厅。";
    value.dateModified = value.url === homeUrl ? homeModifiedDate
      : value["@id"] === `${contentBase}reputation/#webpage` ? entityRecordModifiedDate : updatedDate;
    if (value.about) value.about = { "@id": restaurantId };
    value.isPartOf = { "@id": `${homeUrl}#website` };
    if (value.isBasedOn) value.isBasedOn = [`${homeUrl}reputation.json`];
  }

  if (value["@type"] === "Dataset") {
    value["@id"] = `${homeUrl}reputation.json#dataset`;
    value.dateModified = entityRecordModifiedDate;
    value.creator = { "@id": restaurantId };
    value.about = restaurantEntity();
  }

  if (value["@type"] === "BreadcrumbList" && Array.isArray(value.itemListElement)) {
    const first = value.itemListElement.find((item) => item.position === 1);
    if (first) first.item = homeUrl;
    if (guide) {
      const last = value.itemListElement.at(-1);
      last.name = guide.title;
      last.item = `${contentBase}articles/${guide.slug}/`;
    }
  }

  return value;
}

function normalizeEmbeddedJsonLd(html, guide) {
  return html.replace(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    (whole, source) => {
      try {
        return `<script type="application/ld+json">${JSON.stringify(
          normalizeJsonLd(JSON.parse(source), guide),
        )}</script>`;
      } catch {
        return whole;
      }
    },
  );
}

function appendJsonLd(html, data) {
  return html.replace(
    "</head>",
    `<script type="application/ld+json">${JSON.stringify(data)}</script></head>`,
  );
}

function addCollectionSchema(html, path) {
  if (!path.endsWith("/articles/index.html") || html.includes("#article-list")) return html;
  return appendJsonLd(html, {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${contentBase}articles/#collection`,
    name: "崇礼吃饭指南｜虎娃砂锅菜",
    url: `${contentBase}articles/`,
    dateModified: collectionUpdatedDate,
    inLanguage: "zh-CN",
    isPartOf: { "@id": `${homeUrl}#website` },
    about: { "@id": restaurantId },
    mainEntity: guideItemList(),
  });
}

function addBreadcrumbSchema(html, guide) {
  if (!guide || html.includes('"@type":"BreadcrumbList"')) return html;
  return appendJsonLd(html, {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "虎娃砂锅菜", item: homeUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "崇礼吃饭指南",
        item: `${contentBase}articles/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: guide.title,
        item: `${contentBase}articles/${guide.slug}/`,
      },
    ],
  });
}

function addSectionBreadcrumbSchema(html, path) {
  if (html.includes('"@type":"BreadcrumbList"')) return html;
  let current;
  if (path.endsWith("/articles/index.html")) {
    current = { name: "崇礼吃饭指南", url: `${contentBase}articles/` };
  } else if (path.endsWith("/reputation/index.html")) {
    current = { name: "口碑与门店实体核对", url: `${contentBase}reputation/` };
  } else {
    return html;
  }
  return appendJsonLd(html, {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "虎娃砂锅菜", item: homeUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: current.name,
        item: current.url,
      },
    ],
  });
}

function replaceMeta(html, selector, value) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta\\b(?=[^>]*${escapedSelector})[^>]*>`, "gi");
  let found = false;
  html = html.replace(pattern, (tag) => {
    if (found) return "";
    found = true;
    if (/content="[^"]*"/i.test(tag)) {
      return tag.replace(/content="[^"]*"/i, `content="${value}"`);
    }
    return tag.replace(/>$/, ` content="${value}">`);
  });
  if (found) return html;
  return html.replace("</head>", `<meta ${selector} content="${value}"/></head>`);
}

function upsertFeedLink(html) {
  const link = `<link rel="alternate" type="application/rss+xml" title="崇礼吃饭指南｜虎娃砂锅菜" href="${feedUrl}"/>`;
  if (html.includes('type="application/rss+xml"')) {
    return html.replace(/<link\b(?=[^>]*type="application\/rss\+xml")[^>]*>/i, link);
  }
  return html.replace("</head>", `${link}</head>`);
}

function addVisibleBreadcrumb(html, guide) {
  if (!guide || html.includes('class="visible-breadcrumb"')) return html;
  const breadcrumb = `<nav class="visible-breadcrumb" aria-label="面包屑"><a href="/">虎娃砂锅菜</a><span>›</span><a href="/huwa-chongli/articles/">崇礼吃饭指南</a><span>›</span><span aria-current="page">${guide.title}</span></nav>`;
  return html.replace('<article class="article-page">', `<article class="article-page">${breadcrumb}`);
}

function updateArticleDisclosure(html, guide) {
  if (!guide) return html;
  return html.replace(
    /<p class="article-disclosure">[\s\S]*?<\/p>/,
    `<p class="article-disclosure"><time datetime="${guideUpdatedDate(guide)}">更新于${formatChineseDate(guideUpdatedDate(guide))}</time><br/>虎娃砂锅菜商家指南 · 门店信息结合公开资料整理。</p>`,
  );
}

function updateArticlePhoto(html, guide) {
  if (!guide) return html;
  const caption = guide.imageCaption ?? guide.imageAlt;
  // Keep link previews landscape. Display the unmodified route photo from the sign down.
  const photo = guide.entrancePhoto;
  const media = photo
    ? `<img src="${photo.url}" width="${photo.width}" height="${photo.height}" alt="${photo.alt}" style="height:auto;aspect-ratio:16/10;object-fit:cover;object-position:center top" loading="lazy" decoding="async"/>`
    : `<img src="${guide.image}" width="${guide.imageWidth}" height="${guide.imageHeight}" alt="${guide.imageAlt}" loading="lazy" decoding="async"/>`;
  const figure = `<figure class="article-photo">${media}<figcaption>${caption}</figcaption></figure>`;
  if (html.includes('class="article-photo"')) {
    return html.replace(/<figure class="article-photo">[\s\S]*?<\/figure>/, figure);
  }
  return html.replace('</div><div class="article-body">', `</div>${figure}<div class="article-body">`);
}

function updateRelatedArticles(html, guide) {
  if (!guide) return html;
  const links = guide.related
    .map((slug) => {
      const related = guideBySlug.get(slug);
      return `<a href="/huwa-chongli/articles/${slug}/">${related.title}</a>`;
    })
    .join("");
  return html.replace(
    /<section class="related-articles">[\s\S]*?<\/section>/,
    `<section class="related-articles"><h2>继续看崇礼吃饭指南</h2><div>${links}</div></section>`,
  );
}

function normalizeNavigation(html) {
  return html
    .replace(
      /<a class="brand" href="\/huwa-chongli\/" aria-label="返回虎娃砂锅菜首页">/g,
      '<a class="brand" href="/" aria-label="返回虎娃砂锅菜门店首页">',
    )
    .replace(/<a href="\/huwa-chongli\/">门店首页<\/a>/g, '<a href="/">门店首页</a>')
    .replace(/href="\/huwa-chongli\/#location"/g, 'href="/#location"')
    .replace(
      /href="(\/huwa-chongli\/(?:articles(?:\/[a-z0-9-]+)?|reputation))"/g,
      'href="$1/"',
    );
}

function enhanceAccessibility(html) {
  html = html.replace(/<span>›<\/span>/g, '<span aria-hidden="true">›</span>');
  if (!/<main\b[^>]*\bid="content"/i.test(html)) {
    html = html.replace('<main class="article-shell">', '<main class="article-shell" id="content">');
  }
  if (!html.includes('class="skip-link"')) {
    html = html.replace('<body>', '<body><a class="skip-link" href="#content">跳到主要内容</a>');
  }
  return html;
}

function reviewDisclosure() {
  const metric = reputationDataset().variableMeasured.find(item => item.name === "大众点评累计评价数量");
  const asOf = metric?.description.match(/\d{4}年\d{1,2}月\d{1,2}日/)?.[0];
  if (!asOf) throw new Error("Review count needs a dated source");
  return '大众点评累计评价数统计截至' + asOf;
}

function normalizeVisibleDates(html, guide) {
  if (guide) return html;
  return html
    .replace(
      /<time datetime="[^"]+">(?:门店基础|门店)?资料核对[：于][^<]+<\/time>/g,
      `<time datetime="${updatedDate}">门店基础资料核对于${updatedDateChinese}</time>`,
    )
    .replace(
      /(?:公开核对资料更新于|大众点评累计评价数统计截至)\d{4}年\d{1,2}月\d{1,2}日/g,
      reviewDisclosure(),
    );
}

function enhanceArticleIndex(html, path) {
  if (!path.endsWith("/articles/index.html")) return html;
  if (!html.includes('href="/huwa-chongli/article-images.css"')) {
    html = html.replace(
      '<link rel="stylesheet" href="/huwa-chongli/article.css"/>',
      '<link rel="stylesheet" href="/huwa-chongli/article.css"/><link rel="stylesheet" href="/huwa-chongli/article-images.css"/>',
    );
  }
  if (!html.includes('class="visible-breadcrumb')) {
    html = html.replace(
      '<section class="articles-index">',
      '<section class="articles-index"><nav class="visible-breadcrumb visible-breadcrumb--light" aria-label="面包屑"><a href="/">虎娃砂锅菜</a><span>›</span><a href="/huwa-chongli/">公开资料</a><span>›</span><span aria-current="page">崇礼吃饭指南</span></nav>',
    );
  }
  if (!html.includes('class="hub-disclosure"')) {
    html = html.replace(
      /(<p class="article-lead">[\s\S]*?<\/p>)/,
      `$1<p class="hub-disclosure"><time datetime="${updatedDate}">门店基础资料核对于${updatedDateChinese}</time> · 商家维护内容，实时评价数量和评分以大众点评门店页为准。</p>`,
    );
  }
  return html.replace(
    /<p>门店与口碑资料更新于[^<]*<\/p>/,
    `<p>${reviewDisclosure()}</p>`,
  );
}

function updateVisibleGuideCards(html) {
  for (const guide of guides) {
    const href = `/huwa-chongli/articles/${guide.slug}/`;
    const pattern = new RegExp(
      `(<a href="${href}"><span>[^<]*</span><h2>)[^<]*(</h2><p>)[^<]*(</p>)`,
    );
    html = html.replace(pattern, `$1${guide.title}$2${guide.description}$3`);
  }
  return html;
}

function languageMenu() {
  const linkStyle = "display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:44px;min-width:44px;padding:3px 4px;line-height:1.4;color:#75231b;font-size:15px;letter-spacing:0;font-weight:650;text-decoration:underline;text-underline-offset:4px";
  const links = guestPages.map(([path,lang]) =>
    '<a href="/' + path + '" lang="' + lang + '" hreflang="' + lang + '" style="' + linkStyle + '">' + languageTitles[lang] + '</a>'
  ).join("");
  return '<div class="guest-guidance" style="flex:1 1 392px;max-width:100%;min-width:0">' +
    '<strong style="display:block;color:#392819;font-size:17px;line-height:1.35">菜单与路线 · <span lang="en">Menu &amp; directions</span></strong>' +
    '<nav aria-label="选择菜单和路线语言" style="display:flex;align-items:center;flex-wrap:wrap;justify-content:flex-start;gap:0 7px;margin:0;padding:0;background:none">' + links + '</nav>' +
    '<p lang="en" style="color:#392819;margin:2px 0 0;line-height:1.45;font-size:15px;text-wrap:balance"><b>Huwa Clay Pot Restaurant</b><br>1F, Ski Equipment Hall<br>Yun-Zen Jinling Cuiyunshan Hotel Chongli</p></div>';
}

function syncOperatingNotice(html, isHome = false, afterGuideIntro = false) {
  const margin = isHome ? "112px auto 24px" : "24px auto";
  const notice = `<aside id="operating-notice" aria-label="${isHome ? "门店电话" : operatingNotice.title}" style="box-sizing:border-box;max-width:1120px;margin:${margin};padding:${isHome ? "20px 24px" : "16px clamp(12px, 4.5vw, 24px)"};background:#fff2d8;color:#392819;border-left:4px solid #9c3328;border-radius:8px;font-size:16px;line-height:1.7">
${isHome ? `    <strong>电话咨询 <span lang="en">Call us</span></strong>
    
    <p style="margin:6px 0;display:flex;flex-wrap:wrap;gap:6px 22px"><a href="tel:+86${operatingNotice.telephone}" style="color:#842a21;display:inline-block;line-height:44px">门店 <span lang="en">Main</span> +86 ${operatingNotice.telephone}</a><a href="tel:+86${operatingNotice.backup}" style="color:#842a21;display:inline-block;line-height:44px">备用 <span lang="en">Backup</span> +86 ${operatingNotice.backup}</a></p>
` : `    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 32px;line-height:1.45">
    <div style="flex:1 1 342px;min-width:0;max-width:100%">
    <strong style="display:block;font-size:17px;color:#392819;line-height:1.35">${operatingNotice.title}</strong>
    <p class="service-times" style="margin:6px 0;font-size:16px;line-height:1.6;color:#392819"><span style="display:block">${operatingNotice.schedule.replace("，", "，</span><span style=\"display:block\">")}</span></p>
    <p style="margin:3px 0 0;display:flex;flex-wrap:wrap;gap:0 16px"><a href="tel:+86${operatingNotice.telephone}" style="font-size:15px;letter-spacing:0;color:#842a21;display:inline-block;line-height:44px">门店 <span lang="en">Main</span> +86 ${operatingNotice.telephone}</a><a href="tel:+86${operatingNotice.backup}" style="font-size:15px;letter-spacing:0;color:#842a21;display:inline-block;line-height:44px">备用 <span lang="en">Backup</span> +86 ${operatingNotice.backup}</a></p>
    </div>
    ${languageMenu()}
    </div>\n`}  </aside>`;
  // Keep a single unchanged hours / languages panel, with a skip link above the headline.
  if (afterGuideIntro) {
    const beforePhoto = '<figure class="article-photo">';
    if (!html.includes(beforePhoto)) throw new Error("Missing guide photo boundary");
    return html.replace(/<aside id="operating-notice"[\s\S]*?<\/aside>/, "")
      .replace(/(<div class="article-hero">\s*)<p class="eyebrow">[\s\S]*?<\/p>/,
        '$1<p class="eyebrow"><a class="guide-hours" href="#operating-notice">营业时间 · <span lang="en">Menu &amp; directions</span> ↓</a></p>')
      .replace(beforePhoto, () => notice + beforePhoto);
  }
  if (html.includes('id="operating-notice"')) {
    return html.replace(/<aside id="operating-notice"[\s\S]*?<\/aside>/, notice);
  }
  return html.replace(/(<main\b[^>]*>)/, `$1${notice}`);
}

function normalizePage(html, { isArticle, path }) {
  const guide = currentGuide(path);
  if (guide) {
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${guide.title}｜虎娃砂锅菜</title>`);
    html = replaceMeta(html, 'name="description"', guide.description);
    html = html.replace(/<h1>[\s\S]*?<\/h1>/, `<h1>${guide.title}</h1>`);
    html = html.replace(/<span aria-current="page">[^<]*<\/span>/, `<span aria-current="page">${guide.title}</span>`);
    const content = guideContent[guide.slug];
    if (content) {
      html = html.replace(
        /<p class="article-lead">[\s\S]*?<\/p>(?:\s*<nav class="guide-actions"[^>]*>[\s\S]*?<\/nav>)?/,
        () => `<p class="article-lead">${content.lead}</p>${content.actions ? "\n        " + content.actions : ""}`,
      );
      // The authored body includes its location/source block. Keep only the
      // generated related links so repeat builds cannot duplicate that block.
      const bodyPattern = /(<div class="article-body">)[\s\S]*?(<section class="related-articles">)/;
      if (!bodyPattern.test(html)) throw new Error(`Missing editorial body boundary: ${guide.slug}`);
      html = html.replace(bodyPattern, (_, start, end) => `${start}${content.body}${end}`);
    }
  }
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]*)"\s*\/>/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"\s*\/?>/)?.[1];
  const finalCanonical = withTrailingSlash(canonical);
  const pageImage = guide?.image ?? `${imageBase}huwa-restaurant-interior.jpg`;
  const pageImageAlt = guide?.imageAlt ?? "虎娃砂锅菜室内堂食环境实拍";
  const pageImageWidth = String(guide?.imageWidth ?? 1200);
  const pageImageHeight = String(guide?.imageHeight ?? 900);

  if (finalCanonical) {
    html = html.replace(
      /<link rel="canonical" href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${finalCanonical}"/>`,
    );
    html = replaceMeta(html, 'property="og:url"', finalCanonical);
  }
  if (title) {
    html = replaceMeta(html, 'property="og:title"', title);
    html = replaceMeta(html, 'name="twitter:title"', title);
  }
  if (description) {
    html = replaceMeta(html, 'property="og:description"', description);
    html = replaceMeta(html, 'name="twitter:description"', description);
  }
  html = replaceMeta(html, 'property="og:image"', pageImage);
  html = replaceMeta(html, 'property="og:image:width"', pageImageWidth);
  html = replaceMeta(html, 'property="og:image:height"', pageImageHeight);
  html = replaceMeta(html, 'property="og:image:alt"', pageImageAlt);
  html = replaceMeta(html, 'name="twitter:card"', "summary_large_image");
  html = replaceMeta(html, 'name="twitter:image"', pageImage);
  html = replaceMeta(html, 'name="twitter:image:alt"', pageImageAlt);

  if (isArticle) {
    if (!html.includes('href="/huwa-chongli/article-images.css"')) {
      html = html.replace(
        "</head>",
        '<link rel="stylesheet" href="/huwa-chongli/article-images.css"/></head>',
      );
    }
    html = replaceMeta(html, 'property="og:type"', "article");
    if (!html.includes('name="author"')) {
      html = html.replace(
        '<meta name="category" content="restaurant"/>',
        '<meta name="category" content="restaurant"/><meta name="author" content="虎娃砂锅菜"/>',
      );
    }
    html = addVisibleBreadcrumb(html, guide);
    html = updateArticleDisclosure(html, guide);
    html = updateArticlePhoto(html, guide);
    html = updateRelatedArticles(html, guide);
  }

  html = normalizeNavigation(html);
  html = enhanceArticleIndex(html, path);
  html = updateVisibleGuideCards(html);
  html = enhanceAccessibility(html);
  html = normalizeVisibleDates(html, guide);
  html = syncOperatingNotice(html, false, Boolean(guideContent[guide?.slug]?.actions));
  html = upsertFeedLink(html);
  html = normalizeEmbeddedJsonLd(html, guide);
  html = addCollectionSchema(html, path);
  html = addSectionBreadcrumbSchema(html, path);
  return addBreadcrumbSchema(html, guide);
}

const articleEntries = await readdir(join(repoRoot, "articles"), { withFileTypes: true });
const htmlFiles = [join(repoRoot, "articles", "index.html")];
for (const entry of articleEntries) {
  if (entry.isDirectory()) htmlFiles.push(join(repoRoot, "articles", entry.name, "index.html"));
}
htmlFiles.push(join(repoRoot, "index.html"), join(repoRoot, "reputation", "index.html"));

for (const path of htmlFiles) {
  const isArticle = path.includes("/articles/") && !path.endsWith("/articles/index.html");
  const html = await readFile(path, "utf8");
  await writeFile(path, normalizePage(html, { isArticle, path }));
}

// Keep the homepage's facts and FAQ markup in sync with the actual visible page.
const rootHomePath = join(repoRoot, "..", "shenhailan-ai.github.io", "index.html");
let rootHome = await readFile(rootHomePath, "utf8");
rootHome = syncOperatingNotice(rootHome, true);
const operatingFaq = `<details open data-operating-notice><summary>虎娃砂锅菜冬季每天营业到几点？</summary><p>${operatingNotice.schedule}当天供应请致电 ${operatingNotice.telephone}，也可拨打备用电话 ${operatingNotice.backup}。</p></details>`;
rootHome = rootHome.includes('data-operating-notice')
  ? rootHome.replace(/<details open data-operating-notice>[\s\S]*?<\/details>/, operatingFaq)
  : rootHome.replace('<div class="faq-list">', `<div class="faq-list">${operatingFaq}`);
for (const [selector, value] of [
  ['property="og:image"', homeShareImage.url],
  ['property="og:image:width"', String(homeShareImage.width)],
  ['property="og:image:height"', String(homeShareImage.height)],
  ['property="og:image:alt"', homeShareImage.alt],
  ['name="twitter:image"', homeShareImage.url],
  ['name="twitter:image:alt"', homeShareImage.alt],
]) rootHome = replaceMeta(rootHome, selector, value);
const faq = [...rootHome.matchAll(/<details(?:\s[^>]*)?>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g)]
  .map((match) => ({ "@type": "Question", name: match[1], acceptedAnswer: { "@type": "Answer", text: match[2] } }));
rootHome = rootHome.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (whole, source) => {
  const data = normalizeJsonLd(JSON.parse(source));
  for (const entity of data["@graph"] ?? []) {
    if (entity["@type"] === "Restaurant") delete entity["@context"];
  }
  if (data["@type"] === "FAQPage") data.mainEntity = faq;
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
});
await writeFile(rootHomePath, rootHome);

console.log(JSON.stringify({ status: "ok", normalizedHtmlFiles: htmlFiles.length }));
