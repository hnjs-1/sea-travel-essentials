/* TripAllOne v8.1 — shared header currency (FX) + language switcher.
 *
 * - Currency: 63 currencies (16 popular pinned + A–Z), live mid-market rates
 *   from open.er-api.com (fallback: api.frankfurter.dev / jsDelivr currency-api
 *   / built-in offline table), cached in localStorage for 12 hours. Original
 *   USD values are kept in data-usd, so USD -> INR -> JPY -> USD never drifts.
 *   Each dropdown has an instant search box (code / symbol / name).
 * - Language: 43 languages (12 popular pinned + A–Z by English name), through
 *   the Google Translate Website Element, driven by the googtrans cookie and
 *   our own compact dropdown with an instant search filter. RTL languages
 *   (Arabic, Hebrew, Persian) flip the document direction and keep prices,
 *   codes and the header tools LTR-isolated.
 * - Amounts, brand names, IATA codes and data units are wrapped in
 *   notranslate spans so machine translation cannot break them.
 */
(function () {
  "use strict";

  var STORE_CUR = "tripfx_cur_v1";
  var STORE_RATES = "tripfx_rates_v2";
  var STORE_LANG = "tripfx_lang_v1";
  var CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

  // 16 popular currencies first (pinned at the top of the dropdown), then the
  // rest of the Agoda-level roster, alphabetical by ISO code.
  var CURRENCIES = [
    { code: "USD", sym: "$",   name: "US Dollar",           space: false },
    { code: "KRW", sym: "₩",   name: "South Korean Won",    space: false },
    { code: "INR", sym: "₹",   name: "Indian Rupee",        space: false },
    { code: "AUD", sym: "A$",  name: "Australian Dollar",   space: false },
    { code: "GBP", sym: "£",   name: "British Pound",       space: false },
    { code: "EUR", sym: "€",   name: "Euro",                space: false },
    { code: "JPY", sym: "¥",   name: "Japanese Yen",        space: false },
    { code: "SGD", sym: "S$",  name: "Singapore Dollar",    space: false },
    { code: "VND", sym: "₫",   name: "Vietnamese Dong",     space: false },
    { code: "THB", sym: "฿",   name: "Thai Baht",           space: false },
    { code: "TWD", sym: "NT$", name: "New Taiwan Dollar",   space: false },
    { code: "IDR", sym: "Rp",  name: "Indonesian Rupiah",   space: true },
    { code: "CAD", sym: "C$",  name: "Canadian Dollar",     space: false },
    { code: "MXN", sym: "MX$", name: "Mexican Peso",        space: false },
    { code: "CHF", sym: "CHF", name: "Swiss Franc",         space: true },
    { code: "KZT", sym: "₸",   name: "Kazakhstani Tenge",   space: false },

    { code: "AED", sym: "AED", name: "UAE Dirham",          space: true },
    { code: "ARS", sym: "AR$", name: "Argentine Peso",      space: false },
    { code: "BDT", sym: "৳",   name: "Bangladeshi Taka",    space: false },
    { code: "BGN", sym: "лв",  name: "Bulgarian Lev",       space: true },
    { code: "BHD", sym: "BD",  name: "Bahraini Dinar",      space: true },
    { code: "BRL", sym: "R$",  name: "Brazilian Real",      space: false },
    { code: "CLP", sym: "CL$", name: "Chilean Peso",        space: false },
    { code: "CNY", sym: "CN¥", name: "Chinese Yuan",        space: false },
    { code: "COP", sym: "CO$", name: "Colombian Peso",      space: false },
    { code: "CZK", sym: "Kč",  name: "Czech Koruna",        space: true },
    { code: "DKK", sym: "kr",  name: "Danish Krone",        space: true },
    { code: "EGP", sym: "E£",  name: "Egyptian Pound",      space: false },
    { code: "FJD", sym: "FJ$", name: "Fijian Dollar",       space: false },
    { code: "GEL", sym: "₾",   name: "Georgian Lari",       space: false },
    { code: "HKD", sym: "HK$", name: "Hong Kong Dollar",    space: false },
    { code: "HUF", sym: "Ft",  name: "Hungarian Forint",    space: true },
    { code: "ILS", sym: "₪",   name: "Israeli New Shekel",  space: false },
    { code: "ISK", sym: "kr",  name: "Icelandic Króna",     space: true },
    { code: "KES", sym: "KSh", name: "Kenyan Shilling",     space: true },
    { code: "KHR", sym: "៛",   name: "Cambodian Riel",      space: false },
    { code: "KWD", sym: "KD",  name: "Kuwaiti Dinar",       space: true },
    { code: "LAK", sym: "₭",   name: "Lao Kip",             space: false },
    { code: "LKR", sym: "Rs",  name: "Sri Lankan Rupee",    space: true },
    { code: "MAD", sym: "MAD", name: "Moroccan Dirham",     space: true },
    { code: "MMK", sym: "K",   name: "Myanmar Kyat",        space: true },
    { code: "MNT", sym: "₮",   name: "Mongolian Tögrög",    space: false },
    { code: "MOP", sym: "MOP$", name: "Macanese Pataca",    space: false },
    { code: "MYR", sym: "RM",  name: "Malaysian Ringgit",   space: false },
    { code: "NGN", sym: "₦",   name: "Nigerian Naira",      space: false },
    { code: "NOK", sym: "kr",  name: "Norwegian Krone",     space: true },
    { code: "NPR", sym: "रू",  name: "Nepalese Rupee",      space: true },
    { code: "NZD", sym: "NZ$", name: "New Zealand Dollar",  space: false },
    { code: "OMR", sym: "OMR", name: "Omani Rial",          space: true },
    { code: "PEN", sym: "S/",  name: "Peruvian Sol",        space: true },
    { code: "PHP", sym: "₱",   name: "Philippine Peso",     space: false },
    { code: "PKR", sym: "₨",   name: "Pakistani Rupee",     space: false },
    { code: "PLN", sym: "zł",  name: "Polish Złoty",        space: true },
    { code: "PYG", sym: "₲",   name: "Paraguayan Guaraní",  space: false },
    { code: "QAR", sym: "QAR", name: "Qatari Riyal",        space: true },
    { code: "RON", sym: "lei", name: "Romanian Leu",        space: true },
    { code: "RUB", sym: "₽",   name: "Russian Ruble",       space: false },
    { code: "SAR", sym: "SAR", name: "Saudi Riyal",         space: true },
    { code: "SEK", sym: "kr",  name: "Swedish Krona",       space: true },
    { code: "TRY", sym: "₺",   name: "Turkish Lira",        space: false },
    { code: "UAH", sym: "₴",   name: "Ukrainian Hryvnia",   space: false },
    { code: "UZS", sym: "so'm", name: "Uzbekistani Sum",    space: true },
    { code: "ZAR", sym: "R",   name: "South African Rand",  space: true }
  ];
  var POPULAR_CUR = ["USD", "KRW", "INR", "AUD", "GBP", "EUR", "JPY", "SGD", "VND", "THB", "TWD", "IDR", "CAD", "MXN", "CHF", "KZT"];
  var ZERO_DEC = { KRW: 1, JPY: 1, VND: 1, IDR: 1, CLP: 1, KZT: 1, UZS: 1, KHR: 1, LAK: 1, MMK: 1, ISK: 1, HUF: 1, PYG: 1 };
  var THREE_DEC = { KWD: 1, BHD: 1, OMR: 1 };

  // 12 popular languages pinned at the top; the rest sorted A–Z by English name.
  // `gt` = Google Translate code when it differs (Hebrew is "iw" there).
  var LANGS = [
    { code: "en",    short: "EN",    native: "English",        en: "English" },
    { code: "ko",    short: "KO",    native: "한국어",          en: "Korean" },
    { code: "hi",    short: "HI",    native: "हिन्दी",          en: "Hindi" },
    { code: "ja",    short: "JA",    native: "日本語",          en: "Japanese" },
    { code: "zh-CN", short: "ZH-CN", native: "简体中文",        en: "Chinese (Simplified)", alias: "mandarin" },
    { code: "zh-TW", short: "ZH-TW", native: "繁體中文",        en: "Chinese (Traditional)" },
    { code: "vi",    short: "VI",    native: "Tiếng Việt",     en: "Vietnamese" },
    { code: "th",    short: "TH",    native: "ไทย",            en: "Thai" },
    { code: "es",    short: "ES",    native: "Español",        en: "Spanish" },
    { code: "fr",    short: "FR",    native: "Français",       en: "French" },
    { code: "de",    short: "DE",    native: "Deutsch",        en: "German" },
    { code: "ru",    short: "RU",    native: "Русский",        en: "Russian" },

    { code: "ar",    short: "AR",    native: "العربية",        en: "Arabic", rtl: true },
    { code: "bn",    short: "BN",    native: "বাংলা",          en: "Bengali" },
    { code: "bg",    short: "BG",    native: "Български",      en: "Bulgarian" },
    { code: "ca",    short: "CA",    native: "Català",         en: "Catalan" },
    { code: "hr",    short: "HR",    native: "Hrvatski",       en: "Croatian" },
    { code: "cs",    short: "CS",    native: "Čeština",        en: "Czech" },
    { code: "da",    short: "DA",    native: "Dansk",          en: "Danish" },
    { code: "nl",    short: "NL",    native: "Nederlands",     en: "Dutch" },
    { code: "et",    short: "ET",    native: "Eesti",          en: "Estonian" },
    { code: "tl",    short: "TL",    native: "Filipino",       en: "Filipino", alias: "tagalog" },
    { code: "fi",    short: "FI",    native: "Suomi",          en: "Finnish" },
    { code: "el",    short: "EL",    native: "Ελληνικά",       en: "Greek" },
    { code: "he",    short: "HE",    native: "עברית",          en: "Hebrew", gt: "iw", rtl: true },
    { code: "hu",    short: "HU",    native: "Magyar",         en: "Hungarian" },
    { code: "id",    short: "ID",    native: "Bahasa Indonesia", en: "Indonesian" },
    { code: "it",    short: "IT",    native: "Italiano",       en: "Italian" },
    { code: "lv",    short: "LV",    native: "Latviešu",       en: "Latvian" },
    { code: "lt",    short: "LT",    native: "Lietuvių",       en: "Lithuanian" },
    { code: "ms",    short: "MS",    native: "Bahasa Melayu",  en: "Malay" },
    { code: "no",    short: "NO",    native: "Norsk",          en: "Norwegian" },
    { code: "fa",    short: "FA",    native: "فارسی",          en: "Persian", alias: "farsi", rtl: true },
    { code: "pl",    short: "PL",    native: "Polski",         en: "Polish" },
    { code: "pt",    short: "PT",    native: "Português",      en: "Portuguese" },
    { code: "ro",    short: "RO",    native: "Română",         en: "Romanian" },
    { code: "sr",    short: "SR",    native: "Српски",         en: "Serbian" },
    { code: "sk",    short: "SK",    native: "Slovenčina",     en: "Slovak" },
    { code: "sl",    short: "SL",    native: "Slovenščina",    en: "Slovenian" },
    { code: "sv",    short: "SV",    native: "Svenska",        en: "Swedish" },
    { code: "ta",    short: "TA",    native: "தமிழ்",          en: "Tamil" },
    { code: "tr",    short: "TR",    native: "Türkçe",         en: "Turkish" },
    { code: "uk",    short: "UK",    native: "Українська",     en: "Ukrainian" }
  ];
  var POPULAR_LANG = ["en", "ko", "hi", "ja", "zh-CN", "zh-TW", "vi", "th", "es", "fr", "de", "ru"];
  var GT_LANGS = LANGS.map(function (l) { return l.gt || l.code; }).join(",");

  // Built-in offline fallback (per 1 USD), snapshot 2026-12-29 00:02 UTC (open.er-api.com).
  var FALLBACK_RATES = {
    USD: 1, KRW: 1338.60, INR: 93.5254, AUD: 1.53696,
    GBP: 0.782833, EUR: 0.936437, JPY: 162.574, SGD: 1.30113,
    VND: 25973.52, THB: 34.0499, TWD: 33.1122, IDR: 18461.91,
    CAD: 1.43526, MXN: 19.9066, CHF: 0.864828, KZT: 455.244,
    HKD: 7.83833, MYR: 4.16761, PHP: 64.3532, NZD: 1.8597,
    CNY: 6.69161, MOP: 8.07347, AED: 3.6725, SAR: 3.75,
    QAR: 3.64, KWD: 0.312253, BHD: 0.376, OMR: 0.384497,
    ILS: 3.32081, TRY: 51.6562, PLN: 4.15502, CZK: 22.9622,
    HUF: 342.574, RON: 5.00878, BGN: 1.83154, DKK: 7.00124,
    NOK: 9.94713, SEK: 10.514, ISK: 127.062, UAH: 44.9688,
    RUB: 82.0811, BRL: 5.66683, ARS: 1630.00, CLP: 1015.04,
    COP: 3408.46, PEN: 3.49554, ZAR: 17.8425, EGP: 53.8818,
    MAD: 10.2638, NGN: 1396.69, KES: 130.136, PKR: 276.677,
    BDT: 125.409, LKR: 333.517, NPR: 149.654, MMK: 2100.55,
    KHR: 4080.00, LAK: 22497.15, UZS: 12045.51, GEL: 2.5882,
    MNT: 3615.82, FJD: 2.32117, PYG: 6197.66
  };
  var FALLBACK_STAMP = "2026-12-29T00:02:31Z";

  function byCode(list, code) {
    for (var i = 0; i < list.length; i++) if (list[i].code === code) return list[i];
    return null;
  }
  function currencyByCode(code) { return byCode(CURRENCIES, code); }
  function langByCode(code) { return byCode(LANGS, code); }

  function orderList(list, popular) {
    var pop = [], rest = [];
    for (var i = 0; i < list.length; i++) {
      if (popular.indexOf(list[i].code) !== -1) pop.push(list[i]);
      else rest.push(list[i]);
    }
    pop.sort(function (a, b) { return popular.indexOf(a.code) - popular.indexOf(b.code); });
    return { popular: pop, rest: rest };
  }
  var CUR_ORDER = orderList(CURRENCIES, POPULAR_CUR);
  CUR_ORDER.rest.sort(function (a, b) { return a.code < b.code ? -1 : (a.code > b.code ? 1 : 0); });
  var LANG_ORDER = orderList(LANGS, POPULAR_LANG);
  LANG_ORDER.rest.sort(function (a, b) { return a.en < b.en ? -1 : (a.en > b.en ? 1 : 0); });

  var state = {
    cur: "USD",
    lang: "en",
    rates: null,
    src: "builtin",      // live | cached | builtin
    srcName: "built-in fallback",
    updated: null        // epoch ms of the rate timestamp (null = built-in snapshot)
  };
  state.rates = copyRates(FALLBACK_RATES);

  function copyRates(r) {
    var o = {};
    for (var i = 0; i < CURRENCIES.length; i++) {
      var c = CURRENCIES[i].code;
      o[c] = r && typeof r[c] === "number" ? r[c] : FALLBACK_RATES[c];
    }
    o.USD = 1;
    return o;
  }
  function validRates(r) {
    if (!r) return false;
    for (var i = 0; i < CURRENCIES.length; i++) {
      var v = r[CURRENCIES[i].code];
      if (typeof v !== "number" || !isFinite(v) || v <= 0) return false;
    }
    return true;
  }
  function mergeRates(r) {
    var o = {};
    for (var i = 0; i < CURRENCIES.length; i++) {
      var c = CURRENCIES[i].code;
      var v = r ? r[c] : null;
      o[c] = (typeof v === "number" && isFinite(v) && v > 0) ? v : FALLBACK_RATES[c];
    }
    o.USD = 1;
    return o;
  }

  // ---------------------------------------------------------------- storage
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  // ------------------------------------------------------------ formatting
  function fmtUSD(usd, mode) {
    var n, frac;
    if (mode === "round") {
      n = Math.round(usd);
      try { return "$" + n.toLocaleString("en-US"); } catch (e) { return "$" + n; }
    }
    n = Math.round(usd * 100) / 100;
    frac = Math.abs(n) >= 100 ? 0 : 2;
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency", currency: "USD",
        maximumFractionDigits: frac, minimumFractionDigits: frac
      }).format(n);
    } catch (e) {
      return "$" + n.toFixed(frac);
    }
  }

  function fmt(usd, mode) {
    usd = Number(usd);
    if (!isFinite(usd)) return "";
    var code = state.cur;
    if (code === "USD") return fmtUSD(usd, mode);
    var rate = state.rates[code];
    if (!rate || !isFinite(rate)) rate = FALLBACK_RATES[code] || 1;
    var conv = usd * rate;
    var d;
    if (ZERO_DEC[code]) d = 0;
    else if (THREE_DEC[code]) d = Math.abs(conv) >= 100 ? 2 : 3;
    else d = Math.abs(conv) >= 100 ? 0 : 2;
    var num;
    try {
      num = new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }).format(conv);
    } catch (e) {
      num = conv.toFixed(d);
    }
    var c = currencyByCode(code) || { sym: code + " ", space: false };
    return c.sym + (c.space ? " " : "") + num;
  }

  // -------------------------------------------------------------- FX rates
  function readCache() {
    var raw = lsGet(STORE_RATES);
    if (!raw) return null;
    try {
      var o = JSON.parse(raw);
      if (!o || !o.rates || !validRates(o.rates) || !o.ts) return null;
      return o;
    } catch (e) { return null; }
  }

  function fetchJson(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      if (typeof window.fetch !== "function") { reject(new Error("fetch unavailable")); return; }
      var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
      var done = false;
      var timer = setTimeout(function () {
        if (done) return; done = true;
        if (ctrl) { try { ctrl.abort(); } catch (e) {} }
        reject(new Error("timeout"));
      }, timeoutMs || 9000);
      var opts = { mode: "cors", cache: "no-store" };
      if (ctrl) opts.signal = ctrl.signal;
      window.fetch(url, opts).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      }).then(function (j) {
        if (done) return; done = true; clearTimeout(timer); resolve(j);
      }, function (e) {
        if (done) return; done = true; clearTimeout(timer); reject(e);
      });
    });
  }

  function normalizeRates(raw) {
    var out = {}, got = 0;
    if (!raw) return null;
    for (var i = 0; i < CURRENCIES.length; i++) {
      var c = CURRENCIES[i].code;
      var v = raw[c];
      if (typeof v !== "number") v = raw[c.toLowerCase()];
      if (typeof v === "number" && isFinite(v) && v > 0) { out[c] = v; got++; }
    }
    if (got < 2) return null;
    out.USD = 1;
    return out;
  }

  function fxSources() {
    return [
      function () {
        return fetchJson("https://open.er-api.com/v6/latest/USD").then(function (d) {
          var r = d && normalizeRates(d.rates);
          if (!r) throw new Error("bad payload");
          return { name: "open.er-api.com", rates: r };
        });
      },
      function () {
        return fetchJson("https://api.frankfurter.dev/v1/latest?base=USD").then(function (d) {
          var r = d && normalizeRates(d.rates);
          if (!r) throw new Error("bad payload");
          return { name: "frankfurter.app (ECB reference)", rates: r };
        });
      },
      function () {
        return fetchJson("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json").then(function (d) {
          var r = d && normalizeRates(d.usd);
          if (!r) throw new Error("bad payload");
          return { name: "currency-api (jsDelivr)", rates: r };
        });
      }
    ];
  }

  function fetchFreshRates() {
    var chain = fxSources(), idx = 0;
    function next() {
      if (idx >= chain.length) return Promise.reject(new Error("all FX sources failed"));
      var fn = chain[idx++];
      return fn().then(function (res) {
        var missing = 0;
        for (var i = 0; i < CURRENCIES.length; i++) {
          var c = CURRENCIES[i].code;
          if (!(res.rates[c] > 0)) missing++;
        }
        return { name: res.name, rates: mergeRates(res.rates), gap: missing > 0 };
      }, function () { return next(); });
    }
    return next();
  }

  function initRates(emit) {
    var cache = readCache();
    var cacheFresh = false;
    if (cache) {
      state.rates = mergeRates(cache.rates);
      state.src = "cached";
      state.srcName = cache.src || "cached rate";
      state.updated = cache.ts;
      cacheFresh = (Date.now() - cache.ts) < CACHE_TTL_MS;
    }
    applyCurrency();
    updateNotes();
    emit();
    if (cacheFresh) return;

    fetchFreshRates().then(function (res) {
      state.rates = res.rates;
      state.src = "live";
      state.srcName = res.name + (res.gap ? " + built-in gap-fill" : "");
      state.updated = Date.now();
      lsSet(STORE_RATES, JSON.stringify({ ts: state.updated, src: state.srcName, rates: res.rates }));
      applyCurrency();
      updateNotes();
      emit();
    }, function () {
      if (!cache) {
        state.rates = copyRates(FALLBACK_RATES);
        state.src = "builtin";
        state.srcName = "built-in fallback";
        state.updated = null;
      }
      updateNotes();
    });
  }

  function stampText() {
    var d;
    if (state.updated) d = new Date(state.updated);
    else d = new Date(FALLBACK_STAMP);
    try {
      return d.toISOString().slice(0, 16).replace("T", " ") + " UTC";
    } catch (e) { return "2026-12-29"; }
  }

  function currencyNote() {
    var upd = stampText();
    if (state.src === "live") {
      return "Approx. mid-market FX · Live rate: " + state.srcName + " · Updated " + upd + " · Partner checkout sets final currency";
    }
    if (state.src === "cached") {
      return "Approx. mid-market FX · Cached rate (" + state.srcName + ", refreshed every 12 h) · Updated " + upd + " · Partner checkout sets final currency";
    }
    return "Estimated offline rate — built-in fallback (base " + upd.slice(0, 10) + ") · Partner checkout sets final currency";
  }

  // ---------------------------------------------------- translate protection
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, SVG: 1, CANVAS: 1, IFRAME: 1, SELECT: 1, CODE: 1, PRE: 1 };
  var SKIP_SEL = "script,style,noscript,textarea,svg,canvas,iframe,select,code,pre,[data-tfx-skip],.notranslate,[translate=\"no\"],#google_translate_element";

  function inSkip(node, sel) {
    var p = node.parentNode;
    if (!p || !p.closest) return true;
    return !!p.closest(sel);
  }

  var USD_RE = /\$(\d[\d,]*(?:\.\d+)?)/g;

  function makeAmtSpan(text, usd) {
    var s = document.createElement("span");
    s.className = "fx-amt notranslate";
    s.setAttribute("translate", "no");
    s.setAttribute("data-usd", String(usd));
    s.setAttribute("data-fx-orig", text);
    s.setAttribute("data-fx-mode", "exact");
    s.textContent = fmt(usd, "exact");
    return s;
  }

  function convertTextNode(node) {
    var text = node.nodeValue;
    if (!text || text.indexOf("$") === -1) return false;
    var work = text, unitTail = false;
    var unitMatch = /\s+USD(\s*)$/.exec(work);
    if (unitMatch && /\$\d/.test(work)) {
      work = work.slice(0, unitMatch.index) + unitMatch[1];
      unitTail = true;
    }
    USD_RE.lastIndex = 0;
    var m, last = 0, frag = document.createDocumentFragment(), changed = false;
    while ((m = USD_RE.exec(work))) {
      changed = true;
      if (m.index > last) frag.appendChild(document.createTextNode(work.slice(last, m.index)));
      var num = parseFloat(m[1].replace(/,/g, ""));
      if (!isFinite(num)) { frag.appendChild(document.createTextNode(m[0])); }
      else { frag.appendChild(makeAmtSpan(m[0], num)); }
      last = m.index + m[0].length;
    }
    if (!changed) return false;
    if (last < work.length) frag.appendChild(document.createTextNode(work.slice(last)));
    if (unitTail) {
      var u = document.createElement("span");
      u.className = "fx-unit notranslate";
      u.setAttribute("translate", "no");
      u.textContent = " USD";
      frag.appendChild(u);
    }
    if (node.parentNode) node.parentNode.replaceChild(frag, node);
    return true;
  }

  function wrapAmounts() {
    if (!document.body) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [], n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || n.nodeValue.indexOf("$") === -1) continue;
      if (inSkip(n, SKIP_SEL)) continue;
      nodes.push(n);
    }
    for (var i = 0; i < nodes.length; i++) convertTextNode(nodes[i]);
  }

  var PROTECT_RE = new RegExp(
    "(TripAllOne|Kiwi\\.com|Klook Hotels|Klook|Airalo|SafetyWing|Welcome Pickups|Go City|Tiqets|Travelpayouts|eSIM|UTC\\s?[+\\-−]\\s?\\d{1,2}(?::\\d{2})?|\\b\\d{1,4}\\s?(?:GB|MB)\\b|\\b[45]G\\b|\\bLTE\\b|\\b(?:" +
      CURRENCIES.map(function (c) { return c.code; }).join("|") +
      "|ICN|HAN|SGN|BKK|SIN|KUL|DEL|BOM|SYD|MEL|TYO|LON|PAR|NYC|LAX|CNX|DAD|DPS|ZRH|MLE|LIS|MEX|TPE|MDE)\\b)", "g");
  var PROTECT_SKIP_SEL = "script,style,noscript,textarea,svg,canvas,iframe,select,code,pre,.notranslate,[translate=\"no\"],#google_translate_element";

  function protectBrands() {
    var els = document.querySelectorAll(".brand, .foot-brand");
    for (var i = 0; i < els.length; i++) {
      els[i].classList.add("notranslate");
      els[i].setAttribute("translate", "no");
    }
  }

  function protectTextNode(node) {
    var text = node.nodeValue;
    if (!text || text.length < 2) return;
    PROTECT_RE.lastIndex = 0;
    var m, last = 0, frag = document.createDocumentFragment(), changed = false;
    while ((m = PROTECT_RE.exec(text))) {
      changed = true;
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      var s = document.createElement("span");
      s.className = "notranslate";
      s.setAttribute("translate", "no");
      s.textContent = m[0];
      frag.appendChild(s);
      last = m.index + m[0].length;
    }
    if (!changed) return;
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    if (node.parentNode) node.parentNode.replaceChild(frag, node);
  }

  function wrapProtected() {
    if (!document.body) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [], n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || n.nodeValue.length < 2) continue;
      if (inSkip(n, PROTECT_SKIP_SEL)) continue;
      nodes.push(n);
    }
    for (var i = 0; i < nodes.length; i++) protectTextNode(nodes[i]);
  }

  // -------------------------------------------------------- apply currency
  function updateLabels() {
    var c = currencyByCode(state.cur) || CURRENCIES[0];
    var l = langByCode(state.lang) || LANGS[0];
    var curLbl = document.querySelector("[data-tfx-cur-label]");
    if (curLbl) curLbl.textContent = c.sym + " " + c.code;
    var langLbl = document.querySelector("[data-tfx-lang-label]");
    if (langLbl) langLbl.textContent = l.short;
    var opts = document.querySelectorAll(".tfx-opt[data-tfx-kind]");
    for (var i = 0; i < opts.length; i++) {
      var kind = opts[i].getAttribute("data-tfx-kind");
      var val = opts[i].getAttribute("data-val");
      var on = kind === "cur" ? val === state.cur : val === state.lang;
      opts[i].setAttribute("aria-selected", on ? "true" : "false");
    }
  }

  function updateNotes() {
    var note = document.querySelector('[data-tfx-note="cur"]');
    if (note) note.textContent = currencyNote();
  }

  function applyCurrency() {
    var amts = document.querySelectorAll(".fx-amt");
    for (var i = 0; i < amts.length; i++) {
      var el = amts[i];
      var v = parseFloat(el.getAttribute("data-usd"));
      if (!isFinite(v)) continue;
      if (state.cur === "USD" && el.getAttribute("data-fx-orig")) {
        el.textContent = el.getAttribute("data-fx-orig");
      } else {
        el.textContent = fmt(v, el.getAttribute("data-fx-mode") || "exact");
      }
    }
    var units = document.querySelectorAll(".fx-unit");
    for (var j = 0; j < units.length; j++) units[j].hidden = state.cur !== "USD";
    updateLabels();
    updateNotes();
  }

  // ---------------------------------------------------------- header widgets
  function escHtml(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function norm(s) {
    s = String(s == null ? "" : s).toLowerCase();
    try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return s.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
  }
  function langLabel(l) {
    return l.native === l.en ? l.en : l.native + " · " + l.en;
  }
  function curSearch(c) {
    return norm([c.code, c.name, c.sym].join(" "));
  }
  function langSearch(l) {
    return norm([l.code, l.short, l.native, l.en, l.gt || "", l.alias || ""].join(" "));
  }

  function curOptionHtml(c) {
    return '<button type="button" class="tfx-opt" role="option" aria-selected="false" data-tfx-kind="cur" data-val="' + escHtml(c.code) + '" data-search="' + escHtml(curSearch(c)) + '">' +
      '<span class="tfx-opt-main notranslate" translate="no"><span class="tfx-opt-sym">' + escHtml(c.sym) + '</span><span class="tfx-opt-name">' + escHtml(c.name) + '</span></span>' +
      '<span class="tfx-opt-code notranslate" translate="no">' + escHtml(c.code) + '</span></button>';
  }
  function langOptionHtml(l) {
    return '<button type="button" class="tfx-opt" role="option" aria-selected="false" data-tfx-kind="lang" data-val="' + escHtml(l.code) + '" data-search="' + escHtml(langSearch(l)) + '">' +
      '<span class="tfx-opt-name notranslate" translate="no" dir="auto">' + escHtml(langLabel(l)) + '</span>' +
      '<span class="tfx-opt-code notranslate" translate="no">' + escHtml(l.short) + '</span></button>';
  }
  function groupHtml(key, title, list, fn) {
    var s = "";
    for (var i = 0; i < list.length; i++) s += fn(list[i]);
    return '<div class="tfx-group" data-tfx-group="' + key + '"><p class="tfx-sec">' + escHtml(title) + '</p>' + s + '</div>';
  }

  function buildTools() {
    var host = document.querySelector("[data-trip-tools]");
    if (!host) {
      var target = document.querySelector(".topbar") || document.querySelector(".head-inner");
      if (!target) return;
      host = document.createElement("div");
      host.className = "hdr-tools";
      host.setAttribute("data-trip-tools", "");
      target.appendChild(host);
    }
    var curHtml =
      groupHtml("popular", "Popular", CUR_ORDER.popular, curOptionHtml) +
      groupHtml("all", "All currencies · A–Z", CUR_ORDER.rest, curOptionHtml);
    var langHtml =
      groupHtml("popular", "Popular", LANG_ORDER.popular, langOptionHtml) +
      groupHtml("all", "All languages · A–Z", LANG_ORDER.rest, langOptionHtml);

    host.innerHTML =
      '<div class="tfx" data-tfx="cur">' +
        '<button type="button" class="tfx-btn notranslate" translate="no" data-tfx-btn="cur" aria-haspopup="listbox" aria-expanded="false" aria-controls="tfxCurMenu" aria-label="Display currency">' +
          '<span class="tfx-label" data-tfx-cur-label></span><span class="tfx-caret" aria-hidden="true">▾</span>' +
        '</button>' +
        '<div class="tfx-menu" id="tfxCurMenu" role="listbox" aria-label="Select currency" hidden>' +
          '<div class="tfx-search-wrap"><input type="search" class="tfx-search notranslate" translate="no" data-tfx-search="cur" placeholder="Search currency…" aria-label="Search currency" autocomplete="off" autocapitalize="off" spellcheck="false"></div>' +
          '<div class="tfx-list" data-tfx-list="cur">' + curHtml +
          '<p class="tfx-empty" data-tfx-empty="cur" hidden>No match — try a code (HKD) or a name (Won).</p></div>' +
          '<p class="tfx-note" data-tfx-note="cur"></p>' +
        '</div>' +
      '</div>' +
      '<div class="tfx" data-tfx="lang">' +
        '<button type="button" class="tfx-btn notranslate" translate="no" data-tfx-btn="lang" aria-haspopup="listbox" aria-expanded="false" aria-controls="tfxLangMenu" aria-label="Language">' +
          '<span class="tfx-label"><span class="tfx-globe" aria-hidden="true">🌐</span><span data-tfx-lang-label></span></span><span class="tfx-caret" aria-hidden="true">▾</span>' +
        '</button>' +
        '<div class="tfx-menu tfx-menu-lang" id="tfxLangMenu" role="listbox" aria-label="Select language" hidden>' +
          '<div class="tfx-search-wrap"><input type="search" class="tfx-search notranslate" translate="no" data-tfx-search="lang" placeholder="Search language…" aria-label="Search language" autocomplete="off" autocapitalize="off" spellcheck="false"></div>' +
          '<div class="tfx-list" data-tfx-list="lang">' + langHtml +
          '<p class="tfx-empty" data-tfx-empty="lang" hidden>No match — try “Arabic” or “KO”.</p></div>' +
          '<p class="tfx-note">Machine translation by Google Translate. Brand names, codes and prices stay as shown. Choose EN for the original English.</p>' +
        '</div>' +
      '</div>';

    host.addEventListener("input", function (ev) {
      var t = ev.target;
      if (t && t.getAttribute && t.getAttribute("data-tfx-search")) {
        filterMenu(t.getAttribute("data-tfx-search"), t.value);
      }
    });

    host.addEventListener("click", function (ev) {
      var t = ev.target;
      while (t && t !== host) {
        if (t.getAttribute && t.getAttribute("data-tfx-btn")) {
          var kind = t.getAttribute("data-tfx-btn");
          var menu = document.getElementById(kind === "cur" ? "tfxCurMenu" : "tfxLangMenu");
          var open = menu && menu.hidden;
          closeMenus();
          if (open) {
            menu.hidden = false;
            t.setAttribute("aria-expanded", "true");
            var inp = menu.querySelector(".tfx-search");
            if (inp && window.matchMedia && window.matchMedia("(min-width: 721px)").matches) {
              setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) { try { inp.focus(); } catch (e2) {} } }, 20);
            }
          }
          return;
        }
        if (t.classList && t.classList.contains("tfx-opt")) {
          var k2 = t.getAttribute("data-tfx-kind");
          var val = t.getAttribute("data-val");
          closeMenus();
          if (k2 === "cur") setCurrency(val);
          else setLang(val);
          return;
        }
        t = t.parentNode;
      }
    });

    host.addEventListener("keydown", function (ev) {
      var menu = ev.target.closest ? ev.target.closest(".tfx-menu") : null;
      if (!menu) return;
      var isSearch = ev.target.getAttribute && ev.target.getAttribute("data-tfx-search");
      if (isSearch && ev.key === "Enter") {
        var first = visibleOpts(menu)[0];
        if (first) { ev.preventDefault(); first.focus(); }
        return;
      }
      if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
      var opts = visibleOpts(menu);
      if (!opts.length) return;
      ev.preventDefault();
      var idx = Array.prototype.indexOf.call(opts, document.activeElement);
      if (ev.key === "ArrowDown") idx = (idx + 1) % opts.length;
      else idx = (idx - 1 + opts.length) % opts.length;
      opts[idx].focus();
    });
  }

  function visibleOpts(menu) {
    var all = menu.querySelectorAll(".tfx-opt");
    var out = [];
    for (var i = 0; i < all.length; i++) if (all[i].style.display !== "none") out.push(all[i]);
    return out;
  }

  function filterMenu(kind, query) {
    var menu = document.getElementById(kind === "cur" ? "tfxCurMenu" : "tfxLangMenu");
    if (!menu) return 0;
    var qn = norm(query);
    var tokens = qn ? qn.split(" ") : [];
    var groups = menu.querySelectorAll(".tfx-group");
    var total = 0;
    for (var g = 0; g < groups.length; g++) {
      var opts = groups[g].querySelectorAll(".tfx-opt");
      var vis = 0;
      for (var i = 0; i < opts.length; i++) {
        var hay = opts[i].getAttribute("data-search") || "";
        var show = true;
        for (var k = 0; k < tokens.length; k++) {
          if (hay.indexOf(tokens[k]) === -1) { show = false; break; }
        }
        opts[i].style.display = show ? "" : "none";
        if (show) vis++;
      }
      groups[g].style.display = vis ? "" : "none";
      total += vis;
    }
    var empty = menu.querySelector(".tfx-empty");
    if (empty) empty.hidden = total > 0;
    return total;
  }

  function resetSearch() {
    var inputs = document.querySelectorAll(".tfx-search");
    for (var i = 0; i < inputs.length; i++) inputs[i].value = "";
    filterMenu("cur", "");
    filterMenu("lang", "");
  }

  function closeMenus() {
    var menus = document.querySelectorAll(".tfx-menu");
    for (var i = 0; i < menus.length; i++) menus[i].hidden = true;
    var btns = document.querySelectorAll(".tfx-btn[data-tfx-btn]");
    for (var j = 0; j < btns.length; j++) btns[j].setAttribute("aria-expanded", "false");
    resetSearch();
  }

  // ------------------------------------------------------------ currency set
  function setCurrency(code) {
    if (!currencyByCode(code)) return;
    state.cur = code;
    lsSet(STORE_CUR, code);
    applyCurrency();
    emit();
  }

  // ------------------------------------------------------------- language
  function setCookieRaw(str) { try { document.cookie = str; } catch (e) {} }

  function clearGoogtrans() {
    var exp = "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    var host = location.hostname || "";
    var defs = ["path=/", "path=/cities/"];
    if (host.indexOf(".") !== -1) {
      defs.push("path=/; domain=." + host);
      defs.push("path=/; domain=" + host);
      defs.push("path=/cities/; domain=." + host);
    }
    for (var i = 0; i < defs.length; i++) setCookieRaw("googtrans=; " + defs[i] + exp);
  }

  function writeGoogtrans(code) {
    var val = "/en/" + code;
    var host = location.hostname || "";
    setCookieRaw("googtrans=" + val + "; path=/; max-age=31536000; SameSite=Lax");
    if (host.indexOf(".") !== -1) {
      setCookieRaw("googtrans=" + val + "; path=/; domain=." + host + "; max-age=31536000; SameSite=Lax");
      setCookieRaw("googtrans=" + val + "; path=/; domain=" + host + "; max-age=31536000; SameSite=Lax");
    }
  }

  function readGoogtrans() {
    var m = /(?:^|;\s*)googtrans=([^;]+)/.exec(document.cookie || "");
    return m ? decodeURIComponent(m[1]) : "";
  }

  function gtCode(code) {
    var l = langByCode(code);
    return (l && l.gt) ? l.gt : code;
  }

  function applyDirection() {
    var l = langByCode(state.lang) || LANGS[0];
    var rtl = !!l.rtl;
    try {
      var h = document.documentElement;
      h.setAttribute("lang", l.code);
      h.setAttribute("dir", rtl ? "rtl" : "ltr");
      if (rtl) h.classList.add("tfx-rtl"); else h.classList.remove("tfx-rtl");
    } catch (e) {}
  }

  function setLang(code) {
    if (!langByCode(code)) return;
    var prev = state.lang;
    state.lang = code;
    lsSet(STORE_LANG, code);
    clearGoogtrans();
    if (code !== "en") writeGoogtrans(gtCode(code));
    if (code === prev && code === "en") return;
    try { location.reload(); } catch (e) {}
  }

  var gtStarted = false;
  function loadGoogleTranslate() {
    if (gtStarted) return;
    gtStarted = true;
    window.googleTranslateElementInit = function () {
      try {
        if (!window.google || !window.google.translate) return;
        new window.google.translate.TranslateElement({
          pageLanguage: "en",
          includedLanguages: GT_LANGS,
          autoDisplay: false
        }, "google_translate_element");
      } catch (e) {}
    };
    var el = document.getElementById("google_translate_element");
    if (!el) {
      el = document.createElement("div");
      el.id = "google_translate_element";
      el.style.display = "none";
      el.setAttribute("aria-hidden", "true");
      document.body.appendChild(el);
    }
    var s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    s.defer = true;
    document.head.appendChild(s);
    startBannerGuard();
  }

  var bannerGuardOn = false;
  function startBannerGuard() {
    if (bannerGuardOn) return;
    bannerGuardOn = true;
    function fix() {
      try {
        if (document.body && document.body.style && document.body.style.top && document.body.style.top !== "0px") {
          document.body.style.setProperty("top", "0px", "important");
        }
      } catch (e) {}
      try {
        var fr = document.querySelectorAll(".goog-te-banner-frame, iframe.skiptranslate");
        for (var i = 0; i < fr.length; i++) fr[i].style.display = "none";
        var bn = document.querySelector(".VIpgJd-ZVi9od-ORHb-OEVmcd");
        if (bn && bn.style) bn.style.display = "none";
      } catch (e) {}
    }
    fix();
    try {
      if (typeof MutationObserver !== "undefined") {
        var mo = new MutationObserver(fix);
        if (document.body) mo.observe(document.body, { attributes: true, attributeFilter: ["style"] });
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
        var tgt = document.body || document.documentElement;
        var mo2 = new MutationObserver(fix);
        mo2.observe(tgt, { childList: true });
      }
    } catch (e) {}
    var n = 0;
    var iv = setInterval(function () { fix(); if (++n > 24) clearInterval(iv); }, 500);
  }

  // ---------------------------------------------------------------- events
  function emit() {
    try {
      var ev;
      if (typeof CustomEvent === "function") ev = new CustomEvent("tripfx:change", { bubbles: true });
      else { ev = document.createEvent("Event"); ev.initEvent("tripfx:change", true, true); }
      document.dispatchEvent(ev);
    } catch (e) {}
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (t && t.closest && t.closest(".tfx")) return;
    closeMenus();
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    var open = document.querySelector(".tfx-menu:not([hidden])");
    if (!open) return;
    var wrap = open.parentNode;
    closeMenus();
    var btn = wrap ? wrap.querySelector(".tfx-btn") : null;
    if (btn) btn.focus();
  });

  // -------------------------------------------------------------- public API
  window.TripFX = {
    version: "8.1",
    fmt: fmt,
    currencies: CURRENCIES,
    languages: LANGS,
    getCurrency: function () { return state.cur; },
    getLanguage: function () { return state.lang; },
    getRates: function () { return state.rates; },
    getSource: function () { return state.src; },
    setCurrency: setCurrency,
    setLanguage: setLang,
    searchCurrency: function (q) { return filterMenu("cur", q); },
    searchLanguage: function (q) { return filterMenu("lang", q); }
  };

  // -------------------------------------------------------------------- init
  function init() {
    var sc = lsGet(STORE_CUR);
    if (sc && currencyByCode(sc)) state.cur = sc;
    var sl = lsGet(STORE_LANG);
    if (sl && langByCode(sl)) state.lang = sl;

    protectBrands();
    buildTools();
    wrapAmounts();
    wrapProtected();
    applyDirection();
    applyCurrency();
    updateLabels();

    if (state.lang !== "en") {
      var want = "/en/" + gtCode(state.lang);
      if (readGoogtrans() !== want) { clearGoogtrans(); writeGoogtrans(gtCode(state.lang)); }
      loadGoogleTranslate();
    } else if (readGoogtrans()) {
      clearGoogtrans();
    }

    initRates(emit);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
