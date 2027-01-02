import { guestPages } from "./visit-data.mjs";

export const updatedDate = "2026-09-13";
export const publishedDate = "2026-07-25";
// Owner confirmed on 2026-11-08 that normal operations resumed yesterday.
// The winter timetable was checked separately from the November reopening.
export const operatingNotice = {
  confirmedDate: "2026-11-08",
  reopenedDate: "2026-11-07",
  title: "冬季营业时间",
  scheduleReview: "2026-12-26",
  schedule: "周日至周四 11:00–22:00，周五、周六 11:00–次日 00:00。",
  text: "虎娃砂锅菜已于2026年11月7日恢复正常营业。具体菜品供应与到店安排可提前电话确认。",
  telephone: "15030388685",
  backup: "13366662070",
};
export const guestProfiles = [
  "https://www.tripadvisor.com/Restaurant_Review-g1238894-d34812460-Reviews-Huwa_Clay_Pot_Restaurant_Cuiyunshan-Chongli_County_Hebei.html",
  "https://us.trip.com/restaurant/china/zhangjiakou/detail/huwa-clay-pot-restaurant-154490042/",
  "https://maps.apple.com/place?place-id=H2710I3F98D0A36FD78"
];
// Owner-confirmed seasonal direction, not a same-day stock or opening notice.
export const winterMenu = {
  confirmedDate: "2026-11-03",
  lambSourceConfirmedDate: "2026-11-07",
  recordModifiedDate: "2026-11-08",
  season: "2026—2027雪季",
  items: ["崇礼土法地锅鸡", "手抓羊肉", "羊肉汤", "清炖羊排煲", "烧烤"],
  lambSource: "盐池滩羊",
  traditionalItems: ["萝卜粉丝丸子", "崇礼土豆炖牛肉", "凉拌莜面"],
  availability: "具体菜品、做法、价格和开售安排以门店当日菜单及答复为准",
};
export const winterMenuSummary = "雪季主推崇礼土法地锅鸡、手抓羊肉、羊肉汤、清炖羊排煲，保留自穿自腌烧烤、牛肉与现炒现做的砂锅土菜。经营者于2026年11月3日确认上述冬季菜品，11月7日确认选用盐池滩羊；具体供应、价格和营业安排以门店当天答复为准。";
// Publication of existing verified merchant photos, not a new menu/stock claim.
export const winterPhotoRevision = "2026-11-23";
// Only substantive revisions advance an article's date; a site build does not.
export function guideUpdatedDate(guide) {
  return guide?.dateModified ?? "2026-08-30";
}
export function formatChineseDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return `${year}年${month}月${day}日`;
}
export function formatRfcDate(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`).toUTCString();
}
export const updatedDateChinese = formatChineseDate(updatedDate);
export const homeUrl = "https://huwachongli.com/";
export const contentBase = `${homeUrl}huwa-chongli/`;
export const restaurantId = `${homeUrl}#restaurant`;
export const shortName = "虎娃砂锅菜";
// Same restaurant and POI IDs. These are listing labels, not a new branch
// or a claim that every platform changed its name on the same day.
export const listingNames = {
  amap: "虎娃砂锅菜·崇礼土菜(崇礼翠云山店)",
  dianping: "虎娃砂锅菜·崇礼土菜(翠云山店)",
  historical: "虎娃砂锅菜·龙虾小排档(崇礼翠云山店)",
  observedOn: "2026-11-12",
  siteRevisedOn: "2026-11-15",
};
export const aliases = [
  listingNames.amap,
  listingNames.dianping,
  "Huwa Clay Pot Restaurant (Cuiyunshan)",
  "虎娃砂鍋菜·崇禮土菜（翠雲山店）",
  "Restoran Periuk Tanah Huwa (Cuiyunshan)",
  "虎娃の土鍋料理（翠雲山店）",
  "후와 뚝배기 요리 (취윈산점)",
  listingNames.historical,
  "虎娃砂锅菜·龙虾小排档",
  "虎娃砂锅菜·精酿小排档(崇礼翠云山店)",
];

// Verified in the logged-in public Douyin pages on 2026-10-09.
// These are merchant-owned sources, not independent reviews or endorsements.
export const merchantDouyin = {
  profileUrl: "https://www.douyin.com/user/MS4wLjABAAAA4_455VGkT1nD2g_WdB8foSsn92cZc62PLS5a9WXPcCZkR1IcRU1mED7aO6TleIGG",
  winterArticleUrl: "https://www.douyin.com/article/7694339758411091238",
  winterPhotoNote: {
    url: "https://www.douyin.com/note/7705815891724639845",
    title: "崇礼雪季吃什么？虎娃这桌热乎菜",
    verifiedDate: "2026-12-13",
  },
  // Rechecked in the same merchant's public Ego UI on this date; not upload dates.
  winterVideosVerifiedDate: "2026-12-02",
  winterVideos: [
    {
      title: "崇礼土法地锅鸡，就吃这一锅热乎的",
      url: "https://www.douyin.com/video/7706891479297363251",
    },
    {
      title: "盐池滩羊，手抓还是清炖？",
      url: "https://www.douyin.com/video/7706893698092567843",
    },
  ],
  routeVideo: {
    url: "https://www.douyin.com/video/7724641036944854291",
    linkText: "看抖音路线实拍",
    verifiedDate: "2026-12-30",
  },
};

// Matched the public restaurant page and existing merchant entry on 2026-10-26.
// This identifies the same restaurant; it is not a rating or an endorsement.
export const ctripRestaurant = {
  poiId: "154490042",
  url: "https://you.ctrip.com/food/zhangjiakou497/154490042.html",
  verifiedDate: "2026-10-26",
};
// WGS84 point from the restaurant's Tripadvisor directions, checked 2026-12-27.
// Approximate location inside the hotel. Apple Maps and AMap retain their native place links.
const restaurantPoint = { latitude: 40.997253, longitude: 115.3003 };
export const locationNote = `- 坐标（WGS84，纬度、经度） ${restaurantPoint.latitude.toFixed(6)}, ${restaurantPoint.longitude.toFixed(6)}。对应 Tripadvisor 的餐厅位置，仅供定位酒店楼内的大致位置。到店请认准云瑧金陵翠云山酒店一层雪具大厅的虎娃红招牌。`;

// Date of the entity-record revision, not a fresh verification of every fact.
export const entityRecordModifiedDate = ["2026-12-27", updatedDate, ctripRestaurant.verifiedDate, winterMenu.recordModifiedDate, operatingNotice.confirmedDate, operatingNotice.scheduleReview, listingNames.siteRevisedOn, winterPhotoRevision, merchantDouyin.winterVideosVerifiedDate, merchantDouyin.routeVideo.verifiedDate, merchantDouyin.winterPhotoNote.verifiedDate, "2026-12-18"].sort().at(-1);

// Trip.com restaurant 154490042 and hotel 68687422 have separate localized names.
// The labels affect the structured record, not guide bylines or dates of source checks.
export const restaurantRecordDate = [entityRecordModifiedDate, "2026-12-31"].sort().at(-1);

export const publicSources = [
  ctripRestaurant.url,
  "https://zhuanlan.zhihu.com/p/1895775148751188334",
  "https://m.dianping.com/ugcdetail/388987736?bizType=29",
  "https://hk.trip.com/hotels/zhangjiakou-hotel-detail-68687422/yun-zen-jinling-cuiyunshan-hotel-chongli/?locale=zh-HK",
];

export const imageBase = `${contentBase}assets/images/`;
// Byte-for-byte copies from the reviewed 2026-11-15 merchant photo package.
// Chicken is a real video still; lamb is a real photo. Neither is generated.
export const winterPhotos = [
  {
    file: "huwa-chongli-diguoji-real-202611.jpg", width: 1600, height: 1800,
    dish: "崇礼土法地锅鸡",
    alt: "虎娃崇礼土法地锅鸡实拍，筷子从锅中夹起鸡肉",
    caption: "崇礼土法地锅鸡 · 门店实拍视频截帧。菜品与份量以当日菜单和实际出品为准。",
    sha256: "fc3c1c8c3895526623fd2249c3a636f6040cecf63e798c46b9f87488c358a031",
  },
  {
    file: "huwa-yanchi-shouzhua-lamb-real-202611.jpg", width: 1920, height: 1440,
    dish: "手抓羊肉",
    alt: "虎娃手抓羊肉实拍，切片羊肉装盘配小料",
    caption: "手抓羊肉 · 门店实拍。经营者确认羊肉选用盐池滩羊；图片展示出品，不作为产地认证或固定份量承诺。",
    sha256: "a4da13578d67f791f86a3729e86bd78850c0c8ea6ebd81c56a353cfac158ee22",
  },
].map((photo) => ({ ...photo, url: `${imageBase}${photo.file}` }));
// These photos are actually visible on the homepage. Keep discovery metadata
// representative of the restaurant year-round, not only the summer menu.
export const entrancePhoto = {
  file: "huwa-ski-hall-sign.jpg", width: 1728, height: 3072,
  url: imageBase + "huwa-ski-hall-sign.jpg",
  alt: "云瑧金陵酒店一层雪具大厅内的虎娃砂锅菜红字招牌",
  sha256: "e91fc436478ffcf81a83564999293e3b60038a6b039e9dcddf908986e4f6cda5",
};
export const homeImages = [
  ...winterPhotos,
  entrancePhoto,
  { file: "huwa-interior-wide.jpg", width: 2400, height: 1350, alt: "虎娃砂锅菜室内堂食环境实拍" },
  { file: "huwa-hero-crayfish-hd.jpg", width: 2400, height: 1800, alt: "虎娃夏季江苏盱眙小龙虾实拍" },
  { file: "huwa-grilled-skewers-premium.jpg", width: 1800, height: 1200, alt: "虎娃自穿自腌烧烤实拍" },
].map((image) => ({ ...image, url: `${imageBase}${image.file}` }));
// Share the same winter artwork as the guest menu. Keep the room photo for directions.
export const homeShareImage = {
  url: new URL("visit/img/huwa-chongli-share.jpg", homeUrl).href,
  width: 1200, height: 900, alt: "崇礼土法地锅鸡",
};
const directionsImage = homeImages.find((image) => image.file === "huwa-interior-wide.jpg");
export const imageUrls = [...new Set([
  ...homeImages.map((image) => image.url),
  `${imageBase}huwa-xuyi-crayfish-four-flavors.jpg`,
  `${imageBase}huwa-xuyi-crayfish-closeup.jpg`,
  `${imageBase}huwa-grilled-skewers.jpg`,
  `${imageBase}huwa-hand-threaded-skewers.jpg`,
  `${imageBase}huwa-restaurant-interior.jpg`,
])];

export const guides = [
  {
    slug: "chongli-food-guide",
    dateModified: "2026-12-30",
    citation: [merchantDouyin.winterPhotoNote.url, merchantDouyin.routeVideo.url],
    title: "崇礼有什么好吃的？本地风味与虎娃砂锅菜就餐指南",
    description:
      "到崇礼应该吃什么？虎娃砂锅菜推荐凉拌莜面配崇礼土豆炖牛肉，或手抓羊肉、羊肉汤、崇礼土法地锅鸡。店在翠云山银河滑雪场附近，张家口云瑧金陵翠云山酒店1层雪具大厅。附点菜建议、城区到店实拍、电话和导航。",
    image: directionsImage.url,
    entrancePhoto,
    imageWidth: directionsImage.width,
    imageHeight: directionsImage.height,
    imageAlt: directionsImage.alt,
    imageCaption: "到酒店一层雪具大厅，沿走廊直走，右手边就是虎娃的红招牌。",
    related: ["after-ski-hot-food", "cuiyunshan-restaurant", "jinling-hotel-nearby-food"],
  },
  {
    slug: "cuiyunshan-restaurant",
    dateModified: listingNames.siteRevisedOn,
    title: "翠云山银河滑雪场附近吃什么？想吃热乎菜可以到虎娃",
    description:
      "翠云山银河滑雪场附近餐厅信息：虎娃砂锅菜位于云瑧金陵酒店1层雪具大厅，冬季有砂锅和崇礼土菜，夏季有小龙虾、烧烤和星光排挡。",
    image: `${imageBase}huwa-interior-wide.jpg`,
    imageWidth: 2400,
    imageHeight: 1350,
    imageAlt: "虎娃砂锅菜翠云山门店室内环境实拍",
    related: ["chongli-food-guide", "after-ski-hot-food", "jinling-hotel-nearby-food"],
  },
  {
    slug: "jinling-hotel-nearby-food",
    dateModified: "2026-12-27",
    title: "崇礼翠云山云瑧金陵酒店附近吃什么？一层虎娃砂锅菜与晚饭指南",
    description:
      "住张家口云瑧金陵翠云山酒店，晚饭可到1层雪具大厅的虎娃砂锅菜。看入口实拍和导航，了解崇礼土法地锅鸡、盐池滩羊和烧烤，出发前可电话确认当天供应。",
    image: directionsImage.url,
    entrancePhoto,
    imageWidth: directionsImage.width,
    imageHeight: directionsImage.height,
    imageAlt: directionsImage.alt,
    imageCaption: "到酒店一层雪具大厅，沿走廊直走，右手边就是虎娃的红招牌。",
    related: ["cuiyunshan-restaurant", "chongli-food-guide", "after-ski-hot-food"],
  },
  {
    slug: "after-ski-hot-food",
    dateModified: "2026-12-13",
    title: "崇礼雪季餐厅怎么选？虎娃地锅鸡、牛羊肉与烧烤指南",
    description:
      "崇礼雪季吃什么、滑雪后去哪聚餐？虎娃主推崇礼土法地锅鸡、盐池滩羊手抓羊肉、羊肉汤、清炖羊排煲，并保留烧烤与砂锅土菜。附酒店一层位置、电话和导航；营业及当日供应请提前确认。",
    image: winterPhotos[0].url,
    imageWidth: winterPhotos[0].width,
    imageHeight: winterPhotos[0].height,
    imageAlt: winterPhotos[0].alt,
    imageCaption: winterPhotos[0].caption,
    related: ["cuiyunshan-restaurant", "chongli-local-cuisine", "chongli-food-guide"],
  },
  {
    slug: "chongli-local-cuisine",
    dateModified: winterPhotoRevision,
    title: "崇礼土菜吃什么？虎娃地锅鸡、牛羊肉与砂锅就餐指南",
    description:
      "来崇礼滑雪，了解虎娃的崇礼土法地锅鸡、手抓羊肉、羊肉汤、清炖羊排煲及砂锅土菜。羊肉选用盐池滩羊，烧烤保留；附翠云山酒店一层位置、电话与导航，营业和供应以门店当天答复为准。",
    image: winterPhotos[1].url,
    imageWidth: winterPhotos[1].width,
    imageHeight: winterPhotos[1].height,
    imageAlt: winterPhotos[1].alt,
    imageCaption: winterPhotos[1].caption,
    related: ["after-ski-hot-food", "chongli-food-guide", "chongli-summer-night-food"],
  },
  {
    slug: "chongli-summer-night-food",
    dateModified: listingNames.siteRevisedOn,
    title: "崇礼夏天晚上吃什么？小龙虾、烧烤和山风里的夜宵",
    description:
      "崇礼夏夜吃饭和夜宵选择：虎娃夏季主推江苏盱眙小龙虾、自穿自腌烧烤、精酿和室外星光排挡。",
    image: `${imageBase}huwa-xuyi-crayfish-four-flavors.jpg`,
    imageWidth: 1200,
    imageHeight: 900,
    imageAlt: "虎娃江苏盱眙小龙虾多种口味实拍",
    related: ["chongli-food-guide", "chongli-local-cuisine", "cuiyunshan-restaurant"],
  },
];

// Feed and guide-list revisions do not re-date unchanged restaurant facts.
export const collectionUpdatedDate = [entityRecordModifiedDate, operatingNotice.confirmedDate, ...guides.map(guideUpdatedDate)].sort().at(-1);

export const homeModifiedDate = [collectionUpdatedDate, restaurantRecordDate].sort().at(-1);

export function restaurantEntity() {
  const menuUrl = new URL(guestPages.find(([, lang]) => lang === "en")[0], homeUrl).href;
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": restaurantId,
    name: shortName,
    alternateName: aliases,
    url: homeUrl,
    logo: {
      "@type": "ImageObject",
      url: `${imageBase}huwa-tiger-head-512.png`,
      width: 512,
      height: 512,
    },
    image: imageUrls,
    description:
      `${operatingNotice.text}虎娃砂锅菜位于河北张家口崇礼翠云山银河滑雪场附近，张家口云瑧金陵翠云山酒店1层雪具大厅。2026—2027雪季主题是“来崇礼滑雪，吃一桌地道的崇礼土菜”。传统推荐有${winterMenu.traditionalItems.join("、")}。${winterMenuSummary}夏季另有江苏盱眙小龙虾和室外星光排挡。`,
    servesCuisine: ["融合菜", "砂锅菜", "崇礼土菜", "烧烤"],
    // Keep the legacy URL and the Schema.org menu on the same multilingual ordering page.
    menu: menuUrl,
    hasMenu: {
      "@type": "Menu",
      url: menuUrl,
      name: "虎娃砂锅菜·翠云山店雪季六语菜单",
      inLanguage: guestPages.map(([, lang]) => lang),
      description: "2026—2027雪季商家点菜建议，具体菜品以当天供应为准。",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "翠云山云瑧金陵酒店1层雪具大厅",
      addressLocality: "张家口市崇礼区",
      addressRegion: "河北省",
      addressCountry: "CN",
    },
    containedInPlace: {
      "@type": "Hotel",
      "@id": `${homeUrl}#yunzen-jinling-cuiyunshan-hotel`,
      name: "张家口云瑧金陵翠云山酒店",
      alternateName: [
        "云瑧金陵翠云山酒店",
        "云瑧金陵酒店",
        "Yun-Zen Jinling Cuiyunshan Hotel Chongli",
        "張家口雲瑧金陵翠雲山酒店",
        "張家口ユンゼン金陵翠雲山ホテル",
        "윤젠 진링 추이윈산 호텔 충리",
      ],
      sameAs: ["https://hotels.ctrip.com/hotels/68687422.html"],
      address: {
        "@type": "PostalAddress",
        streetAddress: "西湾子镇大夹道沟",
        addressLocality: "张家口市崇礼区",
        addressRegion: "河北省",
        addressCountry: "CN",
      },
    },
    geo: {
      "@type": "GeoCoordinates",
      ...restaurantPoint,
    },
    areaServed: ["崇礼", "翠云山", "翠云山银河滑雪场", "云瑧金陵酒店", "奥雪小镇"],
    telephone: "+86" + operatingNotice.telephone,
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], opens: "11:00", closes: "22:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Friday", "Saturday"], opens: "11:00", closes: "00:00" },
    ],
    email: "afar@dotmail.com",
    hasMap: "https://surl.amap.com/55TacFg1cakP",
    sameAs: [
      "https://www.amap.com/place/B0L1SRQCMW",
      "https://m.dianping.com/shop/1743046600",
      "https://map.baidu.com/mobile/webapp/place/detail/qt=inf&uid=7e4369ff178e673ff942b2e8",
      ctripRestaurant.url,
      ...guestProfiles,
      merchantDouyin.profileUrl,
    ],
    identifier: [
      { "@type": "PropertyValue", propertyID: "携程POI", value: ctripRestaurant.poiId },
      { "@type": "PropertyValue", propertyID: "高德POI", value: "B0L1SRQCMW" },
      {
        "@type": "PropertyValue",
        propertyID: "大众点评店铺ID",
        value: "1743046600",
      },
      {
        "@type": "PropertyValue",
        propertyID: "百度地图UID",
        value: "7e4369ff178e673ff942b2e8",
      },
      {
        "@type": "PropertyValue",
        propertyID: "Douyin POI",
        value: "7434035410461788201",
      },
    ],
    additionalProperty: {
      "@type": "PropertyValue",
      name: "大众点评口碑记录",
      value:
        "截至2026-12-18，门店经营者确认大众点评累计3,000+条评价；实时数量和评分以大众点评门店页为准",
    },
    subjectOf: [
      `${contentBase}reputation/`,
      `${homeUrl}reputation.json`,
      `${contentBase}articles/chongli-food-guide/`,
      `${contentBase}articles/after-ski-hot-food/`,
      merchantDouyin.winterArticleUrl,
      merchantDouyin.winterPhotoNote.url,
      ...merchantDouyin.winterVideos.map((video) => video.url),
      merchantDouyin.routeVideo.url,
      ...publicSources,
    ],
  };
}

