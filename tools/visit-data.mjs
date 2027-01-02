// Reviewed against the winter Dianping menu, Ctrip 154490042 and Tripadvisor 34812460 on 2026-12-26.
export const visitReview = {
  "asOf": "2026-12-26",
  "confirmedMenuLabel": "凉拌崇礼莜面",
  "phone": "+8615030388685"
};
// Preserve local currency on the public Trip.com restaurant link.
export const tripLinks = {
  "en": "https://us.trip.com/restaurant/china/zhangjiakou/detail/restaurant-154490042/?locale=en-US&amp;curr=USD",
  "zh-HK": "https://hk.trip.com/restaurant/china/zhangjiakou/detail/restaurant-154490042/?locale=zh_hk&amp;curr=HKD",
  "ms": "https://my.trip.com/restaurant/china/zhangjiakou/detail/restaurant-154490042/?locale=ms_my&amp;curr=MYR",
  "ko": "https://kr.trip.com/restaurant/china/zhangjiakou/detail/restaurant-154490042/?locale=ko_kr&amp;curr=KRW"
};
export const languageTitles = {
  "en": "English",
  "zh-HK": "繁體中文",
  "ms": "Bahasa Melayu",
  "ja": "日本語",
  "ko": "한국어",
  "zh-Hans": "简体中文"
};
// Actual revision of menu units, guest instructions and route copy in all six editions.
export const guestContentDate = "2026-12-30";
// Later revisions belong to the specific language that changed.
export function guestPageDate(lang) {
  return Object.hasOwn(languageTitles, lang) ? "2027-01-02" : guestContentDate;
}
export const guestPages = [
  [
    "visit/",
    "en",
    "per skewer",
    "2cecd3942ce0009007b2868471cba8a3c4bb1cdfc01b0ba6dfd2fa887a0f2b64"
  ],
  [
    "visit/zh-hk/",
    "zh-HK",
    "每串",
    "63285eaef1d9b49fb4a90b29818b13fb8e814a42fc91f383c1a77000f810d87d"
  ],
  [
    "visit/ms/",
    "ms",
    "secucuk",
    "86f87e727722581c7118ef11539ecae61937dc9e345989dc08dd62e45800e6d0"
  ],
  [
    "visit/ja/",
    "ja",
    "1本",
    "569dcec06bbbefe88f39b3bcf8ec5ceef83387cbcdc757424541a78bce853707"
  ],
  [
    "visit/ko/",
    "ko",
    "1꼬치",
    "5fecb5f39625b53e3a6754ae6501fe555cb5b905a550940e7cdc985e71252730"
  ],
  [
    "visit/zh-cn/",
    "zh-Hans",
    "每串",
    "b5b5c1efd8ec8733afa68d3ce6ced66eb38a952392f939691dc5faee83511239"
  ]
];
export const guestDishes = [
  [
    "崇礼土法地锅鸡",
    118
  ],
  [
    "崇礼土豆炖牛肉",
    68
  ],
  [
    "砂锅牛腩西红柿",
    68
  ],
  [
    "虎娃清炖羊排煲",
    158
  ],
  [
    "砂锅萝卜粉丝丸子",
    59
  ],
  [
    "手抓羊肉",
    158
  ],
  [
    "经典羊肉串",
    6
  ],
  [
    "油泼毛血旺",
    68
  ],
  [
    "砂锅泼辣牛肉",
    118
  ],
  [
    "一品鹌鹑蛋",
    20
  ],
  [
    "砂锅蒜蓉粉丝虾",
    68
  ],
  [
    "香辣羊拐筋",
    98
  ],
  [
    "盐池滩羊汤",
    48
  ],
  [
    "砂锅麻婆豆腐",
    28
  ],
  [
    "凉拌崇礼莜面",
    20
  ]
];
export const guestAssets = {
  "visit/img/huwa-chongli-share.jpg": "b658da958c4b20b97b3a85a634621aec83c079c1fac4f2f81ce3b434c7e4ee72",
  "visit/app.js": "01212ddb0ef413f939313bb3a35cd3e7724278afac6eee2447a0c0d27f692ab6",
  "visit/img/dish-01.jpg": "d42d785ae6ab7dda05e4891e3114ae00a5858986f33b96ea734c85d1c5f16589",
  "visit/img/dish-02.jpg": "b99b75862699d20eab726ba6650e1235dd7039650246bbb3e3ed0bf77186e3fb",
  "visit/img/dish-03.jpg": "c464cf3721e73d9e20ea6181d438b9f56c66a4bd45f8e0c389b57f355c3b71d6",
  "visit/img/dish-04.jpg": "b8d9daa3e91ad331d697974f487306a7326f107ef509c341d57608f055e02160",
  "visit/img/dish-05.jpg": "2faaed6a8bfcaca6d46eb30a42191883f47418263d705add327568fa3cd3d347",
  "visit/img/dish-06.jpg": "3ae7000e2bb3960e1d728614c9b5abbe0c66d38ff299c524f8c7e36fe0655130",
  "visit/img/dish-07.jpg": "d11e89a7a50daebe81044c191f47851d390b3c8481ef007c1edc7d4e477d0c87",
  "visit/img/dish-08.jpg": "7b81338ace2c456ba339db6dd9cfd631bc4833b9d9bbccd8b89f3828559c09e2",
  "visit/img/dish-09.jpg": "98b650b46ffb82f22c4e645f04b2e28a07aa8f685bf33332c58b8862c3d72db0",
  "visit/img/dish-10.jpg": "20209adad527123fb81214025b36be4fece6d0c1dc11f5bbb3335c0951517658",
  "visit/img/dish-11.jpg": "7e22798c2cce1548687454f01df9bcb4cceca7afa72a16e5459aff935b1f4cc1",
  "visit/img/dish-12.jpg": "392c2914a54d2f265f1114d19813a3c46cfe3fd49100906384ed5a7917be77ff",
  "visit/img/dish-13.jpg": "f09eb9e1d434eb63395f392cdf862310b48f64699b1a6365ad728b8c2de1a85c",
  "visit/img/dish-14.jpg": "3c9c2382e8dace5849c8f1fb7065561e1d314602889f1a39e55e0e55f908e6c7",
  "visit/img/dish-15.jpg": "c328f035ba08a6970500455d488bbaa47784ead49fc84dc95692585f8f21db22",
  "visit/img/full/dish-01.jpg": "fccb5c8d7a8795d2e0f7974cc8a186fdb37a55e1a28eb8e7c93784e1e89e44dd",
  "visit/img/full/dish-02.jpg": "09a1cf15a5069f190821abcd6c5bf8f17707f156ee3e2760e9b7b95920824457",
  "visit/img/full/dish-03.jpg": "eb42ed16df6fa802bc2778c109ee9c4c49f835ec8a111c73c921a423991ebcf2",
  "visit/img/full/dish-04.jpg": "8891690f4110f2e932fe4e5c24c158ccfb5bc4b902319b900a2ec363a6097fd4",
  "visit/img/full/dish-05.jpg": "de8296ad239128b3e326546a9f05898aad9e30ad11050d6cd2910bace5e02dab",
  "visit/img/full/dish-06.jpg": "47c966b55be04777a8a90dc140e6bc5128cab4bd62f0232d9d7c999572d8309c",
  "visit/img/full/dish-07.jpg": "ad3ac4e710e7fe7c6ed908d9bf6ec8de1a3bec2c2d3d08a4e448a4f0de9d1de5",
  "visit/img/full/dish-08.jpg": "92d6c3aa74804cd5f3a89a5adc15a9578cd5f0b34ff565d147eacc156675e033",
  "visit/img/full/dish-09.jpg": "8868d9a98d06bb0402738865a6fe4186662c6d9d138081f4d664d6e34ebac321",
  "visit/img/full/dish-10.jpg": "ee6c24035c5647104fa8a479d06e4da58d090990ae789a07218d89b24b9b00c0",
  "visit/img/full/dish-11.jpg": "126312b1dbc1d0f6c551cac6eac679615f3bad968b0548bda16642c7d627f84e",
  "visit/img/full/dish-12.jpg": "332c1edb8c9b2e87db2ab405c53d7da5c01c51ea1b4dca5b553939b8eaed1ea6",
  "visit/img/full/dish-13.jpg": "2309f4f13d37aa067a8a34af5127546b302bbb7090d701a250e81d05dd083622",
  "visit/img/full/dish-14.jpg": "dd7c593d47c12779d89c1ee1fdbf069eb178f245e0848eecc373edc8d8b585dc",
  "visit/img/full/dish-15.jpg": "5759a684b80708978505dc87725070d3c9db817a5afada20104e6166ee5ab898",
  "visit/img/full/step-01.jpg": "796df73c7c05ad0fe69f33b0c52228507fb1e9c8fa358030837e408005a8b10c",
  "visit/img/full/step-02.jpg": "17b56c875758d8d9a47dd066b3f879e2a00d6ef9742e703616ec09a10d14c808",
  "visit/img/full/step-03.jpg": "8fdf9e7008d3a687db4ab3a03548dcc88c016ca160f2b4ad9ce44c7b9b803843",
  "visit/img/step-01.jpg": "16bdb30e2494a253cd8aca1837f0079af9b7eea9554669162bba4714ade0345c",
  "visit/img/step-02.jpg": "803872c40ad7374dd8484920ebae5c53d2598540b8402e9ea08f08096a59da9c",
  "visit/img/step-03.jpg": "fd67afd391762006baf6f7696798acc0fc2a59520eceaaa44b9ed3120760cec1",
  "visit/routes/01_虎娃找店_英语.jpg": "ceac2b842215d39faf4f055a9608dde36ff49c4904d503ca1fb210bdcea91e7f",
  "visit/routes/02_虎娃找店_香港繁中.jpg": "7055b4a18e58296eec10bd3030282a7ad5b84793f473f7f0d7ec44498e319b8a",
  "visit/routes/03_虎娃找店_马来语.jpg": "6faef3d9300ec3bcf93200f435657f3fb078508152777f70f7d52304c721568f",
  "visit/routes/04_虎娃找店_日语.jpg": "34baa2a05ce1f5b3ed22d2535565f16ca96e919d59670ebdfcbc0330176931ad",
  "visit/routes/05_虎娃找店_韩语.jpg": "19311c0b820c8fcbb3ad0ea44f799c6f7c26627598f5daab8be682af844ae377",
  "visit/routes/06_虎娃找店_简中.jpg": "d0ef642594d4896412371092cc64ce046da4a1a4160d92362975578cd21ce369",
  "visit/routes/Huwa-Chongli-Garage-en.jpg": "162f9a9748cf04da2de89a34f1c36443a584312b34822f104cab4cbc5598fe93",
  "visit/routes/Huwa-Chongli-Garage-zh-HK.jpg": "53ec0c16cb2738401dce0f5f5ff8e26f5676ff60e803646ea728c1052e6b4c4e",
  "visit/routes/Huwa-Chongli-Garage-ms.jpg": "3b4ecc23402208be88b118bd03579d2a7339473e828fc7238179b4ef586781c8",
  "visit/routes/Huwa-Chongli-Garage-ja.jpg": "4777b2ee2ad3b71a132cd9606d332693016503359f47e3af792cd842408346f5",
  "visit/routes/Huwa-Chongli-Garage-ko.jpg": "571b81200148f009bcc7c873874e6a6d2e680fc76d31f9a0a19975c623b5438a",
  "visit/routes/Huwa-Chongli-Garage-zh-Hans.jpg": "693d3d032d7c3de165d23379726580cf272a52e7accb74a43e03eed108754a81",
  "visit/styles.css": "e6759c64f850b4626323f786775ce89b7ae2f7512d8138466426474d706d6fb5"
};
