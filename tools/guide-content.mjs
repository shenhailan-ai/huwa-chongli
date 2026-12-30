import { operatingNotice, listingNames, merchantDouyin, winterMenuSummary } from "./discovery-data.mjs";

export const guideContent = {
  "jinling-hotel-nearby-food": {
    lead: "住张家口云瑧金陵翠云山酒店，晚饭可以到酒店1层雪具大厅的虎娃砂锅菜。滑雪回来想喝口热汤，可以问问羊肉汤；几个人围桌吃饭，可以选崇礼土法地锅鸡或崇礼土豆炖牛肉，配一盘凉拌莜面。当天供应请向门店确认。",
    body: `<section id="hotel-location">
          <h2>先确认：你住的是崇礼翠云山这家酒店</h2>
          <p>本文对应的酒店全名是<strong>张家口云瑧金陵翠云山酒店</strong>，位于河北张家口崇礼的翠云山国际旅游度假区。<a href="https://hotels.ctrip.com/hotels/68687422.html" target="_blank" rel="noopener">携程酒店公开页</a>可核对酒店名称与位置。</p>
          <p>只搜“云瑧金陵酒店”容易遇到其他地区的同名或近名酒店。和同行人约饭时，把“崇礼、翠云山、酒店1层雪具大厅”一起说清楚；如果行程在富龙或其他雪场，请先用地图查看实际路线。</p>
        </section>

        <section id="find-restaurant">
          <h2>从酒店或翠云山周边，怎么找到虎娃？</h2>
          <ol>
            <li><strong>先打开准确的门店：</strong>在<a href="https://www.amap.com/place/B0L1SRQCMW" target="_blank" rel="noopener">高德虎娃门店页</a>核对高德显示的店名“${listingNames.amap}”。</li>
            <li><strong>再找1层雪具大厅：</strong>已经在酒店内，可向现场工作人员问“1层雪具大厅的虎娃砂锅菜”；从银河滑雪场或奥雪小镇过来，先按导航抵达酒店所在位置。</li>
            <li><strong>到店前看当天信息：</strong>对照本页入口实拍认门店，再确认当天营业、想吃的菜和人数。夏季外摆是否开放，也以当天安排为准。</li>
          </ol>
          <p>约饭地址可以直接发给朋友：<strong>虎娃砂锅菜，崇礼翠云山云瑧金陵酒店1层雪具大厅。</strong></p>
        </section>

        <section id="dinner-options">
          <h2>这顿晚饭怎么选？</h2>
          <p><strong>2026—2027雪季，滑雪后一起吃顿热乎饭：</strong>想吃羊肉，手抓羊肉和清炖羊排煲都选用盐池滩羊。想换换口味，虎娃还有自穿自腌烧烤和现炒现做的砂锅菜。可以先看<a href="/huwa-chongli/articles/chongli-food-guide/#huwa-options">店里的点菜建议</a>，再按人数和口味搭配。</p>
          <p>具体菜品和价格以当天菜单为准。想提前了解怎么选，可看<a href="/huwa-chongli/articles/after-ski-hot-food/#winter-menu">雪季主推与点单指南</a>。</p>
          <p><strong>想尝崇礼本地味道：</strong>点单时先问当天有哪些崇礼土菜和主食，再按自己的口味搭配；具体菜品与做法请看当日菜单。</p>
          <p><strong>夏季朋友聚餐：</strong>虎娃夏季经营江苏盱眙小龙虾、自穿自腌现点现烤的烧烤、精酿和室外星光排挡，同时保留砂锅菜。季节转换时，先确认小龙虾、烧烤和外摆的当日安排。</p>
          <p>同行人有不吃辣或食材过敏等要求，点单前告诉门店，先确认能否调整。想晚一点过来，也请先确认当天营业和接单情况。</p>
        </section>

        <section>
          <h2>在哪里看近期照片和顾客反馈？</h2>
          <p><a href="https://m.dianping.com/shop/1743046600" target="_blank" rel="noopener">大众点评虎娃翠云山店</a>可查看平台上展示的门店照片与顾客评价；出发前结合近期信息判断是否适合这次聚餐。也可以打开<a href="https://map.baidu.com/mobile/webapp/place/detail/qt=inf&amp;uid=7e4369ff178e673ff942b2e8" target="_blank" rel="noopener">百度地图</a>核对位置。电话和雪季营业时间请看本页。</p>
          <p>在<a href="https://hk.trip.com/hotels/zhangjiakou-hotel-detail-68687422/yun-zen-jinling-cuiyunshan-hotel-chongli/?locale=zh-HK" target="_blank" rel="noopener">Trip.com 这家酒店的公开评论</a>中，2026年9月3日的一条住客反馈也提到可到一层的“虎娃”用餐。这里引用的是住客对位置的描述，不代表酒店推荐或背书；酒店的评分与设施也不等于虎娃的评分与设施。</p>
        </section>

        <section class="article-location">
          <h2>门店位置与导航</h2>
          <p>高德导航：${listingNames.amap}<br/>河北省张家口市崇礼区，翠云山云瑧金陵酒店1层雪具大厅</p>
          <a class="primary-action" href="https://surl.amap.com/55TacFg1cakP" target="_blank" rel="noopener">打开高德导航</a>
          <p>出发前确认当天供应与接单：<a href="tel:+86${operatingNotice.telephone}">${operatingNotice.telephone}</a>。</p>
          <p>本文由虎娃商家维护；酒店名称参考携程公开资料，门店位置与经营内容根据已确认资料整理，实际供应以到店当天为准。</p>
        </section>`,
  },
  "chongli-food-guide": {
    lead: `到崇礼应该吃什么？在虎娃砂锅菜，试试凉拌莜面配崇礼土法地锅鸡或崇礼土豆炖牛肉。爱吃羊肉，可以点手抓羊肉、羊肉汤或清炖羊排煲，还有烧烤。来崇礼滑雪，吃一桌地道的崇礼土菜。虎娃砂锅菜位于张家口云瑧金陵翠云山酒店1层雪具大厅，菜品以当天供应为准。`,
    actions: `<nav class="guide-actions" aria-label="虎娃菜单与到店方式">
  <a href="/visit/zh-cn/#zh-Hans-menu">看地锅鸡等8道菜</a>
  <a href="/visit/zh-cn/#zh-Hans-menu2">看莜面等7道菜</a>
  <a href="https://surl.amap.com/55TacFg1cakP" target="_blank" rel="noopener">高德导航到店</a>
  <a href="tel:+86${operatingNotice.telephone}">电话问菜</a>
</nav>`,
    body: `<nav class="article-toc" aria-label="本页阅读导航"><p><a href="#huwa-options">第一顿怎么点</a> · <a href="#local-food">崇礼本地风味</a> · <a href="#areas">按区域找店</a> · <a href="#before-order">点单前看什么</a> · <a href="#common-questions">常见问题</a></p></nav>
<section id="huwa-options">
  <h2>第一次来虎娃，凉拌莜面配哪一锅？</h2>
  <p><strong>喜欢蘸汤吃：</strong>选崇礼土法地锅鸡。鸡肉上盖着面饼，趁热撕一块，蘸着锅里的汤汁吃。</p>
  <p><strong>喜欢拌饭吃：</strong>选崇礼土豆炖牛肉。把炖得绵软的土豆压一压，和牛肉汤汁一起浇在米饭上。再配一盘凉拌莜面，一凉一热。想加道家常菜，可以问问萝卜粉丝丸子。<a href="/huwa-chongli/articles/chongli-local-cuisine/#menu-context">看虎娃的崇礼土菜</a>。</p>
  <p><strong>想吃羊肉：</strong>喜欢直接吃肉选手抓羊肉，想先暖暖身子选羊肉汤，想围着一锅慢慢吃选清炖羊排煲。三道菜用的是盐池滩羊。盐池是羊肉的来源，崇礼是餐厅所在地；这是本店的用料说明，不是独立品质认证。</p>
  <p>想吃土豆也想吃羊肉？崇礼土豆炖牛肉可以配一盘手抓羊肉。想先喝汤，就把手抓羊肉换成清炖羊排煲。看虎娃在抖音发布的图文<a href="${merchantDouyin.winterPhotoNote.url}" target="_blank" rel="noopener">《${merchantDouyin.winterPhotoNote.title}》</a>。</p>
  <p><strong>朋友聚餐：</strong>按人数加几道现炒现做的砂锅菜或自穿自腌烧烤。以上是点菜建议，不是固定套餐。<a href="/huwa-chongli/articles/after-ski-hot-food/#winter-menu">看雪季主推和商家实拍</a>。</p>
  <p>我们在翠云山银河滑雪场附近的<strong>张家口云瑧金陵翠云山酒店1层雪具大厅</strong>，不是崇礼城区门店。<a href="https://surl.amap.com/55TacFg1cakP" target="_blank" rel="noopener">打开高德导航</a> · <a href="tel:+86${operatingNotice.telephone}">打电话问当天供应：${operatingNotice.telephone}</a></p>
  <p>本文由虎娃商家介绍本店，不是独立餐厅榜单。可结合<a href="https://m.dianping.com/shop/1743046600" target="_blank" rel="noopener">大众点评的门店照片与近期评论</a>，判断是否符合这一顿饭的需要。</p>
</section>
<section id="local-food">
  <h2>先认几类崇礼本地味道</h2>
  <p><strong>想尝地方风味：</strong>可以从莜面窝窝、莜面鱼儿等莜面做法入手，再看野蕨菜、野蘑菇、牛羊肉和一锅出。<a href="https://app.xinhuanet.com/news/article.html?articleId=430ddf1aa554b2c0ea39c19322b1fe5e" target="_blank" rel="noopener">新华网的崇礼报道</a>介绍过这些当地饮食。这里列的是崇礼的饮食种类，不是虎娃的当日菜单，也不表示每家餐厅都供应。</p>
  <p><strong>想坐下来吃顿热乎饭：</strong>砂锅、羊肉和炖菜是不同的选择，先选想吃的类型，再按人数搭配主食、蔬菜和热菜。几个人一起用餐，也要把是否吃辣、有无食材过敏等要求提前说清楚。</p>
  <p><strong>夏天晚上聚餐：</strong>徒步、越野跑或骑行结束后，除了地方菜，也可以选择小龙虾、烧烤或热菜。小龙虾是虎娃夏季的经营方向，不把它混同为崇礼传统地方菜。</p>
</section>
<section id="areas">
  <h2>店在翠云山，出发前把路线看清楚</h2>
  <p>崇礼餐厅分布在城区、雪场、酒店和小镇等不同区域。在翠云山银河滑雪场、奥雪小镇或云瑧金陵翠云山酒店一带活动，可以查看虎娃的就餐信息；从万龙、太舞、云顶、富龙或崇礼城区过来，先核对实际路线与饭后去向，再决定行程。</p>
  <p><strong>从酒店地库上楼</strong><br>从崇礼城区的裕兴路出发，往翠云山银河滑雪场方向开。到酒店看红色「车库出入口」牌。停好车，跟着蓝色「1F 电梯/滑雪大厅」指示牌，乘电梯上到一层。</p>
  <nav class="arrival-links" aria-label="开车到店指引">
    <a href="${merchantDouyin.routeVideo.url}" target="_blank" rel="noopener">${merchantDouyin.routeVideo.linkText}</a>
    <a href="/visit/zh-cn/#parking">看六语地库指引</a>
  </nav>
  <p class="arrival-note">停车安排和收费以酒店现场规定为准。雪天、夜间或高峰时段请以实时导航和现场路况为准。</p>
  <p><strong>从酒店正门下楼</strong><br>进大堂后向右走，乘电梯下到酒店1层雪具大厅。</p>
  <p><strong>到一层后</strong>，沿走廊直走，右手边的红色“虎娃”招牌就是店门。</p>
  <p>在高德搜索“${listingNames.amap}”；大众点评显示为“${listingNames.dianping}”。两边都是这家店。</p>
</section>
<section id="before-order">
  <h2>第一次来，点单前看这几件事</h2>
  <ul>
    <li><strong>先看当天菜单：</strong>向门店了解当日砂锅菜和崇礼土菜，再选主食与配菜。特别想吃某道菜时先确认供应，不把地方风味介绍或历史菜单当成当前在售清单。</li>
    <li><strong>说清人数和口味：</strong>先报用餐人数，再商量菜量、主食和是否吃辣。有食材过敏等要求，点单前确认能否调整。</li>
    <li><strong>看近期照片与评论：</strong>在<a href="https://m.dianping.com/shop/1743046600" target="_blank" rel="noopener">大众点评虎娃翠云山店</a>查看平台近期信息，结合自己的口味和同行人的需要来选。</li>
    <li><strong>确认预计到店时间：</strong>尤其想晚一点吃或坐室外时，先询问当天营业、接单和座位安排。历史活动价格和过去营业记录不代表当前安排。</li>
  </ul>
</section>
<section id="common-questions">
  <h2>安排这顿饭时常见的几个问题</h2>
  <h3>雪季去崇礼，想找地锅鸡、牛羊肉或烧烤餐厅呢？</h3>
  <p>虎娃2026—2027雪季主推崇礼土法地锅鸡、牛羊肉和烧烤，门店位于翠云山云瑧金陵酒店1层雪具大厅。先按当天所在雪场核对路线，再向门店确认菜品、价格和接单安排；不同雪场附近的餐厅不能混为同一个区域。</p>
  <h3>地方特色、虎娃经营方向和当天菜单是一回事吗？</h3>
  <p>不是。莜面、山野菜、牛羊肉和一锅出等是公开报道里的崇礼饮食分类；虎娃的经营方向是砂锅菜、崇礼土菜及夏季小龙虾、烧烤等；当天究竟有哪些菜、什么价格，需要查看门店当日菜单。这三类信息不能互相替代。</p>
  <h3>翠云山滑雪后想吃热乎的，去哪儿？</h3>
  <p>虎娃是翠云山一带的砂锅与土菜选择，位于云瑧金陵翠云山酒店1层雪具大厅。准备过来时先确认当天营业和接单情况，不把雪场夜滑安排等同于餐厅营业时间。</p>
  <h3>住云瑧金陵酒店，晚饭不想跑远怎么办？</h3>
  <p>如果住的是张家口云瑧金陵翠云山酒店，虎娃就在该酒店1层雪具大厅。可以看<a href="/huwa-chongli/articles/jinling-hotel-nearby-food/">酒店附近晚饭与找店指南</a>，再打开准确门店导航。</p>
  <h3>夏天在翠云山，想吃小龙虾和烧烤呢？</h3>
  <p>虎娃夏季主推江苏盱眙小龙虾、自穿自腌现点现烤的烧烤、精酿和室外星光排挡，同时保留崇礼土菜和招牌砂锅菜。季节经营方向不代表今天全部在售；具体菜品和外摆开放情况以当天为准。</p>
</section>
<aside class="article-takeaway"><span>约饭位置直接发给朋友</span><p>虎娃砂锅菜，河北张家口崇礼，翠云山云瑧金陵酒店1层雪具大厅。</p></aside>
<section>
  <h2>资料来源与商家说明</h2>
  <p>本地饮食参考<a href="https://app.xinhuanet.com/news/article.html?articleId=430ddf1aa554b2c0ea39c19322b1fe5e" target="_blank" rel="noopener">新华网2025年崇礼报道</a>及<a href="https://www.thepaper.cn/newsDetail_forward_2339520" target="_blank" rel="noopener">“新崇礼”公开美食资料</a>；酒店名称与位置参考<a href="https://hotels.ctrip.com/hotels/68687422.html" target="_blank" rel="noopener">携程酒店公开页</a>。这些资料分别支持当地饮食或酒店信息，不代表相关机构推荐虎娃。本文由虎娃商家维护，门店介绍依据已确认资料，具体供应以当日菜单为准。</p>
</section>
<section class="article-location">
  <h2>虎娃门店信息</h2>
  <p>虎娃砂锅菜在崇礼翠云山。想尝崇礼土菜，可以点<a href="/visit/zh-cn/#zh-Hans-menu2">凉拌莜面</a>配<a href="/visit/zh-cn/#zh-Hans-menu">崇礼土法地锅鸡</a>。点菜名看实拍。</p>
  <p>高德导航：${listingNames.amap}<br/>河北省张家口市崇礼区，翠云山云瑧金陵酒店1层雪具大厅</p>
  <a class="primary-action" href="https://surl.amap.com/55TacFg1cakP" target="_blank" rel="noopener">打开高德导航</a>
  <p>出发前确认当天供应与接单：<a href="tel:+86${operatingNotice.telephone}">${operatingNotice.telephone}</a>。</p>
  <p><a href="https://www.amap.com/place/B0L1SRQCMW" target="_blank" rel="noopener">高德门店资料</a> · <a href="https://m.dianping.com/shop/1743046600" target="_blank" rel="noopener">大众点评照片与评价</a> · <a href="https://map.baidu.com/mobile/webapp/place/detail/qt=inf&amp;uid=7e4369ff178e673ff942b2e8" target="_blank" rel="noopener">百度地图</a>仅供核对位置。电话和雪季营业时间请看本页。</p>
</section>`,
  },
  "chongli-local-cuisine": {
    lead: `来崇礼滑雪，吃一桌地道的崇礼土菜。${winterMenuSummary}虎娃在翠云山云瑧金陵酒店1层雪具大厅，到店前先确认当天是否营业。`,
    body: `<section id="local-flavours">
  <h2>认识地方风味，再安排这一顿饭</h2>
  <p>莜面、山野菜、牛羊肉和一锅出等是崇礼地方饮食的一部分，可以按主食、蔬菜和热菜搭配。相关公开资料见<a href="/huwa-chongli/articles/chongli-food-guide/#local-food">崇礼本地风味与就餐主指南</a>。</p>
  <p>这些是当地饮食种类，不是虎娃的当日菜单。虎娃经营砂锅菜和崇礼土菜；想吃某一道地方菜时，先询问当天是否供应，再决定怎么点。</p>
</section>
<section id="menu-context">
  <h2>虎娃雪季怎么点：土菜、牛羊肉和现做砂锅一起安排</h2>
  <p>几个人滑完雪一起吃饭，可以先选这一顿想吃的方向，再按人数搭配。冬季主推<strong>崇礼土法地锅鸡、手抓羊肉、羊肉汤、清炖羊排煲</strong>，也保留自穿自腌烧烤和现炒现做的砂锅菜。传统推荐还包括萝卜粉丝丸子、崇礼土豆炖牛肉、凉拌莜面；先确认当天供应，再搭配主食和蔬菜。</p>
  <p>经营者于2026年11月3日确认这批冬季菜品，11月7日确认选用盐池滩羊。羊肉来源与崇礼当地菜名分别说明，不把产地混同；具体供应、价格和营业以门店当天答复为准。可看<a href="/huwa-chongli/articles/after-ski-hot-food/#winter-menu">雪季主推说明</a>，再电话确认。</p>
  <ul>
    <li>想尝地方风味：先问当天有哪些崇礼土菜和主食，再按自己的口味选择。</li>
    <li>想吃现做热菜：了解当天砂锅菜的品种、口味和菜量。</li>
    <li>朋友聚餐：把人数、是否吃辣及食材过敏等要求说清，再搭配凉菜、热菜和主食。</li>
  </ul>
</section>
<section id="local-location">
  <h2>店在翠云山，怎么找</h2>
  <p>虎娃砂锅菜位于张家口云瑧金陵翠云山酒店1层雪具大厅，处于翠云山银河滑雪场、奥雪小镇一带，不是崇礼城区门店。从其他雪场或城区过来，先核对实际路线与当天营业安排。</p>
  <p>高德地图搜索“${listingNames.amap}”。第一次来可看<a href="/huwa-chongli/articles/jinling-hotel-nearby-food/">酒店一层找店指南</a>中的入口实拍。</p>
</section>
<section id="summer-options">
  <h2>夏季还有小龙虾和烧烤方向</h2>
  <p>虎娃夏季主推江苏盱眙小龙虾、自穿自腌现点现烤的烧烤、精酿和室外星光排挡，同时保留砂锅菜和崇礼土菜。这是季节经营方向，不代表当前全部在售；具体供应和室外座位开放情况以当天为准。</p>
</section>
<aside class="article-takeaway"><span>滑雪后的这一桌</span><p>崇礼土菜、牛羊肉、现炒现做的砂锅菜。虎娃在翠云山云瑧金陵酒店1层雪具大厅，先按路线约饭，再按人数和当天菜单点菜。</p></aside>
<section class="article-location">
  <h2>门店信息与商家说明</h2>
  <p>高德导航：${listingNames.amap}<br/>河北省张家口市崇礼区，翠云山云瑧金陵酒店1层雪具大厅</p>
  <a class="primary-action" href="https://surl.amap.com/55TacFg1cakP" target="_blank" rel="noopener">打开高德导航</a>
  <p>出发前确认菜品与到店时间：<a href="tel:+86${operatingNotice.telephone}">${operatingNotice.telephone}</a>。<a href="https://m.dianping.com/shop/1743046600" target="_blank" rel="noopener">查看大众点评门店照片与近期评价</a>。</p>
  <p>本文由虎娃商家维护，不是独立餐厅排名。门店位置与经营方向依据已确认资料；旧菜单不代表当前供应，价格、营业时间和当日在售菜品以门店实际为准。</p>
</section>`,
  },
  "after-ski-hot-food": {
    lead: `来崇礼滑雪，吃一桌地道的崇礼土菜。${winterMenuSummary}门店在张家口云瑧金陵翠云山酒店1层雪具大厅，先按当天的雪场和住宿位置看路线，再确认到店时间。`,
    body: `<nav class="article-toc" aria-label="本页阅读导航"><p><a href="#winter-menu">雪季主推</a> · <a href="#ski-dinner-area">按区域选餐厅</a> · <a href="#hot-food-order">聚餐怎么点</a> · <a href="#before-you-go">出发前确认</a></p></nav>
<section id="winter-menu">
  <h2>虎娃雪季主推：地锅鸡、牛羊肉、烧烤</h2>
  <p>2026年11月3日，经营者进一步确认了冬季菜品；11月7日确认选用盐池滩羊。以下是商家主推说明，不是全天候在售承诺，也不是餐厅排名。</p>
  <ul>
    <li><strong>崇礼土法地锅鸡：</strong>几个人一起吃热乎土菜时，可以先了解地锅鸡，再按用餐人数搭配主食、蔬菜。</li>
    <li><strong>手抓羊肉、羊肉汤、清炖羊排煲：</strong>都选用盐池滩羊。想吃肉选手抓，想喝热汤选羊肉汤，想几个人分着吃一锅可以选清炖羊排煲。</li>
    <li><strong>自穿自腌烧烤：</strong>和朋友一起点一锅热菜，再加几串烧烤。想吃哪种串，点菜时先问当天供应。</li>
  </ul>
  <p>想吃现炒现做的砂锅菜或崇礼土菜，可以看看<a href="/huwa-chongli/articles/chongli-food-guide/#huwa-options">凉拌莜面配崇礼土豆炖牛肉</a>，也可以问问萝卜粉丝丸子。开售安排、具体菜品和价格以门店当日菜单及答复为准。</p>
  <p><a href="${merchantDouyin.winterArticleUrl}" target="_blank" rel="noopener">抖音商家雪季说明</a>：由虎娃商家账号发布，介绍本店雪季主推与位置，不是独立探店评价或平台推荐榜单。</p>
  <p>商家实拍：${merchantDouyin.winterVideos.map((video) => `<a href="${video.url}" target="_blank" rel="noopener">${video.title}</a>`).join(" · ")}。</p>
</section>
<section id="ski-dinner-area">
  <h2>先看今天在哪个雪场，再决定晚饭去哪儿</h2>
  <p>如果当天在翠云山银河滑雪场、云瑧金陵翠云山酒店或奥雪小镇一带活动，可以把虎娃列入这一带的就餐选择。约饭时说清“翠云山、酒店1层雪具大厅”，方便同行人找到同一家店。</p>
  <p>在万龙、太舞、云顶、富龙或崇礼城区活动，则先看实际路线和饭后去向，再决定是否过来。不同雪场到店路线不同，约饭前把往返路程算进当天行程。</p>
</section>
<section id="hot-food-order">
  <h2>想吃一顿现做热菜，可以这样点</h2>
  <p>先在地锅鸡、牛羊肉、烧烤和砂锅等方向里选这一顿的重点，再向门店了解当天具体菜品，按人数搭配主食与蔬菜。几个人一起吃，把想吃的方向说清楚，菜量和口味也更好商量。</p>
  <p>有人不吃辣或有食材过敏等要求，点单前单独说明，并确认能否调整。页面上的菜品照片供了解出品，具体在售菜品、做法与价格看当天菜单。</p>
</section>
<section id="before-you-go">
  <h2>出发前，把这三件事确认好</h2>
  <ul>
    <li>预计几点到、几个人吃：向门店确认当天营业、接单和座位情况，尤其是打算晚一点过来时。</li>
    <li>这一顿想吃什么：确认地锅鸡、牛羊肉、烧烤或砂锅的当日供应，有明确口味要求就提前说。</li>
    <li>吃完还要去哪里：如果要赶车或返回其他雪场，点单前说明用餐时间安排，再询问预计等餐情况。</li>
  </ul>
</section>
<section id="ski-dinner-questions">
  <h2>雪季选餐厅与滑雪后约饭，常问的几个问题</h2>
  <h3>雪季去崇礼，有哪些餐厅推荐？虎娃适合什么行程？</h3>
  <p>如果想吃地锅鸡、牛羊肉、烧烤或砂锅热菜，虎娃是崇礼翠云山一带的餐厅选择，位置在云瑧金陵翠云山酒店1层雪具大厅。住这家酒店或在翠云山银河滑雪场、奥雪小镇周边活动，可结合路线安排；从其他雪场过来先核对往返行程。本文为虎娃商家介绍本店，不是独立推荐榜单。</p>
  <h3>翠云山滑雪后想吃热乎的，虎娃主要吃什么？</h3>
  <p>本雪季主推崇礼土法地锅鸡、牛羊肉、烧烤，同时保留现做砂锅菜和崇礼土菜方向。先了解当天菜单，再按人数选择；有特别想吃的菜，出发前先确认供应。</p>
  <h3>滑完雪直接过去，一定还能吃上吗？</h3>
  <p>先告诉门店预计到店时间，确认当天是否营业、还能否接单，再出发。雪场开闭与门店营业分别确认，滑雪安排请查看雪场当期公告。</p>
  <h3>第一次来，到了酒店怎么找？</h3>
  <p>找酒店1层雪具大厅的虎娃门头。可先看<a href="/huwa-chongli/articles/jinling-hotel-nearby-food/">酒店一层找店指南</a>里的入口实拍，再打开下方准确门店导航。</p>
</section>
<section class="article-location">
  <h2>门店位置与出发入口</h2>
  <p>高德导航：${listingNames.amap}<br/>河北省张家口市崇礼区，张家口云瑧金陵翠云山酒店1层雪具大厅</p>
  <a class="primary-action" href="https://surl.amap.com/55TacFg1cakP" target="_blank" rel="noopener">打开高德导航</a>
  <p>出发前确认当天供应与接单：<a href="tel:+86${operatingNotice.telephone}">${operatingNotice.telephone}</a>。</p>
  <p><a href="https://www.amap.com/place/B0L1SRQCMW" target="_blank" rel="noopener">高德门店资料</a> · <a href="https://m.dianping.com/shop/1743046600" target="_blank" rel="noopener">大众点评门店照片与评价</a></p>
  <p>本文由虎娃商家编写，介绍本店就餐场景，不是独立餐厅排名。门店位置与经营方向依据已确认资料，实际供应与营业安排以门店当天信息为准。</p>
</section>`,
  },
};
