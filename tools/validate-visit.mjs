// Checks only the six winter guest pages against the menu and photos reviewed for this release.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { guestPages, guestDishes, guestAssets, tripLinks, visitReview } from "./visit-data.mjs";

function digest(data) {
  return createHash("sha256").update(data).digest("hex");
}

export function reviewedVisitDish(file, root, html, name) {
  if (name !== visitReview.confirmedMenuLabel || name !== guestDishes[14][0]) return false;
  const entry = guestPages.find(([path]) => join(root, path, "index.html") === file);
  if (!entry) return false;
  // A previous label is allowed only inside the reviewed dish card on its six exact URLs.
  const cards = [...html.matchAll(/<figure class="dish-item">[\s\S]*?<\/figure>/g)];
  if (cards.length !== 15 || digest(cards[14][0]) !== entry[3]) return false;
  return !html.replace(cards[14][0], "").includes(name);
}

export function checkVisit(root, url, errors) {
  const home = readFileSync(join(root, "index.html"), "utf8");
  const expected = new Map(guestPages.map(([path, lang]) => [lang, url + path]));
  expected.set("x-default", url + "visit/");
  if (expected.size !== 7 || guestPages.length !== 6 || guestDishes.length !== 15) {
    errors.push("Guest page or menu count changed");
  }
  for (const [asset, hash] of Object.entries(guestAssets)) {
    const file = join(root, asset);
    if (!existsSync(file) || digest(readFileSync(file)) !== hash) errors.push("Guest asset differs: " + asset);
  }
  for (const [path, lang, unit] of guestPages) {
    const file = join(root, path, "index.html");
    if (!existsSync(file)) {
      errors.push("Missing guest page: " + path);
      continue;
    }
    const html = readFileSync(file, "utf8");
    const test = (pass, msg) => { if (!pass) errors.push(path + ": " + msg); };
    test(home.includes('<a href="/' + path + '" lang="' + lang + '" hreflang="' + lang + '">'), "missing home link");
    test(html.includes('<html lang="' + lang + '"'), "wrong document language");
    test(html.includes('<link rel="canonical" href="' + url + path + '">'), "wrong canonical URL");
    const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
    test(alternates.length === expected.size && [...expected].every(([l,u]) =>
      alternates.some(m => m[1] === l && m[2] === u)), "wrong language map");
    const trip = [...html.matchAll(/href="(https:\/\/[a-z]{2}\.trip\.com\/[^"]+)"/g)].map(m => m[1]);
    test(trip.length === (tripLinks[lang] ? 1 : 0) && trip[0] === tripLinks[lang],
      "Trip.com restaurant or currency differs");
    const numbers = [...html.matchAll(/href="tel:([^"]+)"/g)].map(m => m[1]);
    test(numbers.length === 1 && numbers[0] === visitReview.phone, "wrong call link");
    const times = [...html.matchAll(/<em>(11:00[^<]+)<\/em>/g)].map(m => m[1]);
    test(times.join("|") === "11:00 - 22:00|11:00 - 24:00", "winter hours differ");
    const cards = [...html.matchAll(/<figure class="dish-item">[\s\S]*?<\/figure>/g)].map(m => m[0]);
    test(cards.length === guestDishes.length, "missing menu row");
    const prefix = path === "visit/" ? "" : "../";
    guestDishes.forEach(([name, price], i) => {
      const card = cards[i] || "";
      const number = String(i+1).padStart(2, "0");
      const amount = lang === "ja" ? price + "元" : "¥" + price;
      const text = amount + (i === 6 ? " <small>" + unit + "</small>" : "");
      test(card.includes('<strong class="dish-cn" lang="zh-Hans">' + name + "</strong>"), "dish name " + number);
      test(card.includes('<span class="dish-price">' + text + "</span>"), "dish price or unit " + number);
      test(card.includes('src="' + prefix + "img/dish-" + number + '.jpg"') &&
        card.includes('data-full="' + prefix + "img/full/dish-" + number + '.jpg"'), "wrong photo " + number);
      const cap = card.match(/data-caption="([^"]+)"/)?.[1] || "";
      const hasPrice = lang === "ja"
        ? cap.endsWith(" (" + (i === 6 ? "1本 " : "") + amount + "・人民元)")
        : cap.match(/¥([0-9]+)/)?.[1] === String(price);
      test(cap.includes(name) && hasPrice, "enlarged view " + number);
    });
    test(reviewedVisitDish(file, root, html, guestDishes[14][0]), "unverified dish label");
  }
}