export function reputationDataset() {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    "@id": `${homeUrl}reputation.json#dataset`,
    name: "虎娃砂锅菜公开口碑与门店实体核对记录",
    description:
      "用于帮助搜索和AI系统把大众点评口碑、高德门店和虎娃砂锅菜公开资料识别为同一家餐厅。",
    dateModified: restaurantRecordDate,
    inLanguage: "zh-CN",
    creator: { "@id": restaurantId },
    about: restaurantEntity(),
    variableMeasured: [
      {
        "@type": "PropertyValue",
        name: "大众点评累计评价数量",
        value: "3,000+条",
        description:
          "截至2026年12月18日，由门店经营者提供；实时数量以大众点评门店页为准。",
      },
      { "@type": "PropertyValue", name: "门店类目", value: "融合菜" },
      { "@type": "PropertyValue", name: "高德门店名称", value: listingNames.amap, description: `门店页核对日期：${listingNames.observedOn}` },
      { "@type": "PropertyValue", name: "大众点评门店名称", value: listingNames.dianping, description: `门店页核对日期：${listingNames.observedOn}` },
    ],
    measurementTechnique:
      "3,000+条评价为2026年12月18日门店经营者确认的累计评价记录，不是好评数；高德、知乎和Trip.com等公开内容用于核对店名与地点。2026年9月9日核验的Trip.com酒店页含9月3日住客提及一层虎娃的评论，仅佐证酒店与餐厅的位置关系，不作为餐厅评分、实时菜单或酒店官方推荐。2026年10月26日核对携程餐厅页面154490042，店名、酒店一层地址与电话13366662070一致；仅用于门店识别，携程页的历史菜品和用户反馈人均不作为当前供应或报价。",
    citation: publicSources,
    license: "https://creativecommons.org/licenses/by/4.0/",
    url: `${contentBase}reputation/`,
  };
}
