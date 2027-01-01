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

// Check each native image link against the reviewed order, even when the script is unavailable.
export function checkGuestLinks(html, lang, url) {
  const errors = [];
  const prefix = lang === "en" ? "" : "../";
  const steps = ["step-01", "step-02", "step-03"];
  const dishes = guestDishes.map((_, i) => "dish-" + String(i + 1).padStart(2, "0"));
  const photos = [dishes[0], ...steps, ...dishes];
  const figures = [...html.matchAll(/<figure class="([^"]+)">([\s\S]*?)<\/figure>/g)];
  if (figures.length !== photos.length) errors.push("unexpected photo count");
  const attr = (tag, name, value) => {
    const entries = tag.match(new RegExp("\\s" + name + "\\s*=", "gi"));
    return entries?.length === 1 && tag.includes(" " + name + '="' + value + '"');
  };
  photos.forEach((photo, i) => {
    const [, role, card] = figures[i] ?? [];
    const frame = card?.match(/^<a class="photo-frame"( [^>]+)>(<img [^>]+>)<\/a><figcaption/);
    const full = prefix + "img/full/" + photo + ".jpg";
    const label = frame?.[1].match(/(?:^| )data-zoom-label="([^"]+)"/)?.[1];
    const kind = !i ? "hero-dish" : i <= steps.length ? "step-item" : "dish-item";
    if (role !== kind || !frame || !label || !attr(frame[1], "href", full) ||
        !attr(frame[1], "data-full", full) || !attr(frame[1], "aria-label", label) ||
        !attr(frame[2], "src", prefix + "img/" + photo + ".jpg") ||
        /\s(?:target|download)\b/i.test(frame[1]) || (card.match(/<(?:img|a)\s/g) ?? []).length !== 2) {
      errors.push("full photo or label " + photo);
    }
  });

  // The menu is one part of the page. Its links must lead to the two real, translated sections.
  const pages = [...html.matchAll(/<article id="([^"]+)" class="view"[^>]*>([\s\S]*?)<\/article>/g)];
  const title = pages[0]?.[2].match(/<a class="btn btn-dark" href="([^"]+)">([^<]+)<\/a>/);
  let page;
  try {
    const data = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    page = JSON.parse(data)["@graph"].find(entry => entry["@type"] === "WebPage");
  } catch {
    return [...errors, "invalid guest page data"];
  }
  const menu = page?.hasPart;
  const sections = menu?.hasMenuSection;
  if (pages.length !== 3 || pages[0]?.[1] !== lang || page?.url !== url ||
      !title || title[1] !== "#" + lang + "-menu" || menu?.["@type"] !== "Menu" ||
      menu.name !== title[2] || menu.inLanguage !== lang || menu.url !== url + title[1] ||
      menu.hasMenuItem || !Array.isArray(sections) || sections.length !== 2) {
    errors.push("menu and local entry differ");
  }
  for (const [i, n] of [8, 7].entries()) {
    const id = lang + (i === 0 ? "-menu" : "-menu2");
    const body = pages[i + 1]?.[2] ?? "";
    const h1 = body.match(/<h1 id="([^"]+)"[^>]*>([^<]+)<\/h1>/);
    const part = sections?.[i];
    if (pages[i + 1]?.[1] !== id || !h1 || h1[1] !== id + "-heading" ||
        (body.match(/<figure class="dish-item">/g) ?? []).length !== n ||
        part?.["@type"] !== "MenuSection" || part.name !== h1[2] || part.url !== url + "#" + id || part.hasMenuItem) {
      errors.push("menu section " + id);
    }
  }
  return errors;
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
    for (const message of checkGuestLinks(html, lang, url + path)) test(false, message);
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
