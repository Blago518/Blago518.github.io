// 自動生成ファイル: tools/build_store.py が tools/extension_template.js の @core 部分をコピーしたもの。
// 直接編集しない（拡張機能と判定を一致させるため）。データは入っていない。
function makeCore(DATA) {
  "use strict";
  const C = DATA.consts;
  // ------------------------------------------------------------------ 文字列処理（appraise.py と同じ規則）
  const BRAND_SET = new Set(Object.values(C.brandsEn).map((b) => b.toLowerCase()));
  const NOISE = new Set(C.noise), THIRD = new Set(C.thirdParty), COLORS = new Set(C.colors);
  const VNORM = C.variantNormalize.map(([p, r]) => [new RegExp(p, "gi"), r]);
  // 照合のときだけそろえる型の書き方（appraise.MATCH_NORMALIZE。titleToQuery の maxTokens > 7 でだけ通す。2026-12-03 型違いの表）
  const MNORM = (C.matchNormalize || []).map(([p, r]) => [new RegExp(p, "gi"), r]);
  // Nikon F2・F3・F4 の型の字（appraise.nikon_f_fix と同じ。「35mm F2 S」のような F値は isFNumber で外す）
  const NIKON_F_RE = /(?<![A-Za-z0-9.\-])(?<![A-Za-z0-9]\/)F\s?([234])\s*(\/\s*)?(HP|AS|SB|AF|[ASETPse])(?![A-Za-z0-9.\-+])(?!\/\s*[Nn](?![A-Za-z]))(?!\s*ランク)/g;
  // リンクの検索語: 「F2 フォトミックA(DP-11)」→ F2A（appraise.NIKON_F2_PHOTOMIC_RE・NIKON_F2_BARE_RE・NIKON_DP_RE と同じ）
  const NIKON_F2_PHOTOMIC_RE = /(?<![A-Za-z0-9.\-])(?<![A-Za-z0-9]\/)F\s?2[\s\/／]*(?:フォトミック|photomic)\s*(AS|SB|A|S)(?![A-Za-z0-9.\-+])(?!\/\s*[Nn](?![A-Za-z]))(?!\s*ランク)/gi;
  const NIKON_F2_BARE_RE = /(?<![A-Za-z0-9.\-\/])F2(?![A-Za-z0-9.\-\/+])(?!\s*(?:AS|SB|A|S)(?![A-Za-z0-9]))/g;
  const NIKON_DP_RE = /[(（]?\s*(?<![A-Za-z0-9])DP-?\d{1,2}(?![A-Za-z0-9])\s*[)）]?/g;
  // 本体と一緒に並べた付属品の語（appraise.drop_body_accessories と同じ）
  const ACC_ALONG = "(?:M[DB]-?\\d{1,2}|モータードライブ|ワインダー|motor\\s*drive|winder|フォーカシングスクリーン|スクリーン|焦点板)";
  const BODY_SEG_RE = /(?:^|[\/／])\s*(?:ボディ|本体|body)\s*(?:[\/／]|$)/i, ACC_SEG_RE = new RegExp("(?<=[/／])\\s*" + ACC_ALONG + "\\s*(?=[/／]|$)", "gi");
  const ACC_PLUS_RE = new RegExp("[+＋]\\s*" + ACC_ALONG + "(?:\\s+" + ACC_ALONG + ")*", "gi");
  const slashListed = (t) => (t.match(/[\/／]/g) || []).length >= 4 && BODY_SEG_RE.test(t);
  const dropBodyAccessories = (t) => (slashListed(t) ? t.replace(ACC_SEG_RE, " ") : t).replace(ACC_PLUS_RE, "+ ");
  const NIKON_F_TYPES = { 2: ["A", "AS", "S", "SB", "T"], 3: ["HP", "AF", "P", "T"], 4: ["S", "E"] };
  // Nikon の AF-S の書き方をそろえる（appraise.nikon_af_fix と同じ。2026-12-03「AF‐S」「AFS」「AF S NIKKOR」・G タイプの単焦点）
  const NIKON_AF_WORD_RE = /nikon|nikkor|ニコン|ニッコール/i, NIKON_AF_DASH_RE = /(?<![A-Za-z0-9\-])AF\s?[‐‑‒–—―−ー・･_]\s?([SPI])(?![A-Za-z0-9\-])/gi;
  const NIKON_AF_SPACE_RE = /(?<![A-Za-z0-9\-])AF\s+S(?=\s+(?:VR[\s\-]*)?(?:NIKKOR|DX|ED|Micro|Zoom|\d{2,3}(?:-\d{2,3})?\s*mm))/gi;
  const NIKON_AF_GLUED_RE = /(?<![A-Za-z0-9\-])AF-?([SPI])(?=NIKKOR|\d{2,3}(?:-\d{2,3})?\s*mm)|(?<![A-Za-z0-9\-])AF([SP])(?![A-Za-z0-9\-])/gi;
  const NIKON_AF_PLAIN_RE = /(?<![A-Za-z0-9\-])AF(?![A-Za-z0-9\-])/i, NIKON_AF_S_RE = /(?<![A-Za-z0-9\-])AF-[SPI](?![A-Za-z0-9])/i;
  const NIKON_G_RE = /(?<![A-Za-z0-9.])(?:F\d(?:\.\d)?|\d\.\d)\s?G(?![A-Za-z0-9\-])/, NIKON_ZOOM_RE = /\d\s*-\s*\d{2,3}\s*(?:mm|㎜)/i, NIKON_PRIME_RE = /(?<![\d.\-])\d{2,3}\s*(?:mm|㎜)/i;
  function nikonAfFix(t) {
    if (!NIKON_AF_WORD_RE.test(t) || !/AF/i.test(t)) return t;
    t = t.replace(NIKON_AF_DASH_RE, (all, x) => " AF-" + x.toUpperCase() + " ");
    t = t.replace(NIKON_AF_SPACE_RE, " AF-S");
    t = t.replace(NIKON_AF_GLUED_RE, (all, a, b) => " AF-" + (a || b).toUpperCase() + " ");
    if (!NIKON_AF_S_RE.test(t) && NIKON_G_RE.test(t) && !NIKON_ZOOM_RE.test(t) && NIKON_PRIME_RE.test(t)) t = t.replace(NIKON_AF_PLAIN_RE, "AF-S");
    return t;
  }
  function nikonFFix(t, link) {
    if (link) {
      const t2 = t.replace(NIKON_F2_PHOTOMIC_RE, (all, s) => ` F2${s.toUpperCase()} `);
      if (t2 !== t) t = t2.replace(NIKON_DP_RE, " ").replace(NIKON_F2_BARE_RE, " ");
    }
    return t.replace(NIKON_F_RE, (all, n, slash, s0, at) => {
      const s = n === "4" ? s0.toUpperCase() : s0;
      if (!NIKON_F_TYPES[n].includes(s) || (slash && s !== "T") || isFNumber("F" + n, t, at)) return all;
      if (link) return ["HP", "AF", "T"].includes(s) ? all : ` F${n}${s} `;
      if (s === "HP") return " F3 HP ";
      if (s === "AF") return " F3 F3AF AF ";
      if (s === "T") return ` F${n} F${n}T Titanium `;
      return ` F${n} F${n}${s} `;
    });
  }
  const GENS = new Set(C.generations), PREMIUM = new Set(C.premium), SERIES = new Set(C.series || []);
  // 系統の語（appraise.series_of と同じ）: Zuiko Digital・M.Zuiko と OM Zuiko、Rolleicord と Rolleiflex は別物
  const canonL = (ts) => ts.has("l") && ts.has("canon") && [...ts].some((t) => t.endsWith("mm") || /^\d{1,2}(?:\.\d+)?cm$/.test(t));  // Canon の L レンズ（appraise.canon_l。焦点距離の無い「Lマウント」の L は除く・2026-12-16）
  // デジタルのコンパクトの系統（IXY・PowerShot・COOLPIX など。appraise.DIGITAL_SERIES と同じ。2026-12-07 IXY DIGITAL L2 に Canon L2 の額が当たった）
  const DIGI = new Set(C.digitalSeries || []), DIGI_KEEP = new Set(C.digitalKeep || []), PEN = new Set(C.penWords || []);
  // PEN（カメラの系統）・M-Rokkor・EL-NIKKOR（appraise.series_of と同じ。2026-12-07 PEN S に G.Zuiko 35mm、MD 28mm に M-Rokkor、EL-NIKKOR に Nikkor-W の額が当たった）
  // デジタルの系統の語で分けるのは、型の語が短い物だけ（appraise.digital_short と同じ。P900・S120・G7 X は片方に無くても当てる）
  const digitalShort = (ts) => { const ms = [...ts].filter((t) => /\d/.test(t) && !/^(?:\d+(?:\.\d+)?(?:mm|cm|ｍｍ)|f\d.*|\d+(?:-\d+)?mm|\d+x)$/.test(t));
    if (ms.some((t) => /^[a-z]\d$/.test(t)) && ts.has("x")) return false; return ms.every((t) => /^(?:\d+|[a-z]\d)$/.test(t)); };
  const seriesOf = (ts, lens) => { const short = digitalShort(ts); const s = new Set([...ts].filter((t) => SERIES.has(t) || (short && DIGI.has(t)))); if (canonL(ts)) s.add("l"); if (s.has("m.zuiko")) s.add("digital");
    if (ts.has("olympus") && [...ts].some((t) => PEN.has(t))) s.add("pen");
    if (ts.has("minolta") && (ts.has("m-rokkor") || (ts.has("rokkor") && ts.has("m")))) s.add("m-rokkor");
    if (ts.has("el-nikkor") || (ts.has("el") && ts.has("nikkor"))) s.add("el-nikkor");
    if (ts.has("canon") && (ts.has("ts") || ts.has("ts-e"))) s.add("ts");
    if (!lens && ts.has("contax") && ts.has("rts")) s.add("rts");   // Contax の RTS と戦前の Contax II・III は別の機種（appraise.series_of と同じ. 2026-12-15）
    if (!lens) { if (!(short && [...ts].some((t) => DIGI_KEEP.has(t)))) s.delete("digital"); s.delete("m.zuiko"); } return [...s].sort().join(","); };
  // マウント（appraise.mount_of と同じ）: レンズはマウントの組が両方で同じときだけ相場を当てる
  const MOUNTS = C.mounts || {}, MOUNT_TOKENS = new Set(Object.entries(MOUNTS).flatMap(([b, d]) => Object.keys(d).filter((t) => !(b === "leica" && t.length === 1))));
  // フィルムの判（appraise.format_of と同じ）: 「Pentax 645 200mm F4」「PENTAX-110 50mm F2.8」に 35mm 判の同じ焦点距離の相場を当てない
  const FORMATS = C.formats || {};
  const formatOf = (ts) => [...new Set([...ts].filter((t) => FORMATS[t]).map((t) => FORMATS[t]))].sort().join(",");
  const mountOf = (ts) => { const out = new Set(); for (const [b, w] of Object.entries(MOUNTS)) if (b !== "leica" && (ts.has(b) || (b === "fujifilm" && ts.has("fuji")))) for (const t of ts) if (w[t]) out.add(w[t]); return [...out].sort().join(","); };
  // Leica の R・M・L39（2026-11-26）: 両方に書いてあって違うときだけ当てない（appraise.leica_mount_of と同じ）
  // Zeiss のマウント（appraise.zeiss_mount_of と同じ。2026-12-31）: 両方に書いてあって違う時だけ当てない
  const ZEISS_MOUNTS = C.zeissMounts || {};
  const zeissMountOf = (ts) => [...new Set([...ts].filter((t) => ZEISS_MOUNTS[t]).map((t) => ZEISS_MOUNTS[t]))].sort().join(",");
  // 数字の無いボディの名前の出品と、レンズだけの記録（appraise.body_lens_conflict と同じ。2026-12-31 Nikon F フォトミック FTN に「Nikon 5cm F2」）
  const BODY_NAME_TOKENS = new Set(C.bodyNameTokens || []), BODY_NAME_PAIRS = C.bodyNamePairs || {};
  const bodyNameOf = (ts) => [...ts].some((t) => BODY_NAME_TOKENS.has(t)) || Object.entries(BODY_NAME_PAIRS).some(([b, w]) => ts.has(b) && w.some((x) => ts.has(x)));
  const lensOnly = (ts) => [...ts].some((t) => t.endsWith("mm") || /^\d{1,2}(?:\.\d+)?cm$/.test(t))
    && ![...ts].some((t) => /[a-z]/.test(t) && /\d/.test(t) && !/^(?:\d+(?:\.\d+)?(?:mm|cm|ｍｍ)|f\d.*|\d+(?:-\d+)?mm|\d+x)$/.test(t) && !t.startsWith("g:")) && !bodyNameOf(ts);
  const bodyLensConflict = (qt, rt) => (bodyNameOf(qt) && lensOnly(rt)) || (bodyNameOf(rt) && lensOnly(qt));
  const leicaMountOf = (ts) => { if (!ts.has("leica") && !ts.has("leitz")) return ""; const w = MOUNTS.leica || {}; return [...new Set([...ts].filter((t) => w[t]).map((t) => w[t]))].sort().join(","); };
  const ACCESSORY_RE = new RegExp(C.accessoryRe, "i"), ACCESSORY_Q_RE = new RegExp(C.accessoryQRe || "(?!)", "i");
  const FLAG_RES = C.flagRules.map(([name, pat]) => [name, new RegExp(pat, "i")]);
  const KANTEI = DATA.kantei.map((r) => ({ ...r, re: r.patterns.map((p) => { try { return new RegExp(p, "i"); } catch (e) { return null; } }) }));

  // 出品者の管理番号（Tj036・Ft644461・NA77401・【L256】・OL4709 など）。規則と理由は appraise.py の is_stock_code と同じ:
  // 相場データに出てくる語は型番なので外さない／型番に無い形は外す／型番にもある形はメーカー名より前のときだけ外す
  const STOCK_STRONG = [/^[A-Z][a-z]\d{3,}$/, /^[A-Za-z]{1,3}-?\d{5,}$/], STOCK_WEAK = [/^[A-Za-z]{2,3}-?\d{4}$/];
  const BRACKET_CODE = /[【\[〔<]\s*([A-Za-z]{0,3}-?\d{2,7}[A-Za-z]?)\s*[】\]〕>]/g;
  const KNOWN_MODELS = new Set();
  for (const r of (DATA.refs || []).concat(DATA.kantei || [])) {
    for (const tok of String(r.title || "").normalize("NFKC").match(/[A-Za-z0-9][A-Za-z0-9-]*/g) || []) {
      const low = tok.toLowerCase().replace(/-/g, "");
      if (/\d/.test(low) && /[a-z]/.test(low)) KNOWN_MODELS.add(low);
    }
  }
  function isStockCode(tok, beforeBrand, bracketed) {
    if (KNOWN_MODELS.has(tok.toLowerCase().replace(/-/g, ""))) return false;
    if (STOCK_STRONG.some((re) => re.test(tok))) return true;
    return beforeBrand && (bracketed || STOCK_WEAK.some((re) => re.test(tok)));
  }
  // 商品名の書き方をそろえる・型番でない語を外す表（appraise.TITLE_FIXES と同じ。2026-11-19 監査）
  const TITLE_FIXES = (C.titleFixes || []).map(([p, r, f]) => [new RegExp(p, "g" + f), r]);
  const KEEP4_AFTER = new Set(C.keep4After || []);
  // 「検：Fマウント」「検索用 …」の後ろと、管理番号（XB1234C5）を外す（appraise.strip_search_noise と同じ。2026-12-01）
  function stripSearchNoise(t) {
    const m = t.match(/(?<![点車])検\s*[:;]|検索(?:用|ワード)/);
    if (m) t = t.slice(0, m.index);
    t = t.replace(/(?<![A-Za-z0-9.\-])[A-Za-z]{2,3}\d{4,}[A-Za-z]\d{1,2}(?![A-Za-z0-9.\-])/g, (tok, at, all) =>
      (KNOWN_MODELS.has(tok.toLowerCase()) || /^s[ae]l/i.test(tok) || !/\d/.test(all.slice(0, at)) ? tok : " "));
    t = t.replace(/^\s*(?!645\b|67\b|66\b)\d{1,6}\s+(?=\D)/, "");   // 頭の数字だけの語は管理番号（appraise.strip_search_noise と同じ。2026-12-03）
    t = t.replace(/^\s*\d{1,3}-\d{1,3}(?=[\s【\[(（★◆■●]|$)/, "");   // 「10-1【動作確認済み】ニコン …」の頭の番号
    t = t.replace(/#(?=[A-Za-z0-9\-]*\d)[A-Za-z0-9][A-Za-z0-9\-]{2,}/g, " ");   // 「#」の付いた管理番号（#E-28JL61-1954。appraise.strip_search_noise と同じ。2026-12-03）
    // Olympus の製品コード（F3489 など。appraise.strip_search_noise と同じ。2026-12-03）
    if (/olympus|オリンパス/i.test(t)) t = t.replace(/(?<![A-Za-z0-9.\-])F\d{4}(?![A-Za-z0-9.\-])/g, " ");
    // 商品名の最後に付いた管理番号（ABCD123・100001A1000 の形。ILCE6400 などは型番）
    const e = t.match(/(?<![A-Za-z0-9.\-])(?:[A-Za-z]{4,6}\d{3,}|\d{4,}[A-Za-z]\d{3,})\s*$/);
    if (e && /\d/.test(t.slice(0, e.index)) && !KNOWN_MODELS.has(e[0].trim().toLowerCase()) && !/^(ilce|dslr|nikon|canon)/i.test(e[0])) t = t.slice(0, e.index);
    return t;
  }
  // 「◯◯マウント」「◯◯用」のメーカー名は、前に別のメーカー・ブランドがあればメーカーとして読まない（appraise.drop_mount_makers と同じ。2026-12-03
  // 「東京光学 … Topcor-S … ライカL39マウント」「RICOH XR RIKENON … ペンタックスKマウント」）。前が社外レンズの会社のときは今までどおり
  const MOUNT_TAIL = new RegExp("^(?:" + (C.mountTail || "(?!)") + ")", "i");
  const OTHER_MAKER = new RegExp(C.otherMaker || "(?!)", "i"), MOUNT_KEEP = ["Carl", "Zeiss", "OM"];
  function dropMountMakers(t) {
    const found = [];
    for (const [ja, en] of C.brandsJa) for (let i = t.indexOf(ja); i >= 0; i = t.indexOf(ja, i + ja.length)) found.push([i, i + ja.length, en]);
    for (const m of t.matchAll(/[A-Za-z0-9αµ][A-Za-z0-9αµ.\-+]*/g)) {
      const low = m[0].toLowerCase().replace(/^[.\-]+|[.\-]+$/g, "");
      if (C.brandsEn[low]) { const s = m.index + m[0].length - m[0].replace(/^[.\-]+/, "").length; found.push([s, s + low.length, C.brandsEn[low]]); }
    }
    found.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let out = t;
    for (const [s, e, en] of found) {
      if (MOUNT_KEEP.includes(en) || !MOUNT_TAIL.test(t.slice(e))) continue;
      if (found.some((x) => x[1] <= s && !t.slice(x[1], s).replace(/[ ・\-]/g, ""))) continue;   // 「ヤシカ コンタックスマウント」の2つめはマウントの名前の組
      const before = found.filter((x) => x[0] < s && !MOUNT_KEEP.includes(x[2])).map((x) => x[2]);
      if (before.some((x) => THIRD.has(x.toLowerCase()) || C.lensMakers.includes(x.toLowerCase()))) continue;
      if (before.some((x) => x !== en) || OTHER_MAKER.test(t.slice(0, s))) out = out.slice(0, s) + " ".repeat(e - s) + out.slice(e);
    }
    return out;
  }
  // 全角→半角、「５０ミリ」「50㎜」→ 50mm、「80～200ｍｍ」「80〜200mm」「80 - 200 mm」→ 80-200mm（appraise.norm_title・ZOOM_RANGE_RE と同じ。2026-12-18 ワニノコ）
  const ZOOM_RANGE = /(?<![A-Za-z\d.])(\d{1,4})\s*(?:mm\s*)?[~〜\-‐‑‒–—―−ー]\s*(\d{1,4})\s*mm(?![A-Za-z])/gi;
  const normTitle = (text) => String(text || "").normalize("NFKC").replace(/(\d)\s*(?:ミリ|㎜)/g, "$1mm").replace(ZOOM_RANGE, "$1-$2mm");
  function titleToQuery(title, maxTokens = 7, match = false) {   // match = 照合用（tokensOf・modelKey。型の書き方もそろえる。appraise.title_to_query）
    let t = stripSearchNoise(normTitle(title));   // 「３００ミリ」→ 300mm（appraise.title_to_query と同じ。2026-12-08）
    for (const [re, rep] of TITLE_FIXES) t = t.replace(re, rep);
    t = t.replace(/\/[A-Z]{1,2}\d{3}\s*$/, " ");
    // 閉じていない括弧の後ろにメーカー名が2つ以上並ぶのは検索に引っかけるための語（appraise.title_to_query と同じ。2026-11-26）
    { const tail = t.match(/[（(][^）)]*$/);
      if (tail && C.brandsJa.filter(([ja]) => tail[0].includes(ja)).length + (tail[0].match(/[A-Za-z]+/g) || []).filter((w) => C.brandsEn[w.toLowerCase()]).length >= 2) t = t.slice(0, tail.index); }
    // 末尾の管理番号（【9022NT】K11・【K172】K03・【1582-4NT】K17・【25490CK】J26。appraise.title_to_query と同じ。2026-11-19）
    t = t.replace(/[【\[]\s*[A-Za-z]{0,2}\d{2,6}(?:-\d{1,5})?[A-Za-z]{0,3}\s*[】\]]\s*[A-Z]\d{1,3}\s*$/, " ");
    t = t.replace(/[【\[]\s*\d{3,6}(?:-\d{1,5})?[A-Za-z]{1,3}\s*[】\]]\s*$/, " ");
    // 漢字・かなの入った括弧の管理番号（【福C-844】。appraise.title_to_query と同じ。2026-11-26）
    t = t.replace(/[【\[]\s*[\u3040-\u30ff\u4e00-\u9fff]{1,3}\s*[A-Za-z]{1,3}-?\d{1,5}[A-Za-z]?\s*[】\]]/g, " ");
    t = t.replace(/(?<!\S)[\u3040-\u309f]\d{2,4}(?!\S)/g, " ");  // ひらがな1字＋数字の管理番号（「良品 Nikon P900 め016」）
    // 双眼鏡の 6×15・8x30、中判の 6x6 を1語に（数字だけの語どうし。「ZTC1.4x 1103」「DSC-T2×2」はつなげない）。7° は視野角
    t = t.replace(/(?<![A-Za-z0-9.\-])(\d+)\s*[×xX]\s*(\d+)(?![\d.])/g, "$1x$2").replace(/\d+(?:\.\d+)?\s*°/g, " ");
    t = t.replace(/×\s*\d+(?![\d.])/g, " ");  // 残った ×2・×3 は個数
    t = t.replace(BRACKET_CODE, " \u0001$1 ");  // 【L256】→ 管理番号の候補の印（\u0001）を付ける
    t = t.replace(/\d+円[~〜～]?/g, " ");
    t = t.replace(/[∞¶∩§]\s*\S*/g, " ");  // ストアの管理番号（… ∞ 776BC-16・¶ 7774A-5）
    t = t.replace(/\s(?:\S\s+)?\d{3}[0-9A-Z]{1,3}-\d{1,3}\s*$/, " ");  // 末尾の管理番号（… ∴ 7750D-3・》 777D2-1・c 77708-12）
    t = t.replace(/\b\d{3,4}[A-Z]{1,3}\d{0,2}-\d{1,3}\b/g, " ");  // 同じ形の管理番号（7774A-1・776D1-4）
    t = t.replace(/\b[wW]\s*\/\s*/g, " ");
    t = t.replace(/(\d)\s*(mm|㎜)\s*([fF]\s*\/?\s*\d)/g, "$1mm $3");
    t = t.replace(/[①-⑳]/g, " ");
    t = t.replace(/非\s*-?\s*A[iI](?![-sS])/g, " nonAi ");
    if (!match && slashListed(t)) t = t.replace(ACC_SEG_RE, " ");  // 「/」で並べた本体の付属品は検索語に入れない（appraise.title_to_query と同じ）
    if (match || maxTokens <= 7) t = nikonFFix(t, !match);
    if (/\d\s*(?:mm|㎜|cm)/i.test(t)) for (const [p, rep] of C.versionJa || []) t = t.replace(new RegExp(p, "g"), rep);   // レンズの版の語（appraise.VERSION_JA）
    for (const [re, rep] of (match ? VNORM.concat(MNORM) : VNORM)) t = t.replace(re, rep);  // 型の表記をそろえる（Python と同じ）
    t = t.replace(/(?<![A-Za-z0-9])N[oO]\.\s*[A-Za-z]{0,3}-?\d{3,}[A-Za-z]?(?![A-Za-z0-9])/g, " ");  // No.10131（以前は「NIKON D850」の「N D850」まで消していた）
    t = t.replace(/(\d)\s*[・･]\s*(\d)/g, "$1.$2");
    t = t.replace(/\b[fF]\s*\/\s*(\d)/g, "F$1");
    t = t.replace(/\b1\s*:\s*(\d(?:\.\d)?)\b/g, "F$1");
    t = t.replace(/\b(EF-S|EF|RF|FD|XF|FE)(\d+(?:-\d+)?\s*(?:mm|㎜))/gi, "$1 $2");  // 焦点距離が続くときだけ（Nikon FE2・FE10 は分けない）
    t = t.replace(/\b([fF]\d(?:\.\d)?(?:-\d(?:\.\d)?)?)([LGD])\b/g, "$1 $2");
    t = nikonAfFix(t);  // Nikon の AF-S の書き方（appraise.nikon_af_fix と同じ。2026-12-03）
    t = t.replace(/(?<![A-Za-z0-9\-])(PENTAX)\s+([AM])(?=\s+\d{2,3}(?:-\d{2,3})?\s*(?:mm|㎜))/gi, "$1 PENTAX-$2");  // Pentax A・M（appraise と同じ。2026-12-04）
    t = t.replace(/(?<![\d.-])(\d{2,3})-\s+(?=[fF]\d)/g, "$1mm ");  // 「EF 50- F1.2L」→ 50mm（appraise と同じ）
    t = t.replace(/[【】\[\]（）()「」『』★☆◆◇■□●○◎※!！?？/|｜,、。:：~〜♪#＃]+/g, " ");
    t = dropMountMakers(t);
    let brand = "";
    const allBrands = [];
    // いちばん前に書かれたメーカー名を頭に（appraise.title_to_query と同じ。2026-11-26 「CONTAX TVS …（T2キャノン…」が Canon になっていた）
    const firstAt = C.brandsJa.filter(([ja]) => t.includes(ja)).map(([ja, en]) => [t.indexOf(ja), en])
      .concat([...t.matchAll(/[A-Za-z0-9αµ][A-Za-z0-9αµ.\-+]*/g)].map((m) => [m.index, C.brandsEn[m[0].toLowerCase().replace(/^[.-]+|[.-]+$/g, "")]]).filter((x) => x[1]))
      .sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
    const firstMaker = (firstAt.find(([, en]) => en !== "Carl" && en !== "Zeiss") || [])[1] || "";
    for (const [ja, en] of C.brandsJa) {
      if (t.includes(ja)) { brand = brand || en; allBrands.push(en); t = t.split(ja).join(" \u0002 "); }  // \u0002 = メーカー名の位置
    }
    for (const [ja, en] of C.wordsJa) t = t.split(ja).join(` ${en} `);
    const tokens = [];
    const found = [...t.matchAll(/[A-Za-z0-9αµ][A-Za-z0-9αµ.\-+]*/g)];
    const brandAt = (t.includes("\u0002") ? [t.indexOf("\u0002")] : [])
      .concat(found.filter((m) => C.brandsEn[m[0].toLowerCase().replace(/^[.\-]+|[.\-]+$/g, "")]).map((m) => m.index).slice(0, 1));
    // メーカー名が無いタイトルは「先頭の語」だけを頭とみなす（appraise.py と同じ）
    const firstBrand = brandAt.length ? Math.min(...brandAt) : (found.length ? found[0].index + found[0][0].length : 0);
    const tokAt = {};
    for (const m of found) {
      const tok = m[0];
      const low = tok.toLowerCase().replace(/^[.\-]+|[.\-]+$/g, "");
      if (!(tok in tokAt)) tokAt[tok] = m.index;
      if (!low || NOISE.has(low)) continue;
      if (/^\d+$/.test(low) && ((low.length < 2 && maxTokens <= 7) || low.length >= 4)
        && !(low.length === 4 && tokens.length && KEEP4_AFTER.has(tokens[tokens.length - 1].toLowerCase()))) continue;  // COOLPIX 4500 の4桁は型番
      if (/^no\.?\d+$/.test(low)) continue;
      if (isStockCode(tok, m.index < firstBrand, m.index > 0 && t[m.index - 1] === "\u0001")) continue;  // 出品者の管理番号は検索語に入れない
      let line = low.replace(/^[a-z]\./, "");
      if (!C.lensLines[line] && line.includes("-")) line = line.slice(line.lastIndexOf("-") + 1);   // super-takumar・m-rokkor（appraise と同じ。2026-12-16）
      if (C.lensLines[line]) brand = brand || C.lensLines[line];
      if (C.brandsEn[low]) {
        brand = brand || C.brandsEn[low];
        allBrands.push(C.brandsEn[low]);
        if (C.brandsEn[low] !== "Carl" && low !== "lumix") continue;  // LUMIX はシリーズ名として残す
      }
      if (!tokens.some((x) => x.toLowerCase() === low)) tokens.push(tok);
    }
    if (firstMaker) brand = firstMaker;
    const makers = allBrands.filter((b) => C.lensMakers.includes(b.toLowerCase()));
    if (makers.length) brand = makers[0];
    // 社外レンズ（Rokinon・Viltrox など）は「キャノンマウント」のメーカーではなく、その社名を頭に（appraise.title_to_query と同じ）
    const tp = tokens.find((x) => THIRD.has(x.toLowerCase()) && !C.lensMakers.includes(x.toLowerCase()));
    // （社名がメーカー名より前にあるときだけ。「Canon AE-1 おまけレンズ付き TEFNON」のボディは Canon のまま）
    if (tp && !THIRD.has(brand.toLowerCase()) && !C.lensMakers.includes(brand.toLowerCase()) && (!brandAt.length || (tokAt[tp] || 0) < Math.min(...brandAt))) {
      if (brand && !allBrands.includes(brand)) allBrands.push(brand);
      brand = tp;
      tokens.splice(tokens.indexOf(tp), 1);
    }
    const toks = maxTokens <= 7 ? tokens.map((x) => (x === "nonAi" ? "Non-Ai" : x)) : tokens;
    const words = (brand ? [brand] : []).concat(toks);
    if (maxTokens > 7) { for (const b of new Set(allBrands)) if (b !== brand) words.push(b); return words.join(" "); }
    return words.slice(0, maxTokens).join(" ");
  }

  function mjuVariant(tokens) {  // Python の appraise.mju_variant と同じ
    if (!tokens.has("mju")) return "";
    const nums = [...tokens].filter((t) => /^(?:[6-9]0|1[0-9]0|1[0-9]5|105|115)(?:vf)?$/.test(t)).map((t) => t.replace(/vf$/, "")).sort();
    if (tokens.has("panorama")) nums.push("panorama");  // 「μ[mju:] ZOOM PANORAMA」と μ ZOOM（35-70）は別の型（2026-12-01）
    if (!nums.length && tokens.has("zoom")) nums.push("zoom");  // 数字の無い「μ-II ZOOM」は単焦点の μ-II と別物（appraise.mju_variant。2026-12-03）
    if ([...tokens].some((t) => t === "wide" || t.startsWith("wide-"))) nums.push("wide");  // μ Wide-E・μ-Wide は別の型（appraise.mju_variant。2026-12-17）
    return nums.join(",");
  }
  // 名前の近い別の機種（Python の appraise.model_variant と同じ。2026-12-01 XA1 に XA＋A11、α7 初代に α7 II、Sigma EX に Art の額が当たった）
  const GEN_NUM = { ii: 2, iii: 3, iv: 4, v: 5, mkii: 2, mkiii: 3, mkiv: 4, mk2: 2, mk3: 3, mk4: 4, mark2: 2, mark3: 3, mark4: 4, m2: 2, m3: 3, m4: 4, m5: 5 };
  const SIGMA_LINES = ["art", "contemporary", "sports"];
  const XA_RE = /^xa[1-4]?$/, SONY_A_RE = /^a([179])(r|s|c|cr)?(ii|iii|iv|v|m[2-5]|mk[2-5])?$/, ILCE_RE = /^ilce-?([179])(r|s|c|cr)?(?:m([2-5]))?$/;
  function sonyBody(tokens) {
    const codes = new Set();
    for (const t of tokens) { const m = ILCE_RE.exec(t); if (m) codes.add(`${m[1]}${m[2] || ""}-${m[3] || 1}`); }
    if (codes.size) return [...codes].sort().join(",");
    const gen = Math.max(1, ...[...tokens].filter((t) => t in GEN_NUM).map((t) => GEN_NUM[t]));
    for (const t of tokens) { const m = SONY_A_RE.exec(t); if (m) codes.add(`${m[1]}${m[2] || ""}-${m[3] ? GEN_NUM[m[3]] : gen}`); }
    if (tokens.has("alpha")) for (const t of tokens) if (["1", "7", "9"].includes(t)) codes.add(`${t}-${gen}`);
    return [...codes].sort().join(",");
  }
  // Olympus の Trip 35／35 SP／35 SPn／35 RC／35 DC（appraise.olympus35_line と同じ。2026-12-17）
  const OLY35_RE = /^(trip)?(35)?(spn|sp|rc|dc)?$/;
  function olympus35Line(tokens) {
    if (!tokens.has("olympus")) return "";
    const hit = new Set();
    for (const t of tokens) {
      const m = OLY35_RE.exec(t);
      if (!m || !(m[1] || m[3])) continue;
      const ctx = !!m[2] || tokens.has("35");
      if ((m[3] && !(m[1] || ctx)) || (!m[3] && !ctx)) continue;
      hit.add(m[3] || "trip");
    }
    const other = [...hit].filter((x) => x !== "trip");
    return (other.length ? other : [...hit]).sort().join(",");
  }
  function modelVariant(tokens) {
    const out = [];
    const o35 = olympus35Line(tokens);
    if (o35) out.push("oly35:" + o35);
    const xa = [...tokens].filter((t) => XA_RE.test(t)).sort();
    if (xa.length) out.push("xa:" + xa.join(","));
    if (!lensy(tokens) && (tokens.has("sony") || [...tokens].some((t) => ILCE_RE.test(t)))) {
      const sb = sonyBody(tokens);
      if (sb) out.push("sony:" + sb);
    }
    return out.join(" ");
  }
  // Sigma の系統は両方に書いてあって違うときだけ当てない（appraise.sigma_line・lines_conflict）
  const sigmaLine = (tokens) => (tokens.has("sigma") ? SIGMA_LINES.find((w) => tokens.has(w)) || ["ex", "dn"].find((w) => tokens.has(w)) || "" : "");
  // 名前の近い別の物（Python の appraise.near_model_conflict と同じ。2026-12-02 予約リスト: μ ZOOM PANORAMA・DELUXE、Tamron 172E と 272E、
  // TVS と TVS DIGITAL、60th Anniversary、Contarex 用、Minolta の M-Rokkor と MC、E マウントの相場と E の語の無い社外レンズ）
  const MJU_WORDS = ["panorama", "deluxe"], TAMRON_CODE_RE = /^\d{2,3}e$/, ANNIV_RE = /^(?:anniversary|\d{2,3}th)$/;
  const LENS_3RD = ["sigma", "tamron", "tokina", "samyang"], E_MOUNT = ["e", "e-mount", "fe"];
  function nearModelConflict(qt, rt) {
    const pick = (s, ws) => ws.filter((w) => s.has(w)).join(","), some = (s, f) => [...s].some(f);
    if ((qt.has("mju") || rt.has("mju")) && pick(qt, MJU_WORDS) !== pick(rt, MJU_WORDS)) return true;
    if (qt.has("tamron") && rt.has("tamron")) {
      const a = [...qt].filter((t) => TAMRON_CODE_RE.test(t)).sort().join(","), b = [...rt].filter((t) => TAMRON_CODE_RE.test(t)).sort().join(",");
      if (a && b && a !== b) return true;
    }
    if (qt.has("tvs") && rt.has("tvs") && qt.has("digital") !== rt.has("digital")) return true;
    if (some(qt, (t) => ANNIV_RE.test(t)) !== some(rt, (t) => ANNIV_RE.test(t))) return true;
    if (qt.has("contarex") !== rt.has("contarex")) return true;
    const rok = (s) => some(s, (t) => t.includes("rokkor")), mm = (s) => s.has("m-rokkor") || (s.has("m") && rok(s));
    if (qt.has("minolta") && rok(qt) && rok(rt) && mm(qt) !== mm(rt)) return true;
    if (LENS_3RD.some((w) => qt.has(w) && rt.has(w)) && E_MOUNT.some((w) => rt.has(w)) && !E_MOUNT.some((w) => qt.has(w))) return true;
    if (qt.has("ricoh") && rt.has("ricoh") && ricohGrKind(qt) !== ricohGrKind(rt)) return true;
    return false;
  }
  // Ricoh GR の型（appraise.ricoh_gr_kind と同じ。2026-12-04）: フィルムの GR1・GR1s・GR1v・GR21・GR10／L39 のレンズの GR／型番の無い GR を別物に
  const RICOH_GR_FILM = ["gr1", "gr1s", "gr1v", "gr21", "gr10"];
  function ricohGrKind(t) {
    for (const k of RICOH_GR_FILM) if (t.has(k)) return k;
    if (t.has("gr")) return (t.has("l39") || t.has("ltm") || t.has("l")) ? "lens" : "gr";
    return "";
  }
  // レンズの版・機能の語（Python の appraise.lens_variant_conflict と同じ。2026-12-03 ゼニガメの調べ）: 同じ焦点距離・F値でも別のレンズ
  // 片方にだけあれば当てない＝Canon EF・EF-S の STM、Canon EF 100mm F2.8 の USM（CANON_USM_BOTH。売れた記録で確かめた機種だけ）
  // 両方に書いてあって違うときだけ当てない＝Leica の DR と DR ではない版の語（Rigid・固定鏡胴・Collapsible・沈胴）、Leica のレンズの名前、Nikon の AF-S と AF-P・DX と FX・PC-E と PC、Fujifilm の XF と XC、
  // Pentax の DA★ と DA・FA★ と FA、Pentax の M42 と K、Canon の L39 と EF・FD など、Sigma の DN と HSM、Tamron の Di・Di II・Di III
  const LEICA_NAMES = new Set(["summar", "summicron", "summitar", "summarit", "summilux", "summaron", "elmar", "elmarit", "hektor", "noctilux", "angulon"]);
  const LEICA_NOT_R = new Set(["summaron", "summitar", "summar", "summarit", "noctilux", "hektor"]);  // R 用の型が無い名前（appraise.LEICA_NOT_R と同じ）
  const LEICA_KANA = { "ズマール": "summar", "ズミクロン": "summicron", "ズミタール": "summitar", "ズミター": "summitar", "ズマリット": "summarit",
    "ズミルックス": "summilux", "ズマロン": "summaron", "エルマー": "elmar", "エルマリート": "elmarit", "ヘクトール": "hektor",
    "ノクチルックス": "noctilux", "ノクティルックス": "noctilux", "テレエルマリート": "tele", "スーパーアンギュロン": "super-angulon", "デュアルレンジ": "dr",
    "タクマー": "takumar", "スーパータクマー": "super", "プラナー": "planar", "ゾナー": "sonnar", "ディスタゴン": "distagon", "ノクトン": "nokton" };   // appraise.LEICA_KANA と同じ（2026-12-09 Takumar・Zeiss を足した。2026-12-18 テレエルマリート＝Tele-Elmarit の tele）
  const TAMRON_RE = /tamron|タムロン/i, TAMRON_DI_RE = /(?<![A-Za-z0-9])Di[\s\-]*(III|II)(?![A-Za-z0-9])/gi;
  const PENTAX_STAR_RE = /(?<![A-Za-z])(DA|FA)\s*(?:[*★☆]|スター|star(?![a-z]))/gi;
  // レンズの世代の印（appraise.LENS_GEN_MARKS・LENS_GEN_GROUPS を consts.lensGen で受け取る。2026-12-03）
  const LG = C.lensGen || {}, LENS_GEN_RE = (LG.marks || []).map(([c, m, r]) => [new RegExp(c, "i"), m, new RegExp(r, "i")]);
  const LENS_GEN_GROUPS = LG.groups || [], LENS_GEN_DROP = LG.drop || {}, LENS_GEN_TOKENS = (LG.marks || []).map((x) => x[1]);
  const NIKON_AF_GEN = LG.afGen || [], NIKON_PRE_AI_RE = new RegExp("^(?:" + (LG.preAi || "(?!)") + ")$");
  const lensGenMarks = (nf) => LENS_GEN_RE.filter(([c, , r]) => c.test(nf) && r.test(nf)).map((x) => x[1]).sort();
  // ヤシカの二眼レフの型の印（appraise.YASHICA_TLR_MARKS。2026-12-19c）・レンズ一体のカメラ（appraise.FIXED_LENS_CAMS）
  const YASHICA_TLR = (C.yashicaTlr || []).map(([w, p]) => [w, new RegExp(p, "i")]), FIXED_LENS_CAMS = C.fixedLensCams || [];
  const MARK_TOKENS = ["di-ii", "di-iii", "da*", "fa*", "dr-not", "sony-a", "sony-e", "namedlate"].concat(LENS_GEN_TOKENS, YASHICA_TLR.map((x) => x[0]));
  // Sony のレンズの G Master と、A マウント・E マウントの印（appraise.SONY_MARKS と同じ式。2026-12-03）
  const SONY_MARKS = [
    ["gm", /(?<![A-Za-z0-9])G\s*-?\s*(?:Master(?![a-z])|マスター)|(?<![A-Za-z0-9])GM(?![A-Za-z0-9])|(?<![A-Za-z0-9])SEL\d+[A-Z0-9]*GM\d?(?![A-Za-z])/i],
    ["sony-a", /(?<![A-Za-z0-9])SAL\d|(?<![A-Za-z0-9])(?:SSM|SAM)(?![A-Za-z0-9])|(?<![A-Za-z0-9])A\s*-?\s*(?:マウント|mount(?![a-z]))|α\s*A(?![A-Za-z0-9])/i],
    ["sony-e", /(?<![A-Za-z0-9])SEL\d|(?<![A-Za-z0-9\-])(?:FE|OSS)(?![A-Za-z0-9])|(?<![A-Za-z0-9])F?E\s*-?\s*(?:マウント|mount(?![a-z]))/i],
  ];
  const LEICA_NOT_DR = ["rigid", "collapsible", "dr-not"], LEICA_NOT_DR_RE = /固定鏡[胴筒]|沈胴|沈鏡胴/;  // Summicron の DR ではない版の語（appraise.LEICA_NOT_DR）
  const PENTAX_K = ["k", "pk", "k-mount", "pentax-m", "pentax-a", "pentax-k", "pentax-f", "pentax-fa", "pentax-da", "da", "fa", "da*", "fa*"];
  const TAKUMAR_NOT_M42 = ["bayonet", "takumar-a", "takumar-f", "6x7"], CANON_LTM = ["l39", "ltm", "serenar"];
  // 2026-12-03 別物の記録を止める表（appraise の同じ名前の表を consts.gates で受け取る）: Canon の USM の有無で分ける機種・Tamron の VC・Sigma の Contemporary/Sports・社外レンズのマウント
  const G = C.gates || {};
  const CANON_USM_BOTH = G.usmBoth || [["EF", ["100mm", "f2.8"]]], USM_WORDS = ["usm", "ultrasonic"];
  const CANON_IS_MEANS_USM = G.isUsm || [];   // IS の型が全部 USM の機種（appraise.CANON_IS_MEANS_USM。2026-12-17）
  const CANON_IS_BOTH = G.isBoth || [], MINOLTA_D_BOTH = G.minoltaDBoth || [];  // IS の有無・Minolta AF の D の有無（appraise.CANON_IS_BOTH・MINOLTA_D_BOTH。2026-12-04）
  const TAMRON_VC_BOTH = G.vcBoth || [], SIGMA_CS_BOTH = G.sigmaCs || [], NIKON_NEW_NOT_D = G.nikonNewNotD || [];  // appraise.NIKON_NEW_NOT_D（2026-12-04）
  const MOUNT3_MAKERS = G.mount3Makers || [], MOUNT3_BRANDS = G.mount3Brands || [], MOUNT3_WORDS = G.mount3Words || {}, MOUNT3_E = G.mount3E || [];
  const MOUNT3_SKIP = new Set(MOUNT3_BRANDS.concat(Object.keys(MOUNT3_WORDS), ["for", "mount"]));   // appraise.MOUNT3_SKIP
  const mount3OneSided = (qt, rt) => MOUNT3_MAKERS.some((w) => qt.has(w) && rt.has(w)) && (mount3Of(qt).length > 0) !== (mount3Of(rt).length > 0);
  const specIn = (sp, qt, rt) => sp.every((w) => qt.has(w)) || sp.every((w) => rt.has(w));
  // 社外レンズの商品名に書かれたカメラのメーカー名＝マウント（appraise.mount3_of と同じ）
  function mount3Of(toks) {
    if (!(MOUNT3_MAKERS.some((w) => toks.has(w)) && lensy(toks))) return [];
    const out = new Set(MOUNT3_BRANDS.filter((w) => toks.has(w)));
    for (const t of toks) if (Object.prototype.hasOwnProperty.call(MOUNT3_WORDS, t)) out.add(MOUNT3_WORDS[t]);
    if (out.has("minolta") || (out.has("sony") && !MOUNT3_E.some((w) => toks.has(w)))) out.add("alpha");
    return [...out];
  }
  const nikonPreAi = (s) => lensy(s) && (s.has("auto") || s.has("g:nk-new") || [...s].some((t) => /^nikkor-[a-z]{1,2}$/.test(t)));  // Ai の前の Nikkor の銘（appraise._nikon_pre_ai）
  const NIKON_GROUPS = [["af-s", "af-p", "af-i"], ["dx", "fx"]], NIKON_PC_OLD = ["pc", "pc-nikkor", "pc-micro"];
  const SIGMA_AF_ERA = ["ex", "dc", "dg", "dn", "hsm", "os", "art", "contemporary", "sports"];
  const anyIn = (s, ws) => ws.some((w) => s.has(w)), pickIn = (s, ws) => ws.filter((w) => s.has(w));
  const differ = (a, b) => a.length > 0 && b.length > 0 && !a.some((x) => b.includes(x));  // 両方に書いてあって、同じ物が1つも無い
  const leicaNames = (ts) => [...new Set([...ts].flatMap((t) => t.split("-")).filter((p) => LEICA_NAMES.has(p)))];
  const leicaDr = (ts) => ts.has("dr") || ts.has("d.r") || (ts.has("dual") && ts.has("range"));
  const isPentax = (ts) => [...ts].some((t) => t === "pentax" || t.startsWith("pentax-"));
  const pentaxLine = (ts) => { const o = {}; for (const b of ["da", "fa"]) { if (ts.has(b + "*")) o[b] = b + "*"; else if (ts.has(b) || ts.has("pentax-" + b)) o[b] = b; } return o; };
  function pentaxMount(ts) {
    const tak = [...ts].some((t) => t.includes("takumar"));
    if (!isPentax(ts) && !tak) return [];
    const out = [];
    if (ts.has("m42") || (tak && !anyIn(ts, TAKUMAR_NOT_M42) && !formatOf(ts))) out.push("M42");
    if (anyIn(ts, PENTAX_K)) out.push("K");
    return out;
  }
  const tamronDi = (ts) => { const a = pickIn(ts, ["di-ii", "di-iii"]); return a.length ? a : pickIn(ts, ["di"]); };
  // II・III などの世代違い。Tamron の「Di II」「Di III」の II・III は世代ではない（appraise.generation_conflict）
  // Di III（ミラーレス用）は、出品の側（qt）に書いてあるときだけ。実績にだけ Di III があるときは今までどおり当てない
  function generationConflict(qt, rt) {
    const gq = [...qt].filter((t) => GENS.has(t)), gr = [...rt].filter((t) => GENS.has(t));
    const diff = gq.filter((t) => !rt.has(t)).concat(gr.filter((t) => !qt.has(t)));
    if (!diff.length) return false;
    const di = (g) => (g === "ii" && (qt.has("di-ii") || rt.has("di-ii"))) || (g === "iii" && qt.has("di-iii"));
    if (qt.has("tamron") && rt.has("tamron") && diff.every(di)) return false;
    return true;
  }
  function takumarLine(toks) {   // appraise.takumar_line と同じ
    if (!has(toks, (t) => t.includes("takumar"))) return "";
    if (has(toks, (t) => t === "smc" || t === "s-m-c" || t === "s.m.c" || t.includes("multi-coated") || t.startsWith("smc-")) || (toks.has("multi") && toks.has("coated"))) return "smc";
    if (has(toks, (t) => t === "super" || t.startsWith("super-"))) return "super";
    if (has(toks, (t) => t === "auto" || t.startsWith("auto-"))) return "auto";   // Auto-Takumar（2026-12-03 から無印と分ける）
    return "plain";
  }
  const hasSmc = (ts) => has(ts, (t) => t === "smc" || t.startsWith("smc-"));
  const smcOnly = (ts) => isPentax(ts) && !has(ts, (t) => t.includes("takumar")) && hasSmc(ts);   // appraise.smc_only
  const pentax67Line = (ts) => (!formatOf(ts).split(",").includes("67") ? "" : has(ts, (t) => t.includes("takumar")) ? "t" : hasSmc(ts) ? "p" : "");
  // レンズの世代の食い違い（appraise.lens_gen_conflict と同じ。"hard"／"soft"／""）
  function lensGenConflict(qt, rt) {
    if (!(lensy(qt) && lensy(rt))) return "";
    let out = "";
    for (const g of LENS_GEN_GROUPS) {
      if ((g.ctx.length && !(g.ctx.some((w) => qt.has(w)) && g.ctx.some((w) => rt.has(w)))) || g.skip.some((w) => qt.has(w) || rt.has(w))) continue;
      const a = g.marks.filter((w) => qt.has(w)), b = g.marks.filter((w) => rt.has(w));
      if (a.length && b.length) {
        if (!a.some((w) => b.includes(w))) return "hard";
      } else if ((a.length || b.length) && g.one) {
        if (g.one === "recsoft") { if (b.length) out = "soft"; continue; }   // appraise.lens_gen_conflict（2027-01-01 Pentax）
        if (g.one === "rec" && (g.alias || []).some((w) => qt.has(w))) continue;   // 出品に同じ意味の語（Zuiko の MC＝後期. appraise.lens_gen_conflict. 2026-12-19b）
        if (g.one === "hard" || (g.one === "rec" && b.length)) return "hard";
        out = "soft";
      }
    }
    const f67 = (ts) => formatOf(ts).split(",").includes("67");
    if ((isPentax(qt) || isPentax(rt)) && f67(qt) && f67(rt) && !!pentax67Line(qt) !== !!pentax67Line(rt)) out = "soft";
    if ((takumarLine(qt) === "smc" && smcOnly(rt)) || (takumarLine(rt) === "smc" && smcOnly(qt))) out = "soft";  // SMC Takumar と「SMC」だけの記録（appraise。2026-12-04）
    const lei = (ts) => ts.has("leica") || ts.has("leitz");
    if (lei(qt) && lei(rt)) {
      const lq = leicaMountOf(qt), lr = leicaMountOf(rt);
      if (lq.split(",").includes("R") && !lr) {
        if (leicaNames(rt).length) return "hard";
        out = "soft";
      } else if (lr.split(",").includes("R") && !lq) {
        if (leicaNames(qt).some((n) => LEICA_NOT_R.has(n))) return "hard";  // R 用の型が無い名前（Summaron など）の出品に R の記録（appraise.LEICA_NOT_R。2026-12-17）
        out = "soft";
      }
      else if (lq.split(",").includes("L39") && !lr) out = "soft";  // L39 の出品にマウントの無い記録（appraise.lens_gen_conflict。2026-12-04）
    }
    return out;
  }
  // Nikon のレンズの素の AF（AF・Ai AF・AF-D）と AF-S・AF-P・AF-I は別のレンズ（appraise.nikon_af_conflict と同じ。2026-12-03）
  const NIKON_AF_S = ["af-s", "af-p", "af-i"], NIKON_MF = ["ai", "ai-s", "aikai", "nonai"];
  function nikonAfConflict(qt, rt) {
    const nik = (s) => s.has("nikon") || s.has("nikkor");
    if (!(nik(qt) && nik(rt) && lensy(qt) && lensy(rt))) return false;
    const qs = anyIn(qt, NIKON_AF_S), rs = anyIn(rt, NIKON_AF_S);
    if ((qs && !rs && rt.has("af")) || (rs && !qs && qt.has("af"))) return true;
    // マニュアルの Ai・Ai-S と AF-S・AF-P・AF-I も別（appraise.nikon_af_conflict と同じ。2026-12-04）
    const mf = (s) => anyIn(s, NIKON_MF) && !s.has("af") && !anyIn(s, NIKON_AF_S);
    if ((mf(qt) && rs) || (mf(rt) && qs)) return true;
    // E タイプ（E・FL）と G タイプは別（appraise.nikon_af_conflict と同じ。2026-12-06）
    const ek = (s) => s.has("e") || s.has("fl");
    return (ek(qt) && rt.has("g") && !ek(rt)) || (ek(rt) && qt.has("g") && !ek(qt));
  }
  const takumarOf = (ts) => [...ts].some((t) => t.split("-").includes("takumar"));
  const takumarConflict = (qt, rt) => [[qt, rt], [rt, qt]].some(([a, b]) => takumarOf(a) && !takumarOf(b) && [...b].some((t) => t.startsWith("pentax-")));   // appraise.takumar_conflict
  const minoltaGConflict = (qt, rt) => ["minolta", "af"].every((w) => qt.has(w) && rt.has(w))
    && ((qt.has("kyu") && rt.has("g") && !qt.has("g")) || (rt.has("kyu") && qt.has("g") && !rt.has("g")));   // appraise.minolta_g_conflict
  function lensVariantConflict(qt, rt) {
    const qn = leicaNames(qt), rn = leicaNames(rt);
    if (differ(qn, rn)) return true;
    if (takumarConflict(qt, rt) || minoltaGConflict(qt, rt)) return true;
    if (differ([...lensNamesOf(qt)], [...lensNamesOf(rt)])) return true;   // 両方に型の名前があって違う（appraise.lens_variant_conflict。2026-12-09）
    const tele = (ts) => ts.has("tele") || [...ts].some((t) => t.startsWith("tele-elmarit"));   // appraise._tele と同じ（2026-12-18 Tele-Elmarit-M も）
    if (qn.includes("elmarit") && rn.includes("elmarit") && tele(qt) !== tele(rt)) return true;   // Tele-Elmarit と Elmarit
    { const cr = ["collapsible", "rigid"], a = cr.filter((w) => qt.has(w)), b = cr.filter((w) => rt.has(w));   // 沈胴と固定鏡胴（2026-12-10。appraise.lens_variant_conflict）
      if ((qt.has("leica") || qt.has("leitz") || rt.has("leica") || rt.has("leitz")) && a.length && b.length && !a.some((w) => b.includes(w))) return true; }
    const dq = leicaDr(qt), dr = leicaDr(rt);
    if (dq !== dr) {
      const [dside, dnames, oside] = dq ? [qt, qn, rt] : [rt, rn, qt];  // 片方に DR があるだけでは分けない（もう片方に DR ではない版の語があるときだけ）
      if (anyIn(oside, LEICA_NOT_DR) && (dnames.includes("summicron") || dside.has("leica") || dside.has("leitz"))) return true;
    }
    const both = (w) => qt.has(w) && rt.has(w), either = (w) => qt.has(w) || rt.has(w);
    if (both("canon")) {
      const mq = mountOf(qt).split(",").filter(Boolean), mr = mountOf(rt).split(",").filter(Boolean), mu = mq.concat(mr);
      if ((mu.includes("EF") || mu.includes("EF-S")) && !either("eos") && !either("kiss")) {  // ボディ付き（レンズキット）は見ない
        if (qt.has("stm") !== rt.has("stm")) return true;  // STM は片方にだけあれば当てない（STM と USM の食い違いもここで分かれる）
        if (CANON_USM_BOTH.some(([m, sp]) => {   // 公式で USM 付きと無しの両方がある機種だけ（appraise.CANON_USM_BOTH。2026-12-17 に15機種）
          if (!mu.includes(m) || !specIn(sp, qt, rt)) return false;
          const isUsm = CANON_IS_MEANS_USM.some(([m2, sp2]) => m2 === m && sp2.join(" ") === sp.join(" "));
          const usm = (t) => anyIn(t, USM_WORDS) || (isUsm && t.has("is"));
          return usm(qt) !== usm(rt);
        })) return true;
      }
      // IS の有無は、名指しの機種（70-200mm）だけ EOS の語があっても見る（appraise.lens_variant_conflict。2026-12-04）
      if (qt.has("is") !== rt.has("is") && CANON_IS_BOTH.some(([m, sp]) => mu.includes(m) && specIn(sp, qt, rt))) return true;
      // STM と USM が両方に書いてあって違えば、EOS・Kiss の語があっても当てない（appraise.lens_variant_conflict。2026-12-03）
      if ((mu.includes("EF") || mu.includes("EF-S") || mu.includes("EF-M"))
          && ((qt.has("stm") && anyIn(rt, USM_WORDS) && !rt.has("stm")) || (rt.has("stm") && anyIn(qt, USM_WORDS) && !qt.has("stm")))) return true;
      const lq = anyIn(qt, CANON_LTM), lr = anyIn(rt, CANON_LTM);
      if ((lq && !lr && mr.length) || (lr && !lq && mq.length)) return true;
    }
    const nik = (s) => s.has("nikon") || s.has("nikkor");
    if (nik(qt) && nik(rt)) {
      if (NIKON_GROUPS.some((g) => differ(pickIn(qt, g), pickIn(rt, g))) || nikonAfConflict(qt, rt)) return true;
      for (const [a, b] of [[qt, rt], [rt, qt]]) {  // New（D の前の型）と D（appraise.NIKON_NEW_NOT_D。名指しの機種だけ）
        if (a.has("new") && !a.has("d") && b.has("d") && (a.has("af") || b.has("af")) && NIKON_NEW_NOT_D.some((sp) => sp.every((w) => a.has(w) && b.has(w)))) return true;
      }
      const pc = (s) => (s.has("pc-e") ? "e" : anyIn(s, NIKON_PC_OLD) ? "old" : "");
      if (pc(qt) && pc(rt) && pc(qt) !== pc(rt)) return true;
      // Ai の前の銘（Auto・NIKKOR-S など）で世代の語が無い物と、純正の Ai・Ai-S は別のレンズ（appraise.lens_variant_conflict。2026-12-03）
      for (const [a, b] of [[qt, rt], [rt, qt]]) {
        if (nikonPreAi(a) && !anyIn(a, NIKON_GEN) && (b.has("ai") || b.has("ai-s")) && !b.has("aikai") && !nikonPreAi(b)) return true;
      }
    }
    { const tq = takumarLine(qt), tr = takumarLine(rt); if (tq && tr && tq !== tr) return true;   // Super-Takumar／SMC Takumar／Auto-Takumar／無印（appraise.takumar_line）
      const old = ["super", "auto", "plain"];   // 「SMC」とだけ書いた記録と、SMC ではない Takumar も別の世代（appraise.smc_only）
      if ((old.includes(tq) && smcOnly(rt)) || (old.includes(tr) && smcOnly(qt))) return true; }
    const fuji = (s) => anyIn(s, ["fujifilm", "fuji", "fujinon"]);
    if (fuji(qt) && fuji(rt) && differ(pickIn(qt, ["xf", "xc"]), pickIn(rt, ["xf", "xc"]))) return true;
    if (isPentax(qt) && isPentax(rt)) {
      const pl = pentaxLine(qt), rl = pentaxLine(rt);
      if (Object.keys(pl).some((b) => rl[b] && pl[b] !== rl[b])) return true;
    }
    if (differ(pentaxMount(qt), pentaxMount(rt))) return true;
    if (both("sigma")) {
      const sq = pickIn(qt, ["dn", "hsm"]), sr = pickIn(rt, ["dn", "hsm"]);
      if (sq.length === 1 && sr.length === 1 && sq[0] !== sr[0]) return true;
    }
    if (both("tamron") && differ(tamronDi(qt), tamronDi(rt))) return true;
    if (differ(pickIn(qt, ["sony-a", "sony-e"]), pickIn(rt, ["sony-a", "sony-e"]))) return true;  // Sony の A マウントの印と E マウントの印（appraise.SONY_MOUNT_MARKS）
    if (both("minolta") && both("af") && qt.has("d") !== rt.has("d") && MINOLTA_D_BOTH.some((sp) => specIn(sp, qt, rt))) return true;  // 旧と D（appraise.MINOLTA_D_BOTH）
    if (both("tamron") && qt.has("vc") !== rt.has("vc") && TAMRON_VC_BOTH.some((sp) => specIn(sp, qt, rt))) return true;  // VC 付きと VC 無し（appraise.TAMRON_VC_BOTH）
    return formatConflict(qt, rt);
  }
  // 撮像の大きさの語（APS-C 用・フルサイズ用. 2026-12-17）. appraise.format_conflict と同じ
  const NIKON_DX_BOTH = G.nikonDxBoth || [], SIGMA_FMT_BOTH = G.sigmaFmtBoth || [];
  function formatConflict(qt, rt) {
    const both = (w) => qt.has(w) && rt.has(w);
    if (both("tokina") && differ(pickIn(qt, ["dx", "fx"]), pickIn(rt, ["dx", "fx"]))) return true;
    if (both("sigma")) {
      if (differ(pickIn(qt, ["dc", "dg"]), pickIn(rt, ["dc", "dg"]))) return true;
      if (qt.has("dc") !== rt.has("dc") && SIGMA_FMT_BOTH.some((sp) => specIn(sp, qt, rt))) return true;
    }
    const nk = (t) => t.has("nikon") || t.has("nikkor");
    if (nk(qt) && nk(rt) && lensy(qt) && lensy(rt)) {
      for (const [sp, fx] of NIKON_DX_BOTH) {
        if (!specIn(sp, qt, rt)) continue;
        const fmt = (t) => (t.has("dx") ? "dx" : fx.some((w) => t.has(w)) ? "fx" : "");
        if (fmt(qt) !== fmt(rt)) return true;
      }
    }
    return false;
  }
  function linesConflict(qt, rt) {
    if (modelVariant(qt) !== modelVariant(rt) || nearModelConflict(qt, rt) || lensVariantConflict(qt, rt)) return true;
    if (bodyTypeConflict(qt, rt) === "hard") return true;   // ボディの型違い（appraise.BODY_TYPES）
    const ql = sigmaLine(qt), rl = sigmaLine(rt);
    return !!(ql && rl && ql !== rl);
  }
  const L39_WORD_RE = new RegExp(C.l39Word || "(?!)", "i"), L_DIGITAL_RE = new RegExp(C.lDigital || "(?!)", "i");
  const nikonAutoF = (t) => t.has("auto") && t.has("nikon") && has(t, (x) => NIKON_PRE_AI_RE.test(x) || ["n.c", "s.c", "h.c", "p.c", "o.c", "q.c"].includes(x));   // appraise.nikon_auto_f（2026-12-27）
  function tokensOf(s) {
    s = String(s || "").replace(/(?<![A-Za-z0-9])non[\s\-]*ttl(?![A-Za-z0-9])/gi, "nonttl");  // 「Non TTL」は M6 TTL の TTL ではない（appraise._tokens。2026-12-15）
    s = s.replace(/\bexc?(?=\s*\+)/gi, " ");  // 状態の「EX+」は Sigma の EX と読まない（appraise._tokens）
    let q = titleToQuery(s, 20, true).normalize("NFKC").toLowerCase();
    q = q.replace(/(?<![a-z\d.])(\d+(?:\.\d+)?)\s*mm(?![a-z])/g, "$1mm").replace(/\bf\s*\/\s*(\d)/g, "f$1").replace(/[()\[\]+&]/g, " ");
    q = q.replace(/\bcolor\s+heliar\b/g, "color-heliar");   // 書き方の揺れ（appraise._tokens。2026-12-27）
    q = q.replace(/\b(\d{2,3})vf\b/g, "$1 vf");   // 同（2026-12-29 μ II「170 VF」）
    const out = new Set();
    for (let t of q.split(/[\s/,]+/)) {
      t = t.replace(/^[.\-]+|[.\-]+$/g, "");
      if (!t || NOISE.has(t) || t === "body" || t === "lens" || t === "本体") continue;
      if (/^\d{1,2}\.\d$/.test(t)) t = "f" + t;
      if (/^f\d{1,2}\.0$/.test(t)) t = t.slice(0, -2);  // f2.0 → f2（appraise._tokens。2026-12-17）
      const cm = t.match(/^(\d{1,2}(?:\.\d)?)cm$/);
      if (cm) t = `${Math.round(parseFloat(cm[1]) * 10)}mm`;  // 5cm → 50mm（appraise._tokens と同じ。2026-12-04）
      if (t === "ais" || t === "ai-s") t = "ai-s";
      if (/^α\d/.test(t)) t = "a" + t.slice(1);  // Sony の α7 と a7 は同じ（appraise._tokens）
      if (t === "contemporay") t = "contemporary";  // Sigma の Contemporary の書き間違い（appraise._tokens）
      if (t === "titan") t = "titanium";  // Titan と Titanium は同じ語（appraise._tokens。2026-12-03）
      const om = /^om(\d{1,2}n?)$/.exec(t);
      if (om) t = "om-" + om[1];  // 「OM1」と「OM-1」は同じ（appraise._tokens。2026-12-27）
      if (t === "nikkor-nc") { out.add("nikkor"); out.add("n.c"); }  // NIKKOR-NC は NIKKOR-N.C（appraise._tokens。2026-12-27）
      out.add(t);
      const m = /^([a-z]+)-(?:\d+[a-z]?|[a-z]{1,2})$/.exec(t);  // Jupiter-12 → jupiter、Topcor-S → topcor も（Python の _tokens と同じ）
      if (m && THIRD.has(m[1])) out.add(m[1]);
    }
    for (const [kana, word] of Object.entries(C.sovietKana || {})) if (String(s).includes(kana)) out.add(word);  // カタカナの旧ソ連製（Python の SOVIET_KANA と同じ）
    // カタカナの Leica のレンズの名前・DR、Pentax の DA★・FA★、Tamron の Di II・Di III の印（appraise._tokens と同じ。2026-12-03）
    const nf = String(s).normalize("NFKC");
    for (const [kana, word] of Object.entries(LEICA_KANA)) if (nf.includes(kana)) out.add(word);
    if (!out.has("nikon") && ((out.has("nippon") && out.has("kogaku")) || has(out, (t) => t === "nikkor" || t.startsWith("nikkor-")))) out.add("nikon");   // appraise._tokens（2026-12-21）
    if (out.has("l") && L39_WORD_RE.test(nf) && !L_DIGITAL_RE.test(nf)) { out.delete("l"); out.add("l39"); }   // 「ライカLマウント」は L39（appraise._tokens。2026-12-21）
    if (/セルフタイマー\s*(?:付|つき|有|あり)/.test(nf)) { out.add("self"); out.add("timer"); }   // appraise.SELF_TIMER_JA_RE（2026-12-27）
    if (/(?<![新])旧(?!\s*(?:ロゴ|箱|パッケージ))/.test(nf)) out.add("kyu");   // appraise._tokens と同じ（minoltaGConflict が見る）
    for (const m of nf.matchAll(PENTAX_STAR_RE)) out.add(m[1].toLowerCase() + "*");
    if (LEICA_NOT_DR_RE.test(nf)) { out.add("dr-not"); if (/沈胴|沈鏡胴/.test(nf)) out.add("collapsible"); if (/固定鏡[胴筒]/.test(nf)) out.add("rigid"); }   // 沈胴と固定鏡胴は別の型（2026-12-10）
    if (TAMRON_RE.test(nf)) for (const m of nf.matchAll(TAMRON_DI_RE)) out.add("di-" + m[1].toLowerCase());
    // Nikon のチタン（F3/T・F2 Titan・FM2/T）は「チタン」と書いた物と型の字で書いた物を同じ語の組にそろえる（appraise._tokens。2026-12-03）
    for (const base of ["f3", "f2", "fm2"]) {
      if (out.has(base) && (out.has(base + "t") || (out.has("titanium") && !(base === "f2" && lensy(out))))) { out.add(base + "t"); out.add("titanium"); }
    }
    if (out.has("sony") && lensy(out)) for (const [w, rx] of SONY_MARKS) if (rx.test(nf)) out.add(w);  // appraise._tokens と同じ（2026-12-03）
    // レンズの世代の印（appraise._tokens と同じ。2026-12-03）。レンズ（焦点距離の語がある物）だけ
    if (lensy(out)) {
      for (const mk of lensGenMarks(nf)) { out.add(mk); for (const w of (LENS_GEN_DROP[mk] || [])) out.delete(w); }
      if (out.has("g:mm-rb") && out.has("rb")) out.add("rb67");
      if (out.has("g:mm-rz") && out.has("rz")) out.add("rz67");
      if (out.has("g:mm-m") && out.has("mamiya")) out.add("645");   // appraise._tokens と同じ（2026-12-21）
      // Ai の前の銘（Auto・NIKKOR-S・New Nikkor）に「Ai」とだけ書いてあれば Ai改
      if (out.has("ai") && !out.has("aikai") && !NIKON_AF_GEN.some((w) => out.has(w)) && !out.has("ai-s") && !out.has("nonai")
          && has(out, (t) => t === "nikon" || t === "nikkor" || t.startsWith("nikkor-"))
          && (out.has("auto") || out.has("g:nk-new") || has(out, (t) => NIKON_PRE_AI_RE.test(t)))) { out.delete("ai"); out.add("aikai"); }
    }
    if (lensy(out)) {  // カタカナの社外レンズの会社・Komuranon は、レンズの出品の時だけ（Python の THIRD_KANA・THIRD_ALIAS と同じ）
      for (const t of [...out]) if (C.thirdAlias && C.thirdAlias[t]) out.add(C.thirdAlias[t]);
      for (const [kana, word] of Object.entries(C.thirdKana || {})) {
        const skip = (C.thirdKanaSkip || {})[word];
        if (String(s).includes(kana) && !(skip && new RegExp(skip, "i").test(String(s)))) out.add(word);
      }
      for (const [pat, word] of Object.entries(C.thirdNames || {})) if (new RegExp(pat, "i").test(nf)) out.add(word);  // Python の THIRD_NAMES と同じ
    }
    if (has(out, (t) => t.startsWith("pentax-"))) out.add("pentax");  // つないだ PENTAX-A・PENTAX-M にもメーカーの語（appraise._tokens。2026-12-04）
    if (/yashica|ヤシカ/i.test(nf)) for (const [w, rx] of YASHICA_TLR) if (rx.test(nf)) out.add(w);   // ヤシカの二眼レフの型の印（appraise._tokens。2026-12-19c）
    return out;
  }
  // ボディの型違い（appraise.BODY_TYPES・body_type_conflict と同じ。表は consts.bodyTypes。2026-12-03）
  const BODY_TYPES = C.bodyTypes || [], TYPE_NOTE = C.typeNote || "";
  const bodyRowOn = (g, toks) => g.base.some((b) => toks.has(b)) && !(g.body && lensy(toks));
  // 型の語の無い出品で、別の型を当てない系統（strict。Canon F-1）か（appraise.strict_unclear）
  const strictUnclear = (tk) => BODY_TYPES.some((g) => g.strict && bodyRowOn(g, tk) && g.brands.some((b) => tk.has(b))
    && !(g.sure || Object.keys(g.soft)).concat(Object.keys(g.hard), g.plain).some((w) => tk.has(w)));   // sure: 名前で型が決まる語（New・F-1N）
  function bodyTypeConflict(qt, rt) {
    let out = "";
    const pick = (toks, d) => Object.keys(d).filter((k) => toks.has(k)).sort().join("|");
    for (const g of BODY_TYPES) {
      if (!(bodyRowOn(g, qt) && bodyRowOn(g, rt) && g.brands.some((b) => qt.has(b) || rt.has(b)))) continue;
      if (pick(qt, g.hard) !== pick(rt, g.hard)) return "hard";
      const std = (g.soft_std || []).some((w) => qt.has(w) && rt.has(w));   // F3P・F3/T どうしは HP を見ない（appraise.body_type_conflict。2026-12-27）
      const sq = std ? "" : pick(qt, g.soft), sr = std ? "" : pick(rt, g.soft);
      if (sq !== sr) {
        if (sq || g.plain.some((w) => qt.has(w)) || g.strict) return "hard";   // strict（Canon F-1）は型の無い出品にも別の型を当てない（appraise.body_type_conflict）
        out = "soft";
      }
      const wq = pick(qt, g.weak), wr = pick(rt, g.weak);
      if (wq && wr && wq !== wr) return "hard";
      const loose = g.loose || [];   // 出品にどちらも無い時だけ soft（F2 の Photomic・アイレベル。appraise.body_type_conflict）
      if (loose.some((w) => rt.has(w)) && !loose.some((w) => qt.has(w)) && !sq) out = "soft";
    }
    // レンズの書き忘れのある型（Nikon の Ai改・Minolta AF 85mm F1.4 の G。appraise.body_type_conflict と同じ）
    // Sigma の Contemporary と Sports の両方がある機種（appraise.SIGMA_CS_BOTH）も同じ扱い
    const sig = qt.has("sigma") && rt.has("sigma") && SIGMA_CS_BOTH.some((sp) => specIn(sp, qt, rt));
    const drOn = qt.has("summicron") && rt.has("summicron");   // Leica Summicron の DR（appraise.body_type_conflict。2026-12-09）
    for (const [on, word] of [[nikonLens(qt) || nikonLens(rt), "aikai"], [minoltaGLens(qt) && minoltaGLens(rt), "g"], [sig, "contemporary"], [sig, "sports"], [drOn, "dr"]]) {
      if (on && qt.has(word) !== rt.has(word)) {
        if (qt.has(word)) { if (word === "dr") continue; return "hard"; }
        out = "soft";
      }
    }
    // Sony の G Master: 片方にだけ GM がある時、GM の無い側に別物と分かる語があれば当てない. 無ければ soft（appraise.body_type_conflict。2026-12-03）
    if (qt.has("sony") && rt.has("sony") && qt.has("gm") !== rt.has("gm")) {
      if (SONY_NOT_GM.some((w) => (qt.has("gm") ? rt : qt).has(w))) return "hard";
      out = "soft";
    }
    // 社外レンズのマウント: 両方に書いてあって違えば当てない. 片方にしか書いていなければ soft（appraise.body_type_conflict。2026-12-03）
    if (MOUNT3_MAKERS.some((w) => qt.has(w) && rt.has(w))) {
      const mq = mount3Of(qt), mr = mount3Of(rt);
      if (differ(mq, mr)) return "hard";
      if ((mq.length > 0) !== (mr.length > 0)) out = "soft";
    }
    // レンズの世代（appraise.lens_gen_conflict）
    for (const g of C.variantGroups || []) {  // 型の表の soft_one（appraise.body_type_conflict と同じ。2026-12-04）
      const vs = Object.keys(g.vars);
      if (g.soft_one && g.ctx.some((c) => qt.has(c) || rt.has(c)) && !vs.some((v) => qt.has(v)) && vs.some((v) => rt.has(v))) out = "soft";
      else if (g.soft_both && g.ctx.some((c) => qt.has(c) || rt.has(c)) && vs.some((v) => qt.has(v)) && !vs.some((v) => rt.has(v))) out = "soft";  // 出品にだけ型の語（2026-12-15）
    }
    const cx = contaxSystemSoft(qt, rt);   // Contax の G と C/Y（appraise.contax_system_soft。2026-12-20）
    if (cx === "hard") return "hard";
    if (cx) out = "soft";
    // Nikon AF 28mm F2.8 の New と D: 出品にどちらも無ければ型違いの記録（appraise.body_type_conflict と同じ。2026-12-05）
    if ((qt.has("nikon") || qt.has("nikkor")) && (qt.has("af") || rt.has("af")) && !qt.has("new") && !qt.has("d") && (rt.has("new") || rt.has("d"))
        && NIKON_NEW_NOT_D.some((sp) => sp.every((w) => qt.has(w) && rt.has(w)))) out = "soft";
    // Pentax の 6x7 と 67 のボディ（appraise.body_type_conflict と同じ。2026-12-06）
    if (qt.has("pentax") && rt.has("pentax") && !lensy(qt) && !lensy(rt)) {
      const pq = ["6x7", "67"].filter((w) => qt.has(w)), pr = ["6x7", "67"].filter((w) => rt.has(w));
      if (pq.length === 1 && pr.length === 1 && pq[0] !== pr[0]) return "hard";
      if (pq.length && pr.length && pq.join() !== pr.join()) out = "soft";
    }
    const lg = lensGenConflict(qt, rt);
    if (lg === "hard") return "hard";
    return lg || out;
  }
  const SOFT_TOKENS = new Set(BODY_TYPES.flatMap((g) => Object.keys(g.soft)).concat(["aikai", "g", "contemporary", "sports", "gm", "master"]));
  const SONY_NOT_GM = ["za", "sony-a", "ssm", "sam", "g"];   // appraise.SONY_NOT_GM
  const WEAK_TOKENS = new Set(BODY_TYPES.flatMap((g) => Object.keys(g.weak)));  // 両方に書いてあって違う時だけ当てない語は、そろうこと・重なりの割合に数えない（appraise.WEAK_TOKENS）
  const MINOLTA_G_BOTH = [["85mm", "f1.4"]], NIKON_GEN = ["ai", "ai-s", "aikai", "nonai", "af", "af-s", "af-p", "af-i", "z", "dx"];
  const nikonLens = (s) => lensy(s) && has(s, (t) => t === "nikon" || t === "nikkor" || t.startsWith("nikkor-"));
  const minoltaGLens = (s) => s.has("minolta") && s.has("af") && MINOLTA_G_BOTH.some((sp) => sp.every((w) => s.has(w)));
  function bodyTypeWords(toks) {   // appraise.body_type_words と同じ
    const drop = new Set(), labels = [];
    for (const g of BODY_TYPES) {
      if (!(bodyRowOn(g, toks) && g.brands.some((b) => toks.has(b)))) continue;
      for (const kind of ["hard", "soft", "weak"]) for (const [tok, label] of Object.entries(g[kind])) if (toks.has(tok) && label) { drop.add(tok); labels.push(label); }
    }
    return [drop, labels];
  }
  // 商品名で型が決まらない出品か（appraise.type_unclear と同じ。印を出すだけで、判定・上限額・並びは変えない）
  // 当たった記録（型違いの記録ではない）が全部、Ai の前の銘で世代の語の無い Nikkor か（appraise._same_pre_ai と同じ。同じ銘の記録が当たっていれば印は付けない）
  function samePreAi(refs) {
    if (!refs || !refs.length || refs.soft) return false;
    return refs.every((r) => { const rt = new Set([...(r.tokens || []), ...tokensOf(r.title || "")]); return nikonPreAi(rt) && !NIKON_GEN.some((w) => rt.has(w)); });
  }
  function typeUnclear(title, refs) {
    const tk = tokensOf(title || "");
    if (detectFlags(title || "").includes("付属品のみ?")) return false;
    if (BODY_TYPES.some((g) => Object.keys(g.soft).length && !g.quiet && bodyRowOn(g, tk) && g.brands.some((b) => tk.has(b))
      && !Object.keys(g.soft).concat(Object.keys(g.hard), g.plain).some((w) => tk.has(w)))) return true;
    if (nikonLens(tk) && !NIKON_GEN.some((w) => tk.has(w)) && (tk.has("auto") || has(tk, (t) => /^nikkor-[a-z]{1,2}$/.test(t))) && !samePreAi(refs)) return true;
    if (minoltaGLens(tk) && !tk.has("g")) return true;
    return twinModels(title || "", tk);
  }
  // 別の型の記録だけを当てた行（refs.soft）で、当てた先頭の記録の型の名前（appraise.type_ref_name と同じ。「F3 HP」「F2AS」「New FM2」「Ai改」。取れなければ ""）
  const TYPE_REF_TAIL = C.typeRefTail || "", LOOSE_LABEL = { photomic: "Photomic", eyelevel: "Eye Level" };
  function typeRefName(title, refs) {
    if (!refs || !refs.length || !refs.soft) return "";
    const qt = tokensOf(title || ""), r = refs[0], rt = r.tset || new Set(r.tokens || tokensOf(r.title || ""));
    for (const g of BODY_TYPES) {
      if (!(bodyRowOn(g, qt) && bodyRowOn(g, rt) && g.brands.some((b) => qt.has(b) || rt.has(b)))) continue;
      const base = g.base.find((b) => rt.has(b)), name = base.toUpperCase();
      for (const [tok, label] of Object.entries(g.soft)) {
        if (rt.has(tok) && !qt.has(tok) && label) return label === "New" ? "New " + name : tok.startsWith(base) ? name + label : name + " " + label;
      }
      for (const tok of g.loose || []) if (rt.has(tok) && !qt.has(tok)) return name + " " + (LOOSE_LABEL[tok] || tok);
    }
    if (nikonLens(rt) && rt.has("aikai") && !qt.has("aikai")) return "Ai改";
    if (minoltaGLens(rt) && rt.has("g") && !qt.has("g")) return MINOLTA_G_BOTH[0].join(" ").replace("f", "F") + " G";
    return "";
  }
  // 印の言葉（appraise.type_note_text と同じ）: 別の型の記録だけを当てた行は「…・F3 HP の記録の額」
  function typeNoteText(title, refs) {
    const name = typeRefName(title, refs);
    return TYPE_NOTE + (name ? "・" + name + TYPE_REF_TAIL : "");
  }
  // 出品の色と違う色の記録だけが根拠の行（appraise.title_colors・color_off と同じ。2026-12-23 ゼニガメ・サトシ: 印と「確認不要」から外すだけ）
  const COLOR_RES = (C.colorMarks || []).map(([n, p]) => [n, new RegExp("(?<![a-z])(?:" + p + ")(?![a-z])", "i")]);
  const COLOR_SKIP_RE = new RegExp(C.colorSkip || "(?!)", "gi"), COLOR_NOTE = C.colorNote || "";
  function titleColors(title) {
    const t = String(title || "").normalize("NFKC").replace(COLOR_SKIP_RE, " ");
    return new Set(COLOR_RES.filter(([, rx]) => rx.test(t)).map(([n]) => n));
  }
  function colorOff(title, refs) {
    if (!refs || !refs.length || isMemo(refs[0])) return "";
    const q = titleColors(title);
    if (!q.size) return "";
    const rc = refs.map((r) => titleColors(`${r.title || ""} ${r.source || ""}`));   // 名前と source（頒布会の状態の欄）. 2026-12-27 X100V
    const all = () => [...new Set(rc.flatMap((c) => [...c]))].sort().join("/");
    if (rc.some((c) => [...c].some((x) => q.has(x)))) return "";
    if (rc.every((c) => c.size)) return all();
    if (q.has("black") && rc.some((c) => c.size)) return all();   // 黒の出品に黒の記録が無く、黒でない色の記録がある（色なしの記録があっても）
    return "";
  }
  // 色の書いていない出品に、色の分かれる型の色つきの記録だけ（appraise.color_unstated と同じ。2026-12-31 受け皿・オーロラ: 印と「確認不要」から外すだけ）
  const COLOR_SPLIT_RE = new RegExp(C.colorSplit || "(?!)", "i"), COLOR_SPLIT_NOT_RE = new RegExp(C.colorSplitNot || "(?!)", "i"), COLOR_UNSTATED_NOTE = C.colorUnstatedNote || "";
  function colorUnstated(title, refs) {
    if (!refs || !refs.length || isMemo(refs[0]) || titleColors(title).size) return "";
    const rc = [];
    for (const r of refs) {
      const c = titleColors(`${r.title || ""} ${r.source || ""}`), n = String(r.title || "").normalize("NFKC");
      if (!c.size || !COLOR_SPLIT_RE.test(n) || COLOR_SPLIT_NOT_RE.test(n)) return "";
      rc.push(c);
    }
    return [...new Set(rc.flatMap((c) => [...c]))].sort().join("/");
  }
  // ジャンク・動作未確認の出品に動作品の記録だけを当てた行（appraise.junk_off と同じ。2026-12-25 オーロラ・入札の関所: 印と「確認不要」から外すだけ）
  const JUNK_UNSURE_RE = new RegExp(C.junkUnsure || "(?!)", "i"), JUNK_NOTE = C.junkNote || "";
  const UNTESTED_WORD_RE = /^(?:動作未確認|動作確認(?:が|は)?(?:でき|出来)て(?:いません|いない|おりません))$/;   // appraise.UNTESTED_RE
  function junkOff(title, refs, hits, untested) {   // hits は説明文の語（state.desc）. untested は Mac の印（appraise の説明文の動作未確認）
    if (!refs || !refs.length || isMemo(refs[0])) return false;
    if (!(untested || JUNK_UNSURE_RE.test(String(title || "").normalize("NFKC")) || (hits || []).some((h) => UNTESTED_WORD_RE.test(h.word)))) return false;
    return !refs.some((r) => REC_DEFECT_RE.test(normTitle(`${r.title || ""} ${r.source || ""}`)));
  }
  function junkMark(i, hits) {
    if (!junkOff(i.title, i.refs, hits, i.untested)) return "";
    return `<div class="s typemark"><span class="x" title="ジャンク・動作未確認の出品に、動作品の記録だけで上限額を出しています。写真と説明で動作を確かめてください">${esc(JUNK_NOTE)}</span></div>`;
  }
  // 状態の帯の差（appraise.band_gap と同じ。2026-12-30 サトシ・ゼニガメ）: 根拠に MINT 以上の記録があり、出品の題か説明文に「ジャンク・現状・良品・並品・使用感・動作未確認」.
  // 印だけ。判定・上限額・並び・「確認不要」の枠は変えない
  const BAND_GAP_RE = new RegExp(C.bandGap || "(?!)"), BAND_GAP_MIN = C.bandGapMinRank || 9, BAND_GAP_NOTE = C.bandGapNote || "帯の差";
  function bandGap(title, refs, hits, untested) {
    if (!refs || !refs.length) return "";
    const m = String(title || "").normalize("NFKC").match(BAND_GAP_RE);
    const word = m ? m[0] : (untested || (hits || []).some((h) => UNTESTED_WORD_RE.test(h.word))) ? "動作未確認（説明文）" : "";
    if (!word) return "";
    let top = null;
    for (const r of refs) {
      const c = conditionOf(r), k = (C.condRank || {})[c];
      if (k != null && k >= BAND_GAP_MIN && (!top || k > top[0])) top = [k, c];
    }
    return top ? `${BAND_GAP_NOTE}: 根拠 ${top[1]}・出品「${word}」` : "";
  }
  function bandGapMark(i, hits) {
    const b = bandGap(i.title, i.refs, hits, i.untested);
    if (!b) return "";
    return `<div class="s typemark"><span class="x" title="根拠の記録（MINT 以上）と出品の状態の書き方が違います。写真と説明で状態を確かめてください（判定・上限額は変えていません）">${esc(b)}</span></div>`;
  }
  function colorMark(i) {
    const c = colorOff(i.title, i.refs);
    if (!c) {
      const u = colorUnstated(i.title, i.refs);
      if (!u) return "";
      const un = u.replace(/(^|\/)([a-z])/g, (m, a, b) => a + b.toUpperCase());
      return `<div class="s typemark"><span class="x" title="出品の題に色が無く、色の分かれる型の色つきの記録だけで上限額を出しています。写真で色を確かめてください">${esc(COLOR_UNSTATED_NOTE)}<br>・${esc(un + TYPE_REF_TAIL)}</span></div>`;
    }
    const name = c.replace(/(^|\/)([a-z])/g, (m, a, b) => a + b.toUpperCase());
    return `<div class="s typemark"><span class="x" title="出品の色と違う色の記録だけで上限額を出しています。写真で色を確かめてください">${esc(COLOR_NOTE)}<br>・${esc(name + TYPE_REF_TAIL)}</span></div>`;
  }
  // 根拠の売れた記録が少ない印（appraise.few_note と同じ。2026-12-24 サトシ: 表示だけ。判定・上限額・並び・件数の数え方は変えない）
  function fewNote(refs, tent) {
    if (recEvidence(refs, tent) !== 0) return "";
    const n = refs.filter((r) => !isMemo(r) && r.tier <= 2).length;
    return n >= 1 && n <= 2 ? "根拠" + n + "件" : "";
  }
  function fewMark(i) {
    if (!(i.mark === "◎" || i.mark === "○")) return "";
    const t = fewNote(i.refs, i.recTent || i.macTent || i.tent || i.typeOnly);
    return t ? `<div class="s fewmark"><span class="x" title="上限額の根拠の売れた記録が${t.slice(2)}だけです。sold で相場を確かめてから入札してください">${esc(t)}</span></div>` : "";
  }
  // 1つの商品名に、頭の英字だけが違う型番が2つある（appraise.twin_models と同じ。「FinePix W800EXR … Z800EXR」）
  function twinModels(title, toks) {
    if (isSetTitle(title) || /セット|まとめ|\d\s*(?:台|点|個)|[+＋\/／、,&＆]|用/.test(title)) return false;
    const tails = {};
    for (const t of toks) { const m = /^([a-z]{1,2})(\d{3,4}[a-z]{0,4})$/.exec(t); if (m) (tails[m[2]] = tails[m[2]] || new Set()).add(m[1]); }
    return Object.values(tails).some((v) => v.size >= 2);
  }

  const has = (set, pred) => { for (const x of set) if (pred(x)) return true; return false; };
  const sub = (a, b) => { for (const x of a) if (!b.has(x)) return false; return true; };
  const inter = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n; };
  function variantsConflict(qt, rt) {
    for (const g of C.variantGroups) {
      if (!g.ctx.some((c) => qt.has(c) || rt.has(c))) continue;
      const vs = Object.keys(g.vars);
      const qv = vs.filter((v) => qt.has(v)).sort().join("|"), rv = vs.filter((v) => rt.has(v)).sort().join("|");
      if (g.soft_one && !qv && rv) {  // bodyTypeConflict が soft にする（appraise.variants_conflict。2026-12-04）
        const fam = new Set(rv.split("|").map((v) => v.slice(0, 2)));
        if ((qt.has("ae") || qt.has("mm")) && !["ae", "mm"].some((f) => qt.has(f) && fam.has(f))) return true;  // 「AE」「MM」とだけ書いた出品の系統が違う
        continue;
      }
      if (g.soft_both && !qv !== !rv) continue;  // 片方にだけ型の語 → bodyTypeConflict が soft にする（appraise.variants_conflict。2026-12-15）
      if (g.strict ? qv !== rv : qv && rv && qv !== rv) return true;
    }
    return false;
  }
  // タイトルの型（1つに決まるときだけ）: label は機種名に入れる表記、must/not は eBay出品中の集計で使う
  const VLABEL = C.variantLabels || { newfd: "New FD", ssc: "SSC", sc: "SC", nonai: "Non-Ai", ai: "Ai", "ai-s": "Ai-S", aikai: "Ai改" };  // appraise.VARIANT_LABELS
  function variantOf(toks) {
    for (const g of C.variantGroups) {
      if (g.match_only || !g.ctx.some((c) => toks.has(c))) continue;  // 照合だけの型（appraise.variant_of。2026-12-15）
      const found = Object.keys(g.vars).filter((v) => toks.has(v));
      if (found.length !== 1) continue;
      const v = found[0];
      return { key: v, label: VLABEL[v] || g.vars[v], must: g.neg ? [g.vars[v]] : [],
        not: g.neg ? Object.entries(g.vars).filter(([k]) => k !== v).map(([, d]) => d) : [] };
    }
    return null;
  }
  // eBay 検索語に型を入れ、neg のグループはほかの型を除外（Python の ebay_search_query と同じ）
  function ebaySearchQuery(query, title) {
    const toks = tokensOf(query + " " + (title || ""));
    let words = query.split(" ").filter(Boolean);
    for (const g of C.variantGroups) {
      if (g.match_only || !g.ctx.some((c) => toks.has(c))) continue;  // 照合だけの型（appraise.ebay_search_query。2026-12-15）
      const found = Object.keys(g.vars).filter((v) => toks.has(v));
      if (found.length !== 1) continue;
      const v = found[0], disp = g.vars[v];
      if (v === "photomic" && words.some((w) => /^F2(?:AS|SB|A|S)$/i.test(w))) continue;  // 型の字のある F2 には Photomic を足さない（appraise.ebay_search_query）
      words = words.map((w) => (w.toLowerCase() === v ? disp : w));
      if (!words.includes(disp)) words.push(disp);
      if (g.neg) for (const [k, d] of Object.entries(g.vars)) if (k !== v && d !== disp) words.push("-" + d);
    }
    return [...new Set(words)].join(" ");
  }
  // 紛らわしい兄弟の機種を eBay の検索から外す語（2026-11-22 オーナーが「Olympus ZUIKO AUTO-W 24mm F2」に自分で「-2.8」を足した）。
  // 相場データに、同じメーカー・同じ焦点距離で F値だけ違うレンズがあれば「-2.8」（F値の語はレンズだけ。ボディの型違いは型違い辞書: 2026-12-03 から「F3」とだけ書いた検索は標準の F3 として HP なども外す）。
  // 表示・リンクだけ（照合・判定には使わない）。Python の appraise.sibling_excludes と同じ
  const MM_RE = /^\d+(?:-\d+)?mm$/, FNUM_RE = /^f\d+(?:\.\d+)?$/;
  // ボディで外す語（2026-11-30 オーナーが選択式で「初代だけに絞る」。Python の appraise.body_excludes と同じ）
  // 後の世代・派生が別の機種のボディ（Python の appraise.BODY_FAMILIES と同じ。2026-11-30 オーナー「rtsもバージョンあるよね？」）
  const BODY_FAMILIES = [["contax", "rts", ["ii", "iii"], ["-II", "-III", "-RTSII", "-RTSIII"]], ["canon", "f-1", ["new", "olympic"], ["-New", "-Olympic"]], ["leica", "m6", ["ttl"], ["-TTL"]]];
  // レンズ一体のコンパクトで型番の違いで値段が大きく違う系統（Python の appraise.COMPACT_FAMILIES と同じ。2026-12-03 オーナー「mjuは…型番によって単価が異なります」）
  const MJU_VARIANTS = ["zoom", "80", "105", "110", "115", "120", "130", "140", "170", "panorama", "deluxe", "vf"];
  const COMPACT_FAMILIES = [["olympus", ["mju", "ii"], MJU_VARIANTS.concat(["black", "limited"]), ["-110", "-115", "-170", "-black", "-zoom"]],
    ["olympus", ["mju"], MJU_VARIANTS.concat(["ii", "iii"]), ["-II", "-III", "-zoom", "-panorama"]],
    ["canon", ["ae-1"], ["program", "p"], ["-Program"]], ["canon", ["af35m"], ["ii", "iii"], ["-II", "-III"]],
    ["pentax", ["me"], ["super", "f"], ["-Super"]], ["olympus", ["pen", "f"], ["ft", "fv"], ["-FT", "-FV"]],
    ["rollei", ["35"], ["s", "se", "t", "te", "led", "classic", "35s", "35se", "35t", "35te"], ["-35S", "-35SE", "-35T", "-35TE", "-SE", "-TE", "-LED", "-Classic"]],
    ["fujifilm", ["klasse"], ["s", "w", "klasses", "klassew"], ['-"Klasse S"', '-"Klasse W"']], ["fuji", ["klasse"], ["s", "w", "klasses", "klassew"], ['-"Klasse S"', '-"Klasse W"']]];
  function bodyExcludes(qt) {
    const t = [...qt];
    for (const [brand, need, keep, words] of COMPACT_FAMILIES) {
      if (qt.has(brand) && need.every((n) => qt.has(n)) && !keep.some((k) => qt.has(k))) return words.slice();
    }
    if (qt.has("sony") && t.some((x) => x === "α7" || x === "a7" || x === "ilce-7") && !t.some((x) => ["ii", "iii", "iv", "v"].includes(x))
        && !t.some((x) => /^(?:α7|a7|ilce-7)[a-z0-9]/.test(x))) return ["-a7R", "-a7S", "-a7C", "-II", "-III", "-IV"];
    if (!t.some((x) => MM_RE.test(x))) {
      for (const [brand, base, keep, words] of BODY_FAMILIES) {
        if (qt.has(brand) && qt.has(base) && !keep.some((k) => qt.has(k))) return words.slice();
      }
    }
    return [];
  }
  // Nikon F のレンズの世代（Python の appraise.NIKON_SERIES・nikon_series_excludes と同じ。2026-11-30 オーナー「Ai-SやnonAIも除外して欲しいな」）
  const NIKON_SERIES = { "ai": ["-Ai-S", "-AIS", "-non-Ai", "-nonAi", "-AF"], "ai-s": ["-non-Ai", "-nonAi", "-AF"], "nonai": ["-Ai-S", "-AIS", "-AF"] };
  function nikonSeriesExcludes(qt) {
    if (!qt.has("nikon") && !qt.has("nikkor")) return [];
    if (![...qt].some((t) => MM_RE.test(t))) return [];
    const found = Object.keys(NIKON_SERIES).filter((k) => qt.has(k));
    const out = found.length === 1 ? NIKON_SERIES[found[0]].slice() : [];
    // 素の AF のレンズは AF-S・AF-P を外す（appraise.NIKON_AF_EXCL と同じ。eBay での効き方は確かめていない。2026-12-03）
    return out.concat(qt.has("af") && !qt.has("z") && !["af-s", "af-p", "af-i"].some((w) => qt.has(w)) ? ["-AF-S", "-AFS", "-AF-P", "-Z"] : []);
  }
  // 外す語を足すときは、検索語から「α7」「a7」を抜いて型番（ILCE-7）で探す（Python の appraise.body_query と同じ）
  function bodyQuery(q) {
    if (!bodyExcludes(tokensOf(q)).length) return q;
    return String(q).split(/\s+/).filter((w) => !["α7", "a7"].includes(w.toLowerCase())).join(" ");
  }
  // 外す語が検索語の中の語と同じなら付けない（appraise._not_in_query と同じ。2026-12-03「Ai AF Nikkor」に -AF が付いて0件）。「AF-S」は AF・S も検索語の語として見る
  function notInQuery(words, query) {
    const have = new Set();
    for (const w of String(query || "").toLowerCase().split(/\s+/).filter(Boolean)) { have.add(w); for (const p of w.split("-")) have.add(p); }
    return words.filter((x) => !have.has(x.replace(/^-+/, "").replace(/^"+|"+$/g, "").toLowerCase()));
  }
  // 型違い辞書の外す語（appraise.family_excludes と同じ。表は Python の TYPE_FAMILIES を consts.typeFamilies で受け取る。2026-12-03）
  function familyExcludes(query, link) {
    const pos = (q) => String(q || "").split(/\s+/).filter((w) => w && !w.startsWith("-")).join(" ");
    const fq = pos(query), qt = new Set(tokensOf(fq));
    if (link) for (const t of tokensOf(pos(link))) qt.add(t);   // リンクの語も合わせて見る（切れた II・「Ai」と書く Ai改）
    const mm = [...qt].some((t) => t.endsWith("mm") || /^\d{1,2}(?:\.\d+)?cm$/.test(t));
    let best = null;
    for (const [brands, need, keep, words, body] of (C.typeFamilies || [])) {
      if (!brands.some((b) => qt.has(b)) || !need.every((n) => qt.has(n)) || keep.some((k) => qt.has(k)) || (body && mm)) continue;
      if (!best || need.length > best[0].length) best = [need, words];
    }
    return best ? notInQuery(best[1].slice(0, C.familyLimit || 5), ebaySearchQuery(fq, "")) : [];
  }
  // マウント違いを外す語（appraise.mount_excludes と同じ。表は Python の MOUNT_EXCLUDES を consts.mountExcludes で受け取る。2026-12-04）。レンズだけ・最初に当たった行
  function mountExcludes(qt) {
    if (![...qt].some((t) => t.endsWith("mm") || /^\d{1,2}(?:\.\d+)?cm$/.test(t))) return [];
    for (const [brands, anyof, keep, words] of (C.mountExcludes || [])) {
      if (!brands.some((b) => qt.has(b)) || !anyof.some((a) => qt.has(a)) || keep.some((k) => qt.has(k))) continue;
      return words.slice();
    }
    return [];
  }
  // link はリンクに実際に使う検索語（queryForTitle）。渡すと、型違い辞書はその語で引き、リンクにある語と同じ外す語は付けない（appraise.sibling_excludes と同じ）
  // 横棒でつないだ外す語（-non-Ai・-EF-S）を引用符でくくる（appraise.quote_hyphen_excludes と同じ。2026-12-08 オーナー「こういうのも検知してな」）
  const quoteHyphenExcludes = (words) => words.map((w) => {
    const core = w.startsWith("-") ? w.slice(1) : "";
    return core && core.includes("-") && !core.startsWith('"') ? '-"' + core + '"' : w;
  });
  function siblingExcludes(query, refs, limit = 3, link = "") {
    const out = siblingExcludesBase(query, refs, limit, link);
    return quoteHyphenExcludes(link ? notInQuery(out, link) : out);
  }
  function siblingExcludesBase(query, refs, limit, link) {
    const qt = tokensOf(query);
    if (bodyExcludes(qt).length) return notInQuery(bodyExcludes(qt), query);
    const fam = familyExcludes(query, link);
    const brands = [...qt].filter((t) => BRAND_SET.has(t));
    if (!brands.length) return fam;
    const mm = [...qt].filter((t) => MM_RE.test(t)).sort().join("|"), qf = [...qt].filter((t) => FNUM_RE.test(t));
    const out = [];
    for (const r of refs || []) {
      const rt = r.tset || (r.tset = new Set(r.tokens || tokensOf(r.title || "")));
      if (!brands.some((b) => rt.has(b))) continue;
      if (mm) {   // レンズだけ
        if ([...rt].filter((t) => MM_RE.test(t)).sort().join("|") !== mm || !qf.length) continue;
        const rf = [...rt].filter((t) => FNUM_RE.test(t));
        if (!rf.length || rf.some((f) => qt.has(f))) continue;
        for (const f of rf.sort()) if (f.includes(".")) out.push(f.slice(1));   // 「-2」のような整数は広すぎるので外さない
      }
    }
    const vers = [];   // 版の語（appraise.VERSION_WORDS と同じ。2026-12-07）
    if (mm && qf.length) for (const r of refs || []) {
      const rt = r.tset || (r.tset = new Set(r.tokens || tokensOf(r.title || "")));
      if (!brands.some((b) => rt.has(b)) || [...rt].filter((t) => MM_RE.test(t)).sort().join("|") !== mm || !qf.some((f) => rt.has(f))) continue;
      for (const [t, w] of C.versionWords || []) if ((rt.has(t) || rt.has("g:v-" + t)) && !(qt.has(t) || qt.has("g:v-" + t))) vers.push(w);
    }
    const res = notInQuery([...new Set(out)].slice(0, limit).map((w) => "-" + w).concat(nikonSeriesExcludes(qt)), query);
    const have = new Set(res.map((w) => w.toLowerCase()));
    const base0 = res.concat(fam.filter((w) => !have.has(w.toLowerCase())));
    const have1 = new Set(base0.map((w) => w.toLowerCase()));
    const base = base0.concat(notInQuery([...new Set(vers)].slice(0, 2).map((w) => "-" + w), query).filter((w) => !have1.has(w.toLowerCase())));
    const have2 = new Set(base.map((w) => w.toLowerCase()));   // マウント違い（2026-12-04）は一番後ろ
    return base.concat(notInQuery(mountExcludes(qt), query).filter((w) => !have2.has(w.toLowerCase())));
  }
  // eBay の検索語は機種の語だけ（build_store.model_query と同じ。決まりの正規表現は C.modelQuery で Python から渡す）
  const MQ = C.modelQuery ? {
    lensLike: new RegExp(C.modelQuery.lensLike, "i"), kit: new RegExp(C.modelQuery.kitWords, "i"), fixed: new RegExp(C.modelQuery.fixedBody, "i"), bodyName: new RegExp(C.modelQuery.bodyName || "(?!)", "i"), forWord: new RegExp(C.modelQuery.forWord || "\\bfor\\b|用", "i"), fixedLens: C.modelQuery.fixedLens ? new RegExp(C.modelQuery.fixedLens, "i") : null,
    family: new RegExp(C.modelQuery.lensFamily, "i"), maker: new RegExp("^(?:" + C.modelQuery.lensMaker + ")", "i"), skip: new RegExp("^(?:" + C.modelQuery.bodySkip + ")$"),
    seriesBody: new Set(C.modelQuery.seriesBody), line: new Set(C.modelQuery.lensLine), series: new RegExp("^(?:" + C.modelQuery.series + ")$", "i"),
    gen: new RegExp("^(?:" + C.modelQuery.gen + ")$", "i"), keep: new RegExp("^(?:" + C.modelQuery.lensKeep + ")$") } : null;
  function bodyBeforeMmQ(title) {
    const t0 = String(title || "").normalize("NFKC");
    if (MQ.kit.test(t0)) return true;
    const hasFor = MQ.forWord.test(t0);   // build_store.FOR_RE（使用感の「用」は数えない）
    if ((MQ.fixed.test(t0) || MQ.bodyName.test(t0)) && !hasFor) return true;   // 数字の無いボディの名前（build_store.BODY_NAME_RE。2026-12-31 Nikon F フォトミック FTN）
    const toks = titleToQuery(title, 20).split(" ").filter(Boolean);
    if (!hasFor && !MQ.maker.test(t0)) {
      for (const t of toks.slice(1)) {
        const tl = t.toLowerCase();
        if (/^\d+(-\d+)?mm$/.test(tl) || MQ.family.test(tl)) break;
        if (MQ.line.has(tl) || MQ.skip.test(tl)) continue;
        if (/[a-zα]/.test(tl) && /\d/.test(tl)) return true;
      }
    }
    if (MQ.family.test(t0) || hasFor) return false;
    for (const t of toks.slice(1)) {
      const tl = t.toLowerCase();
      if (/^\d+(-\d+)?mm$/.test(tl)) return false;
      if (MQ.line.has(tl) || MQ.skip.test(tl)) continue;
      if (/[a-zα]/.test(tl) && /\d/.test(tl)) return true;
      if (MQ.seriesBody.has(tl)) return true;
    }
    return false;
  }
  // おすすめの入札の［全部｜カメラ｜レンズ］の切り替え（2026-12-05 オーナー「カメラかレンズかで絞り込めるとより使いやすい」）。表示だけ.
  // 分け方は店舗アプリのおすすめ（build_store.model_words のレンズの判定・レンズ固定のカメラ）と同じ線: 焦点距離＋F値・ズームの幅・SEL の型番が
  // あって、その前にボディの型番が無く、レンズ固定のカメラでもない → レンズ。付属品・アダプター → その他（［全部］だけに出す）
  // 2026-12-05 サトシの数え直し（今朝の予約リストの実物78本で5本が違う枠）: 「カメラレンズ」「一眼カメラ用」「EOS用」「一眼レフ用交換レンズ」の中の
  // カメラ・一眼レフはカメラの印にしない（「◯◯用」「カメラレンズ」「交換レンズ」を外してから見る）。数字の無いボディの型（XD・FE）は、
  // レンズの印が何も無ければカメラ。レンズの印とカメラの印が両方あって決めきれない物は any＝［カメラ］にも［レンズ］にも出す（消えるのが一番まずい）
  const REC_CAMERA_JA = /カメラ|ボディ|ボデー|ミラーレス|コンパクト|二眼|レンジファインダー|\bbody\b|\bcamera\b/i;
  const REC_KIT_JA = /レンズ付|レンズキット|キット|\bkit\b|[+＋]|セット|\bw\//i;
  const REC_LENS_JA = /レンズ|\blens\b|単焦点|ズーム|マクロ/i;
  const REC_FOR_JA = /カメラレンズ|交換レンズ|\S*用/g;
  // 商品名を種類分けの前にそろえる（2026-12-07 オーナー「MFがfilmで出てきたんだが？AFも入ってない？カテゴリめちゃくちゃだぞ」）:
  // 全角→半角、「300ミリ」→「300mm」、頭の管理番号（「E458★」「AB11101★」）を外す
  const recNorm = (title) => String(title || "").normalize("NFKC").replace(/(\d)\s*ミリ(?!ー)/g, "$1mm")
    .replace(/^\s*[A-Z]{0,4}\d[\w-]*\s*[★☆■□◆◇●○※【】\]\[]+/i, " ")
    .replace(/(?<![A-Za-z0-9])[A-Z]{1,3}[- ]?[A-Z]{0,3}-?\d{4,}(?:-\d+)*(?![A-Za-z0-9])/g, " ");   // 管理番号（MK-4462・KU-261125-1824・RO6118）. 4桁以上の数字の付いた物だけ（型の RF645・A025 は残す）
  function recKind(title) {
    const t = recNorm(title);
    const flags = detectFlags(t);
    if (flags.includes("付属品のみ?") || flags.includes("アダプター等")) return "other";
    // 「F3用 ガンカプラー AS-7」のように「◯◯用」で、レンズの印（焦点距離・レンズ）もボディの印も無い物は付属品（［全部］だけ）
    if (/[A-Za-z0-9]\s*用/.test(t) && !/\d\s?(?:mm|cm)\b|レンズ|\blens\b|ボディ|ボデー|本体|\bbody\b|カメラ/i.test(t)) return "other";
    // 本・部品・修理の受付・ファインダーの単品（2026-12-07 ［Film］に「ライカ読本」「クラシックカメラ専科」「MLリング」「巻き上げレバー」「シャッター幕」「桐箱」
    // 「ウエストレベルファインダー」「純正貼り皮」が出ていた）. 本体のしるしのある物は除く
    if (/読本|専科|マガジン|ムック|書籍|図鑑|しくみ|オーナーズ|\bBOOK\b|雑誌|出版|朝日ソノラマ|マニュアル\s*[:：]|完全(?:紹介|解説)|シャッター幕|巻き?上げレバー|\bML\s*リング|プロテクター|張り?替え|貼り?皮|桐箱|(?:ウエスト|ウェスト)レベル\s*ファインダー/i.test(t)
        && !/ボディ(?!キャップ)|本体|\bbody\b/i.test(t)) return "other";
    const t0 = t.replace(REC_FOR_JA, " ");
    if (!MQ) return REC_CAMERA_JA.test(t0) ? "camera" : REC_LENS_JA.test(t0) ? "lens" : "camera";
    const q = titleToQuery(t, 20);
    if (MQ.fixedLens && (MQ.fixedLens.test(q) || MQ.fixedLens.test(t))) return "camera";   // レンズ固定のカメラ（mju・T2・GR1 など）
    if (recRe("rfBody").test(t) && !/\bfor\b|用/i.test(t)) return "camera";   // レンズ固定・レンジファインダーのフィルムカメラ（KONICA Ⅲ 48mm F2。build_store.RF_BODY_RE・rec_cat と同じ）
    // 焦点距離がある（35mm は判と区別できないので除く。build_store.LENS_MM_RE と同じ）・F値を書かない「New FD 50mm 1.4」もレンズの印
    const mm = /(?<![\d.])(?!35\s?mm)\d{1,4}(?:\.\d)?\s?mm\b|(?<![\d.])\d{1,2}(?:\.\d)?\s?cm\b/i;
    const body = bodyBeforeMmQ(q) || MQ.fixed.test(t) || REC_KIT_JA.test(t);   // ボディの型番が前にある・ボディ名・組
    const cam = body || REC_CAMERA_JA.test(t0);
    const lens = MQ.lensLike.test(q) || MQ.lensLike.test(t) || mm.test(t) || MQ.family.test(t) || REC_LENS_JA.test(t0);
    if (lens && !cam) return "lens";
    // ボディの印が無く、レンズだとはっきり書いてある物はレンズ（2026-12-07「LEICA Summitar 5cm F2 レンジファインダーレンズ」「SMC PENTAX 67 SOFT 120mm」
    // 「TAMRON SP 70-200mm … EF キヤノン用」が［Film］に出ていた）: レンズの語・SMC・社外レンズのメーカー
    const bodyish = /ボディ|ボデー|本体|\bbody\b|カメラ(?!\s*(?:レンズ|用))|一眼レフ(?!\S*用)|セット|キット|\bkit\b/i.test(t0);
    if (lens && !bodyish && (/^\W*(?:tamron|タムロン|sigma|シグマ|tokina|トキナー)/i.test(t0)
        || (!/[+＋&＆]/.test(t0) && /レンズ(?!付|キット|セット)|\blens\b|単焦点|\bsmc\b|tamron|タムロン|sigma|シグマ|tokina|トキナー/i.test(t0)))) return "lens";
    if (!lens) return "camera";
    return body || /ボディ|ボデー|\bbody\b/i.test(t0) ? "camera" : "any";
  }
  // おすすめの入札の［全部｜Film｜Digital｜MF｜AF］（2026-12-06 オーナー「レンズはMFとAFで分けて、カメラはFilmとDigitalで分けて。
  // AFは機能不全の出品が多いため、急いでいるときは入札を避けたい」）。表示だけ.
  // 分け方は店舗アプリのおすすめの枠（build_store.rec_cat・mf_unsure）と同じ線（正規表現は DATA.consts.recCat の1か所）。1件ずつの商品名で決め、
  // 決めきれない物は消さずに両方の枠へ（MF か AF か決まらないレンズは MF にも AF にも、Film か Digital か決まらないカメラは両方に。
  // カメラかレンズか決まらない any は4つ全部）。いちばんまずいのは AF のレンズが MF の枠に紛れることなので、MF と決めるのは MF の手がかりがある時か、
  // AF を出していないメーカーの時だけ。付属品は［全部］だけ
  const REC_CAT_RE = {};
  const recRe = (k) => REC_CAT_RE[k] || (REC_CAT_RE[k] = new RegExp(((DATA.consts || {}).recCat || {})[k] || "(?!)", "i"));
  const REC_FILM_JA = /フィルム|\bfilm\b|銀塩|ハーフ(?:サイズ)?|二眼|中判|蛇腹|レンジファインダー|\b8\s?mm\b|シネ|super\s?8/i;
  const REC_MF_JA = /マニュアルフォーカス|タクマー|ロッコール|オールドレンズ|pentax-[mak]\b|smc\s?[mak]\s|EL-?NIKKOR|引き?伸ばし|\bM42\b|\bnon[-\s]?ai\b|\bai[-\s]?s?\b|ニューFD|\bFD\b|ペンタックス\s?67|pentax\s?(?:6x7|67)(?!\d)|(?<![\d.])6x7(?!\d)/i;   // Pentax 67・6x7 は AF のレンズが無い（2026-12-07「SMCペンタックス67 300ミリ F4」が AF に出た）
  const REC_AF_JA = /オートフォーカス|\bAF\b|\bAF-[SPD]\b/i;
  const REC_AF_MAKER = /nikon|ニコン|canon|キヤノン|キャノン|sony|ソニー|minolta|ミノルタ|fuji|フジ|富士|panasonic|パナソニック|lumix|sigma|シグマ|tamron|タムロン|tokina|トキナー|pentax|ペンタックス|olympus|オリンパス|samyang|サムヤン|viltrox/i;
  function recLensCat(t) {
    const afStrong = recRe("afStrong").test(t) || REC_AF_JA.test(t) || /\bSEL\s?\d/i.test(t)
      || (/^\s*(?:tamron|sigma|tokina|タムロン|シグマ|トキナー)/i.test(t) && /(?<![\d.])(?:1\d|[5-9])-\d{2,3}\s?mm/i.test(t));
    const mfWord = /\bMF\b|manual\s*focus|マニュアル/i.test(t);
    const rf = recRe("rfMf").test(t);
    // AF の印（AF NIKKOR・AF-S・EF など）は「MF」「マニュアルフォーカス」と書いてあっても AF（2026-12-07「AF NIKKOR 20mm … マニュアルフォーカス MF」が MF に出た。
    // オーナー「MFにAFを混ぜるな」）. レンジファインダー用（rfMf）だけは MF
    const af = afStrong && !rf;
    const mf = ((recRe("mf").test(t) || REC_MF_JA.test(t) || mfWord || recRe("mfOld").test(t)) && !afStrong) || rf;
    if (af && !mf) return ["af"];
    if (mf && !af) return ["mf"];
    if (af && mf) return ["mf", "af"];
    return REC_AF_MAKER.test(t) ? ["af"] : ["mf"];   // 手がかりが無い: AF を出しているメーカーなら AF の枠だけ（MF に AF を混ぜない。2026-12-07 オーナー「MFにAFを混ぜるな」。［全部］には出る）
  }
  function recCamCat(t) {
    if (recRe("filmBody").test(t)) return ["film"];   // Fujifilm の中判フィルム（GX680 は Panasonic の GX の型にも当たる。店舗アプリと同じくフィルム）
    const dg = recRe("digital").test(t) || recRe("digitalPen").test(t) || /(?:nikon|ニコン)\s*1\s+[JVS][1-5]\b/i.test(t);   // 「ニコン 1 J5」（Nikon 1 の書き方の違い）
    const t2 = t.replace(/富士フ[イィ]ルム/g, " ");   // メーカーの名前（富士フイルム）はフィルムの印にしない（X-T3 が Film にも出ていた）
    const film = recRe("filmBody").test(t2) || recRe("cameraPhrase").test(t2) || REC_FILM_JA.test(t2);
    if (dg && !film) return ["digital"];
    if (film && !dg) return ["film"];
    return dg ? ["film", "digital"] : ["film"];   // 店舗アプリと同じく、デジタルの手がかりが無ければフィルム
  }
  function recCat(title) {
    // 管理番号（「#D487」「66T-11-4 Nikon …」「D1976 P Canon …」の頭の番号）は型の印にしない（CONTAX RTS が #D487 で Digital に、
    // 「66T-11-4 Nikon NIKKOR 50mm F1.2 Ai カメラ レンズ」がカメラに出ていた。2026-12-06 今朝の予約リストの実物）。「カメラ レンズ」は「カメラレンズ」と同じ
    const t = recNorm(title).replace(/[#＃]\S+/g, " ").replace(/^\s*(?![\d.]+(?:-[\d.]+)?\s?(?:mm|cm)\b)[A-Z0-9]{0,4}\d[-\w]*\s+(?=\S)/i, " ").replace(/カメラ\s+レンズ/g, "カメラレンズ");
    const kind = recKind(t);
    if (kind === "other") return [];
    // カメラかレンズか決めきれない（any）物でも、「単焦点」「ズーム」「◯◯レンズ」と書いてあり、MF か AF かがはっきり決まるならレンズ
    // （「EF 100mm F2.8 Macro USM … デジタル一眼レフカメラ 単焦点 マクロレンズ」「ハッセルブラッド 中判カメラ レンズ」がカメラの枠にも出ていた。
    // 2026-12-06 サトシの依頼で今朝の予約リストの実物を数えた）
    if (kind === "any" && /単焦点|ズーム|\S*レンズ(?!付|キット)|\blens\b/i.test(t.replace(/カメラレンズ|交換レンズ/g, "レンズ"))) { const lc = recLensCat(t); if (lc.length === 1) return lc; }
    return [...(kind !== "lens" ? recCamCat(t) : []), ...(kind !== "camera" ? recLensCat(t) : [])];
  }
  function modelWordsQ(ws) {
    if (!ws.length) return ws;
    const t = ws.join(" ");
    if (MQ.lensLike.test(t) && !bodyBeforeMmQ(t) && !(MQ.fixedLens && MQ.fixedLens.test(t))) {   // レンズ固定のカメラはボディの扱い（build_store.model_words と同じ。2026-12-03 mju II）
      const out = [ws[0]];
      for (const w of ws.slice(1)) {
        const l = w.toLowerCase();
        if (/^\d+(-\d+)?mm$/.test(l) || /^f\/?\d/.test(l) || MQ.line.has(l) || MQ.family.test(l) || MQ.keep.test(l)) out.push(w);
      }
      return out.slice(0, 7);
    }
    const out = [ws[0]]; let model = false;
    for (const w of ws.slice(1)) {
      const l = w.toLowerCase();
      if (!model && (MQ.series.test(l) || l === "new")) { out.push(w); continue; }
      if (!model && out.length > 1 && MQ.series.test(out[out.length - 1].toLowerCase()) && MQ.gen.test(l)) { out.push(w); model = true; continue; }   // mju II（build_store.model_words と同じ）
      if (!model && ((/[a-zα]/.test(l) && /\d/.test(l)) || MQ.fixed.test(w) || /^\d{2,4}$/.test(l))) { out.push(w); model = true; continue; }
      if (model && MQ.gen.test(l)) { if (({ ii: "2", iii: "3", iv: "4" })[out[out.length - 1].toLowerCase()] === l) continue; out.push(w); continue; }   // 「mju II ミュー 2」の 2（build_store.model_words と同じ）
      if (model) break;
    }
    return model ? out : ws.slice(0, 3);
  }
  // 今までの検索語から余計な語だけを引く（Python の appraise.clean_query と同じ）
  const JUNK_QUERY_WORDS = new Set(["point", "shoot", "film", "camera", "compact"]);
  function cleanQuery(q) {
    const ws = String(q || "").split(" ").filter((w) => w && !JUNK_QUERY_WORDS.has(w.toLowerCase()));
    if (ws.length > 2 && /^[A-Za-z]{1,3}\d{1,5}$/.test(ws[ws.length - 1]) && !/^([Ff]\d+|[LlMm]39|[Mm]42|[Tt]\d)$/.test(ws[ws.length - 1]) && ws.slice(1, -1).some((w) => /\d/.test(w))) ws.pop();   // 末尾の管理番号は1つだけ。F値は引かない
    return ws.join(" ");
  }
  // Sold・Now のリンクの検索語だけの下ごしらえ（appraise.link_prep・link_query と同じ。2026-12-03。照合に使う titleToQuery は変えない）:
  // 頭の管理番号（g268）・万台・LENS・MF・色の語を外し、数字1文字の型（EOS 7）を補う
  const LINK_HEAD_CODE_JA = [1, 2].map((k) => new RegExp(String.raw`^\s*([A-Za-z]{1,2}\d{2,5})\s+(?:[^\sA-Za-z0-9]+\s+){${k}}(\S+)`));
  const LINK_HEAD_CODE = /^\s*([A-Za-z]{1,2}\d{2,5})\s+(\S+)/, LINK_HEAD_BODY = /^(?:D\d{2,4}|F\d{2,3}|[EKX]\d{2,3}|[AS]\d{3,4}|[MZ]\d{2}|N(?:50|55|60|65|70|75|80|90|2000|4004|6006|8008))$/;
  // 2026-12-04 その日の予約リストの残り（appraise.LINK_HEAD_SYMNUM_RE ほかと同じ。リンクだけ）
  const LINK_HEAD_SYMNUM = /^\s*[◆◇■□●○※]\s*\d{2,5}(?=[\s【★☆])/, LINK_HEAD_HYPHEN = /^\s*[A-Za-z]{1,2}\d{2,5}-\d{1,3}(?=[\s★☆【])/;
  const LINK_MODELISH = /(?<![A-Za-z0-9])(?!(?:II|III|IV|VI|VII)(?![A-Za-z]))[A-Z]{2,5}(?![A-Za-z0-9])/;
  const LINK_BODY_BRANDS = { D: "nikon pentax", F: "nikon", N: "nikon", E: "olympus", K: "pentax", X: "fujifilm minolta", A: "sony minolta", S: "sony minolta", M: "minolta", Z: "nikon" };  // appraise.LINK_BODY_BRANDS と同じ（2026-12-04 M から nikon を外した）
  const LINK_MASKED_SERIAL = /(?<![A-Za-z])No\.?\s*\d+[x×X*＊]{2,}(?![A-Za-z0-9])/gi;   // 伏せた製造番号 No.720xxxx（appraise.LINK_MASKED_SERIAL_RE と同じ）
  const LINK_NCNR = /(?<![A-Za-z0-9])N\s*\/?\s*C\s*[\/・]?\s*N\s*\/?\s*R(?![A-Za-z0-9])|ノー\s*クレーム\s*・?\s*ノー\s*リターン|ノークレーム|ノーリターン/gi;   // NC NR・N/C N/R（appraise.LINK_NCNR_RE と同じ）
  const LINK_DATE = /\.?(?<![A-Za-z])(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.\d{2,4}/gi;
  const LINK_MOUNT_JA = /(?<![A-Za-z])(?:[EF]\s*マウント|E[\s-]?mount)(?![A-Za-z])/gi;
  const LINK_ACC_CODE = /(?<![A-Za-z0-9\-])(?:(?:VG|BG|MB|EW|ET|ES|HB|HN|CF|ALC|NP|LP|EN|BLN|DMW)-[A-Za-z0-9]+|(?:ISO|ASA)\d{2,4})(?![A-Za-z0-9\-])/g;
  const LINK_EOS_FOR = /(?<![A-Za-z])EOS\s*用/g, LINK_FOCAL = /\d+(?:\.\d+)?(?:\s*-\s*\d+(?:\.\d+)?)?\s*mm/i;
  const LINK_FILTER = /(?<![\d.\-])(?:3[7-9]|[4-9]\d|10[05])\s*mm(?!\s*[-\d])/gi;
  // 括弧の中の管理番号・会社の正式名と所在地（appraise.LINK_BRACKET_CODE_RE・LINK_MAKER_WORDS_RE と同じ）
  const LINK_BRACKET_CODE = /[【\[]\s*([A-Za-z]{0,3}\d{3,}[A-Za-z0-9]*(?:[-_][A-Za-z0-9]{1,4})+|[A-Za-z]{1,3}\d{4,}[A-Za-z]{0,3})\s*[】\]]/g;
  const LINK_MAKER_WORDS = /(?<![A-Za-z])(?:ERNST|GMBH|WETZLAR|GERMANY|MADE\s+IN\s+(?:JAPAN|GERMANY)|JAPAN)(?![A-Za-z])/gi, LINK_LEITZ = /(?<![A-Za-z])LEITZ(?![A-Za-z])/gi;
  // 管理番号（appraise.LINK_HASH_CODE_RE・LINK_TAIL_CODE_RE・LINK_LONG_CODE_RE と同じ。2026-12-22）
  const LINK_HASH_CODE = /#\d{3,5}(?:_[0-9A-Za-z]+){1,3}|(?<![A-Za-z0-9\-])[A-Z]{2,4}\d{3,5}#\d+/g,
    LINK_TAIL_CODE = /(?<![A-Za-z0-9\-.])(?:\d{2}[A-Z][0-9A-Z]{1,3}-\d{1,3}|\d{6}[a-z]|\d{4}[a-z]|\d{2}[a-z]{2,4}\d{2})(?:\s*【[^】]*】)?\s*$/,
    LINK_LONG_CODE = /(?<![A-Za-z0-9\-])(?=(?:[0-9]*[A-Z]){5})(?=(?:[A-Z]*[0-9]){2})[A-Z0-9]{10,16}(?![A-Za-z0-9\-])/g;
  const LINK_SERIAL = /\d+(?:\.\d+)?\s*万\s*(?:番\s*)?台(?:代)?/g, LINK_WORD = /(?<![A-Za-z0-9\-])(?<!6 )(?:LENS|MF)(?![A-Za-z0-9\-])/gi;
  const LINK_COLOR = /(?<![A-Za-z0-9\-])(?:black|silver)(?![A-Za-z0-9\-])(?!\s*(?:paint|chrome))|(?:ブラック|シルバー)(?!\s*(?:ペイント|クローム))/gi;
  const LINK_ONE_DIGIT = /(?<![A-Za-z0-9\-])(EOS|Kiss|Mamiya|Canon|Nikon|Z|[DVC]-LUX|マミヤ|キヤノン|キャノン|ニコン)\s+([1-9])(?![A-Za-z0-9.\-\/+:×]|\s*(?:円|個|台|本|点|枚|回|年|月|日|号|番|速|段|倍|つ|コ(?!ン)|ヶ|か|セット))/gi;   // Nikon Z 5・Leica D-LUX 4 も（2026-12-03 続き）
  const LINK_ONE_DIGIT_JA = { "マミヤ": "mamiya", "キヤノン": "canon", "キャノン": "canon", "ニコン": "nikon" };
  // リンクの語の続きの直し（appraise の LINK_HEAD_NUM_RE〜link_extra と同じ。2026-12-03。どれもリンクだけ）
  const LINK_HEAD_NUM = /^\s*\d{1,4}\)\s*/, LINK_HEAD_CODE2 = /^\s*([A-Za-z]{1,2}\d{3,5}[*_][A-Za-z0-9*_]*|\d{2,4}[A-Za-z]{2,6}\d{2,4})\s+/;
  const LINK_USM = /(?<![A-Za-z])USM(?![A-Za-z])/i, LINK_ULTRASONIC = /(?<![A-Za-z])(?:ULTRA|TRA)SONIC(?![A-Za-z])/gi, LINK_DI = /(?<=\d)(?=Di(?![A-Za-z]))/g;
  const LINK_AF_LENS = /(?<![A-Za-z0-9\-])AF(?=\s*レンズ)/g, LINK_DUP_SPEC = /(?<![A-Za-z0-9.\-])\d{2,3}(?:-\d{2,3})?\s*\/\s*1\s*:\s*\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?/g;
  const LINK_ZOOM_LENS = /(?<![A-Za-z0-9\-])ZOOM\s+(?=LENS(?![A-Za-z0-9\-]))/gi, LINK_LEICA = /leica|leitz|ライカ|ライツ/i;
  const LINK_TAIL_WORDS = new Set(["vr", "ii", "iii", "iv", "ed", "wr", "lm", "pro", "asph", "asph.", "apo", "stm", "is", "os", "vc", "do", "dn", "di", "dg",
    "art", "contemporary", "sports", "macro", "micro", "limited", "gm", "oss"]);
  const LINK_STAR = /(?<![A-Za-z])((?:PENTAX-)?(?:DA|FA))\s?[*★☆](?![A-Za-z])/gi, LINK_T_STAR = /(?<![A-Za-z0-9\-])T\s?[*★☆]/;
  // 版の1文字（appraise.link_version_letters・LINK_MM_VERS と同じ。2026-12-07）
  const LINK_MM_VERS = {"g:mm-c": [["C"], ["-Z", "-RZ67"]], "g:mm-rz": [[], ["-C", "-RB67"]], "g:mm-plain": [[], ["-C", "-Z", "-RZ67"]]};
  function linkVersionLetters(ws, prepped) {
    const mk = tokensOf(prepped);
    if (!lensy(mk)) return ws;
    const low = new Set(ws.map((w) => w.toLowerCase()));
    let at = ws.findIndex((w) => w.startsWith("-")); if (at < 0) at = ws.length;
    if (mk.has("mamiya") && !["g:mm-m", "g:mm-tlr", "g:mm-ze"].some((k) => mk.has(k))) {
      const hit = ["g:mm-c", "g:mm-rz", "g:mm-plain"].filter((k) => mk.has(k));
      if (hit.length === 1) {
        const [keep, drop] = LINK_MM_VERS[hit[0]];
        const si = ws.slice(0, at).findIndex((w) => /sekor$/i.test(w)), pos = si < 0 ? at : si + 1;   // 「Sekor」のすぐ後ろ
        ws = ws.slice(0, pos).concat(keep.filter((w) => !low.has(w.toLowerCase())), ws.slice(pos));
        for (const w of drop) if (!ws.includes(w) && !low.has(w.slice(1).toLowerCase())) ws.push(w);
      }
    } else if (mk.has("g:nk-noc") && !mk.has("g:nk-c") && !mk.has("g:nk-rf") && !ws.includes("-C")) ws = ws.concat(["-C"]);   // RF 用は照合でも見ない
    return ws;
  }
  const LINK_HB_C = /(?<![A-Za-z0-9\-/.])C(?![A-Za-z0-9\-/*.])/, LINK_HB_VERS = ["CF", "CFi", "CFE", "CB", "FE"];   // appraise.LINK_HB_C_RE と同じ
  const LINK_CANON_P_NOT = ["ixy", "powershot", "eos", "kiss", "rebel", "elph"];   // appraise.LINK_CANON_P_NOT
  const LINK_CANON_P = /(?:canon|キヤノン|キャノン)\s*P(?![A-Za-z0-9.\-+])/i;
  const LINK_CANON_P_BLACK = /ブラック|黒|black|re-?paint(?:ed)?|リペイント|後塗[りし装]?|(?<![A-Za-z])paint(?:ed)?/i, LINK_CANON_P_DROP = ["black", "paint", "painted", "repaint", "repainted", "blackpaint"];   // appraise と同じ
  const LINK_Z_S = /NIKKOR\s+Z\s+\d+(?:\.\d+)?(?:-\d+)?\s*mm\s+[fF]\s*\/?\s*\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?\s+S(?![A-Za-z0-9\-])/i;
  const LINK_FIXED_SKIP = new Set(["carl", "zeiss", "vario"]);
  // 頭の 数字5桁＋英字3字 の管理番号・「◯ショット」・Tamron の G2（appraise の LINK_HEAD_CODE3_RE・LINK_SHOT_RE・LINK_G2_RE と同じ。2026-12-03）
  const LINK_HEAD_CODE3 = /^\s*(\d{5}[A-Za-z]{3})\s+/, LINK_SHOT = /(?<![A-Za-z0-9.\-])[\d,]+\s*ショット/g;
  // 2026-12-06 管理番号の残り（appraise の LINK_SYM_CODE_RE・LINK_SIZE_RE・LINK_SLASH_CODE_RE・LINK_HEAD_CODE4_RE と同じ）
  const LINK_SYM_CODE = /[◆◇●※]\s*(\d{2,6}|[A-Za-z]{2,3}\d{4,6})(?![A-Za-z0-9])/g, LINK_SIZE = /(?<![\d.])\d{2,3}\s*サイズ/g;
  const LINK_SLASH_CODE = /(?<![A-Za-z0-9/\-])\d{1,3}-[A-Za-z0-9]{3,10}(?:\/[A-Za-z0-9]{1,4})+(?![A-Za-z0-9/])/g, LINK_SPEC_WORDS = /(?<![A-Za-z0-9\-])(?:Wi-?Fi|FULL\s*HD)(?![A-Za-z0-9\-])/gi, LINK_HEAD_CODE4 = /^\s*([A-Za-z]{1,2}\d{3,5})\s+[A-Za-z]\s+(\S+)/;
  const LINK_TAMRON = /tamron|タムロン/i, LINK_G2 = /(?<![A-Za-z0-9\-])G2(?![A-Za-z0-9\-])/;
  const hasBrand = (t) => C.brandsJa.some(([ja]) => t.includes(ja)) || (t.match(/[A-Za-z]+/g) || []).some((w) => !!C.brandsEn[w.toLowerCase()]);
  function linkTail(prepped) {   // 7語で切れたすぐ後ろに続く型の語（3語まで）
    const q7 = titleToQuery(prepped).split(" ").filter(Boolean);
    if (q7.length < 7) return [];
    const have = new Set(q7.map((w) => (w.toLowerCase() === "non-ai" ? "nonai" : w.toLowerCase())));
    const full = titleToQuery(prepped, 20).split(" ").filter(Boolean);
    let at = -1;
    full.forEach((w, i) => { if (have.has(w.toLowerCase())) at = i; });
    const out = [];
    for (const w of full.slice(at + 1)) {
      if (!LINK_TAIL_WORDS.has(w.toLowerCase()) || out.length >= 3) break;
      out.push(w);
    }
    return out;
  }
  function linkExtra(q, prepped) {
    let ws = String(q || "").split(" ").filter(Boolean);
    const low = new Set(ws.map((w) => w.toLowerCase()));
    const negAt = () => { const i = ws.findIndex((w) => w.startsWith("-")); return i < 0 ? ws.length : i; };
    const tail = linkTail(prepped).filter((w) => !low.has(w.toLowerCase()));
    if (tail.length) ws.splice(negAt(), 0, ...tail);
    for (const m of String(prepped).matchAll(LINK_STAR)) ws = ws.map((w) => (w.toLowerCase() === m[1].toLowerCase() ? w + "*" : w));
    if (LINK_T_STAR.test(prepped)) ws = ws.filter((w) => w !== "T");
    if (ws.length && ws[0] === "Carl" && !ws.some((w) => w.toLowerCase() === "zeiss")) ws.splice(1, 0, "Zeiss");
    ws = ws.filter((w, i) => !(i && w === "Carl" && (i + 1 >= ws.length || ws[i + 1].toLowerCase() !== "zeiss")));   // 真ん中に残った Carl（2026-12-04）
    if (ws.some((w) => w.toUpperCase() === "L39")) ws = ws.filter((w) => !["L", "LTM"].includes(w.toUpperCase()));   // L39 の L・LTM（appraise.link_extra。2026-12-04）
    if (ws.some((w) => w.toLowerCase().startsWith("topcor"))) ws = ws.filter((w) => !["tokyo", "kogaku", "optical", "co"].includes(w.toLowerCase().replace(/[,.]+$/, "")));   // 東京光学の会社名
    { const lw = new Set(ws.map((w) => w.toLowerCase()));
      if (lw.has("hasselblad") && ws.some((w) => /^\d+(?:-\d+)?mm$/i.test(w)) && LINK_HB_C.test(prepped) && !LINK_HB_VERS.some((v) => lw.has(v.toLowerCase()))) {
        ws.splice(negAt(), 0, "C");
        for (const v of LINK_HB_VERS) if (!ws.includes("-" + v)) ws.push("-" + v);
      } }
    ws = linkVersionLetters(ws, prepped);
    if (LINK_Z_S.test(prepped) && !ws.includes("S")) ws.splice(negAt(), 0, "S");
    if (LINK_TAMRON.test(prepped) && LINK_G2.test(prepped) && !ws.includes("G2")) ws.splice(negAt(), 0, "G2");
    { const lw = new Set(ws.map((w) => w.toLowerCase()));   // Canon P の黒は後塗り（appraise.link_extra。2026-12-06）
      if (lw.has("canon") && lw.has("p") && !LINK_CANON_P_NOT.some((w) => lw.has(w)) && !ws.some((w) => /^\d+(?:-\d+)?mm$/i.test(w))) {
        ws = ws.filter((w) => !LINK_CANON_P_DROP.includes(w.toLowerCase()));
        if (LINK_CANON_P_BLACK.test(prepped)) ws.splice(negAt(), 0, "Black", "Repainted");
        else for (const x of ["-black", "-repaint"]) if (!ws.includes(x)) ws.push(x);
      } }
    return ws.join(" ");
  }
  function linkPrep(title) {
    let t = String(title || "").replace(/[①-⑳]/g, " ").normalize("NFKC");   // 丸数字（appraise.link_prep と同じ。2026-12-22）
    let m = t.match(LINK_HEAD_CODE);
    const brandTok = (w) => !!C.brandsEn[w.toLowerCase().replace(/^[.\-]+|[.\-]+$/g, "")] || C.brandsJa.some(([ja]) => w.startsWith(ja));
    for (const re of LINK_HEAD_CODE_JA) {   // 番号とメーカー名の間に日本語だけの語（appraise.LINK_HEAD_CODE_JA_RES と同じ。2026-12-26）
      if (!m || brandTok(m[2])) break;
      m = t.match(re) || m;
    }
    if (m) {   // すぐ後ろがメーカー名で、その後ろに数字のある語がある時だけ
      const code = m[1], nxt = m[2], rest = t.slice(m[0].length);
      const isBrand = !!C.brandsEn[nxt.toLowerCase().replace(/^[.\-]+|[.\-]+$/g, "")] || C.brandsJa.some(([ja]) => nxt.startsWith(ja));
      const nb = nxt.toLowerCase().replace(/^[.\-]+|[.\-]+$/g, "");
      const bodyOk = LINK_HEAD_BODY.test(code) && ((LINK_BODY_BRANDS[code[0].toUpperCase()] || "").split(" ").includes(nb) || !isBrand || !C.brandsEn[nb]);
      if (isBrand && (/\d/.test(rest) || LINK_MODELISH.test(rest)) && !KNOWN_MODELS.has(code.toLowerCase()) && (/^[a-z]/.test(code) || !bodyOk)) t = t.slice(m[0].length - nxt.length);
    }
    const m4 = t.match(LINK_HEAD_CODE4);
    if (m4) {   // 頭の「D1976 P Canon」（appraise と同じ）
      const code = m4[1], nxt = m4[2].toLowerCase().replace(/^[.\-]+|[.\-]+$/g, "");
      const own = LINK_HEAD_BODY.test(code) && (LINK_BODY_BRANDS[code[0].toUpperCase()] || "").split(" ").includes(nxt);
      if ((C.brandsEn[nxt] || C.brandsJa.some(([ja]) => m4[2].startsWith(ja))) && !KNOWN_MODELS.has(code.toLowerCase()) && !own) t = t.slice(m4[0].length - m4[2].length);
    }
    if (hasBrand(t)) t = t.replace(LINK_HEAD_SYMNUM, "").replace(LINK_HEAD_HYPHEN, "");
    t = t.replace(LINK_DATE, " ").replace(LINK_MASKED_SERIAL, " ").replace(LINK_NCNR, " ").replace(LINK_MOUNT_JA, " ").replace(LINK_ACC_CODE, " ");
    if (/\d\s*mm/i.test(t)) {
      t = t.replace(LINK_EOS_FOR, " ");
      const f = t.match(LINK_FOCAL);
      if (f) { const end = f.index + f[0].length; t = t.slice(0, end) + t.slice(end).replace(LINK_FILTER, " "); }
    }
    t = t.replace(LINK_BRACKET_CODE, (all, code) => KNOWN_MODELS.has(code.toLowerCase().replace(/[^a-z0-9]/g, "")) ? all : " ");
    t = t.replace(LINK_MAKER_WORDS, " ");
    if (/(?<![A-Za-z])LEICA(?![A-Za-z])|ライカ/i.test(t)) t = t.replace(LINK_LEITZ, " ");
    t = t.trim();
    t = t.replace(LINK_HEAD_NUM, "");
    const m2 = t.match(LINK_HEAD_CODE2);
    if (m2 && !KNOWN_MODELS.has(m2[1].toLowerCase().replace(/[^a-z0-9]/g, "")) && hasBrand(t.slice(m2[0].length)) && /\d/.test(t.slice(m2[0].length))) t = t.slice(m2[0].length);
    const m3 = t.match(LINK_HEAD_CODE3);
    if (m3 && !KNOWN_MODELS.has(m3[1].toLowerCase()) && hasBrand(t.slice(m3[0].length)) && /\d/.test(t.slice(m3[0].length))) t = t.slice(m3[0].length);
    t = t.replace(LINK_SHOT, " ");
    t = t.replace(LINK_SYM_CODE, (all, code) => KNOWN_MODELS.has(code.toLowerCase()) ? all : " ");
    t = t.replace(LINK_SIZE, " ").replace(LINK_SLASH_CODE, " ").replace(LINK_SPEC_WORDS, " ");
    t = t.replace(LINK_ULTRASONIC, LINK_USM.test(t) ? " " : " USM ").replace(LINK_DI, " ").replace(LINK_AF_LENS, " ");
    if (/\d\s*mm/i.test(t)) t = t.replace(LINK_DUP_SPEC, " ");
    t = t.split("ブラックペイント").join(" Black Paint ").split("ブラッククローム").join(" Black Chrome ");
    if (LINK_LEICA.test(t)) t = t.split("沈胴").join(" Collapsible ");
    const fixed = (MQ && MQ.fixedLens && MQ.fixedLens.test(t)) || /[μµ]|ミュー/.test(t);
    if (!fixed) t = t.replace(LINK_ZOOM_LENS, " ");
    t = t.replace(LINK_SERIAL, " ").replace(LINK_WORD, " ");
    t = t.replace(LINK_HASH_CODE, " ").replace(LINK_TAIL_CODE, " ");
    t = t.replace(LINK_LONG_CODE, (all) => KNOWN_MODELS.has(all.toLowerCase()) ? all : " ");
    if (LINK_CANON_P.test(t) && LINK_CANON_P_BLACK.test(t)) t = t.replace(new RegExp(LINK_CANON_P_BLACK.source, "gi"), " ") + " Repainted";   // Canon P の黒は後塗りの型（appraise.link_prep）
    if (!fixed) t = t.replace(LINK_COLOR, " ");   // レンズ一体のコンパクトの色は型違いの語なので今のまま
    return t;
  }
  function linkQuery(title, query) {
    const base = title ? titleToQuery(title) : "";
    if (!title || (query && query !== base)) return [query || base, ""];   // 手で直した検索語などはそのまま
    const p = linkPrep(title);
    return [titleToQuery(p) || base, p];
  }
  // 数字1文字の型を補う（titleToQuery は1桁の数字を落とす）。余計な語を引いた後に足す（appraise.link_one_digit と同じ）
  function linkOneDigit(q, prepped) {
    const ws = String(q || "").split(" ").filter(Boolean);
    for (const m of String(prepped || "").matchAll(LINK_ONE_DIGIT)) {
      const word = LINK_ONE_DIGIT_JA[m[1]] || m[1].toLowerCase(), at = ws.findIndex((w) => w.toLowerCase() === word);
      if (at >= 0 && !ws.includes(m[2])) ws.splice(at + 1, 0, m[2]);
    }
    return ws.join(" ");
  }
  function queryForTitle(title, query) {   // appraise.query_for_title と同じ
    const lq = linkQuery(title, query), prepped = lq[1];
    query = lq[0];
    const t0 = String(title || "").normalize("NFKC");
    // レンズ固定のカメラで、後ろにレンズの仕様がある物だけ（Hasselblad 500C/M は除く）
    if (MQ && MQ.fixed.test(t0) && !/\bfor\b|用/i.test(t0) && /\d\s?mm/i.test(t0)) {
      const ws = [];
      for (const w of cleanQuery(ebaySearchQuery(query || titleToQuery(title), title)).split(" ").filter(Boolean)) {
        if (/^(\d+(?:-\d+)?mm|[Ff]\/?\d+(?:\.\d+)?)$/.test(w)) break;
        if (MQ.family.test(w) || /^[Aa]\d{1,2}[Mm]?$/.test(w) || (ws.length && prepped && LINK_FIXED_SKIP.has(w.toLowerCase()))) continue;
        ws.push(w);
      }
      // 型の名前（Mamiya 7 の 7 など、1桁で落ちる語）を補う
      const m = t0.match(MQ.fixed);
      for (const x of (m ? m[0].split(/\s+/) : [])) if (ws.length && !ws.some((w) => w.toLowerCase() === x.toLowerCase())) ws.splice(1, 0, x);
      if (ws.length >= 2) return linkOneDigit(ws.join(" "), prepped);
    }
    const q = query || titleToQuery(title);
    const cq = cleanQuery(ebaySearchQuery(q, title));
    return linkOneDigit(prepped ? linkExtra(cq, prepped) : cq, prepped);
  }
  function modelQuery(title) {
    if (!MQ) return "";   // 決まりが届いていない古いデータ（呼ぶ側が自分の決まりか titleToQuery に戻す）
    return modelWordsQ(titleToQuery(linkPrep(title), 20).split(" ").filter(Boolean)).join(" ");   // 下ごしらえは build_store.model_query と同じ（2026-12-03）
  }
  const pick = (set, pool) => [...set].filter((x) => pool.has(x)).sort().join("|");
  const ALL_TI = C.allTitanium || [];
  const premOf = (t) => {
    const ti = ALL_TI.some((m) => m.every((w) => t.has(w)));
    return [...t].filter((x) => PREMIUM.has(x) && !(ti && (x === "titanium" || x === "titan"))).sort().join("|");
  };
  // 限定・チタン・ゴールド・AF の語が片方にだけあれば別物。Sigma は「AF」を書いていない側に AF の時代の語（EX・DC・DG・HSM など）があれば「AF」の有無だけでは分けない（appraise.premium_conflict。2026-12-03）
  function premConflict(qt, rt) {
    const a = premOf(qt), b = premOf(rt);
    if (a === b) return false;
    const sa = a ? a.split("|") : [], sb = b ? b.split("|") : [];
    const diff = sa.filter((x) => !sb.includes(x)).concat(sb.filter((x) => !sa.includes(x)));
    if (diff.length === 1 && diff[0] === "af" && qt.has("sigma") && rt.has("sigma") && anyIn(sa.includes("af") ? rt : qt, SIGMA_AF_ERA)) return false;
    if (diff.length === 1 && diff[0] === "af" && afOnlyBody(qt, rt)) return false;   // AF のボディしか無い Nikon の型（F100・F5・F4. appraise.af_only_body。2026-12-16）
    return true;
  }
  const AF_ONLY_BODIES = new Set(C.afOnlyBodies || []), REC_DESC = new Set(C.recDescWords || []), REC_LENS_DESC = new Set(C.recLensDescWords || []), REC_SLR_DESC = new Set(C.recSlrDescWords || []), REC_FOR_RE = new RegExp(C.recFor || "(?!)", "i");
  // 横棒でつないだ語の部分（appraise.hyphen_parts。数字の入る語は分けない。2026-12-21）
  // Pentax 67 判のレンズの記録の「For 67 6x7 67II」（appraise.pentax67_same。2026-12-29 サトシ: MF名指しの Pentax 120mm 3.5）
  const PENTAX67 = new Set(["67", "6x7", "67ii"]);
  const p67Tail = new Map();   // 記録の題 → 焦点距離より後ろの語（記録ごとに分け直さない。2026-12-30 照合が約15倍遅くなっていた）
  const pentax67Same = (qt, rt, title) => {
    if (![...qt].some((t) => PENTAX67.has(t)) || !rt.has("pentax") || !qt.has("pentax")) return rt;   // 軽い条件を先に
    const key = title || "";
    if (!p67Tail.has(key)) { const mm = /\d\s*mm/i.exec(key); p67Tail.set(key, mm ? tokensOf(key.slice(mm.index + mm[0].length)) : new Set()); }
    const tail = p67Tail.get(key);   // 焦点距離より後ろの判の語だけ（appraise と同じ）
    if ([...tail].filter((t) => PENTAX67.has(t)).length < 2 || !lensy(rt) || !lensy(qt)) return rt;
    return new Set([...[...rt].filter((t) => !PENTAX67.has(t)), ...[...qt].filter((t) => PENTAX67.has(t))]);
  };
  // 出品「Tele-Apotessar」と記録「Tele ApoTessar」（appraise.hyphen_same。2026-12-29 サトシ: MF名指しの Hasselblad 500mm 8）
  const hyphenSame = (qt, rt) => {
    const ok = (t, other) => { const ps = t.split("-").filter(Boolean); return ps.length >= 2 && ps.every((x) => !/\d/.test(x) && x.length >= 3 && other.has(x)) ? ps : null; };
    const add = [];
    for (const t of qt) if (t.includes("-") && !rt.has(t)) { const ps = ok(t, rt); if (ps) add.push(...ps); }
    for (const t of rt) if (t.includes("-") && !qt.has(t)) { if (ok(t, qt)) add.push(t); }
    return add.length ? new Set([...qt, ...add]) : qt;
  };
  const hyphenParts = (ts) => { const out = []; for (const t of ts) { const zm = /^([a-h])\.(zuiko)$|^auto-([a-z]{1,2})$/.exec(t); if (zm) { out.push(...zm.slice(1).filter(Boolean)); continue; } if (t.includes("-") && !t.includes(":") && !/\d/.test(t)) for (const x of t.split("-")) if (x.length >= 3) out.push(x); } return out; };
  function afOnlyBody(qt, rt) {   // 両方が Nikon のボディで、同じ「AF のボディしか無い型」の語を持つか（appraise.af_only_body）
    if (lensy(qt) || lensy(rt) || !qt.has("nikon") || !rt.has("nikon")) return false;
    const a = [...qt].filter((t) => AF_ONLY_BODIES.has(t)).sort().join("|"), b = [...rt].filter((t) => AF_ONLY_BODIES.has(t)).sort().join("|");
    return !!a && a === b;
  }

  // カタカナの間の横棒は長音（「ケ-ス」。appraise.detect_flags と同じ。2026-11-26）
  // 別の機種の型を3つ以上並べただけの商品名は対応機種の一覧（appraise.model_list_title と同じ。2026-12-03）
  const MODEL_LIST_SKIP = new RegExp(C.modelListSkip || "^", "i"), MODEL_LIST_WORD = new RegExp("^(?:" + (C.modelListWord || "(?!)") + ")$");
  function modelListTitle(title) {
    const t = String(title || "").normalize("NFKC");
    if (MODEL_LIST_SKIP.test(t)) return false;
    let run = new Set();
    for (const w of t.split(/\s+/).filter(Boolean)) {
      if (MODEL_LIST_WORD.test(w)) { run.add(w.toLowerCase().replace(/-/g, "")); if (run.size >= 3) return true; } else run = new Set();
    }
    return false;
  }
  function detectFlags(title) {
    const t = String(title || "").replace(/(?<=[ァ-ヶ])[-‐‑–—−－ｰ](?=[ァ-ヶ])/g, "ー");
    let flags = FLAG_RES.filter(([, re]) => re.test(t)).map(([n]) => n);
    if (flags.includes("付属品のみ?")) {  // 本体と一緒に並べた付属品の語だけなら付けない（appraise.detect_flags と同じ）
      const t2 = dropBodyAccessories(t);
      if (t2 !== t && !FLAG_RES.find(([n]) => n === "付属品のみ?")[1].test(t2)) flags = flags.filter((n) => n !== "付属品のみ?");
    }
    if (!flags.includes("付属品のみ?") && modelListTitle(t)) flags.push("付属品のみ?");
    return flags;
  }

  // 焦点距離（50mm・5cm）があればレンズ
  const lensy = (set) => has(set, (t) => t.endsWith("mm") || /^\d{1,2}(?:\.\d+)?cm$/.test(t));
  // ボディ＋レンズの組と読む出品（「w/ レンズ」・区切りの無い Leica のバルナック型。appraise.body_lens_query・leica_body_lens と同じ。式は consts.gates。2026-12-03）
  const PAIR_W_RE = new RegExp(G.pairW || "(?!)", "i"), LEICA_BODY_RE = new RegExp(G.leicaBody || "(?!)"), LEICA_WORD_RE = /leica|leitz|ライカ|ライツ/i, LENS_LEN_RE = /\d\s*(?:mm|cm)(?![a-z])/i;
  function leicaBodyLens(title) {
    const t = normTitle(title || "");
    return LEICA_WORD_RE.test(t) && LENS_LEN_RE.test(t) && LEICA_BODY_RE.test(t);
  }
  // レンズキットの語（キット・doubleZoomKIT・LensKit。appraise.KIT_WORD_RE。2026-12-18）の出品も組と読む（キットの記録を当ててよい）
  const KIT_WORD_RE = new RegExp(G.kitWord || "(?!)", "i");
  const bodyLensQuery = (query) => { const t = normTitle(query || ""); return PAIR_W_RE.test(t) || leicaBodyLens(query) || KIT_WORD_RE.test(t); };
  // 機種名の無い記録（メーカー・色・焦点距離・F値だけ）は、レンズの語の無いカメラ本体の出品に当てない（appraise.camera_listing・bare_lens_record と同じ）
  const CAMERA_WORD_RE = new RegExp(G.cameraWord || "(?!)", "i"), LENS_WORD_RE = new RegExp(G.lensWord || "(?!)", "i"), LENS_SPEC_RE = /^(?:f?\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?(?:mm|cm)?|f)$/i;
  function cameraListing(title) {
    const t = normTitle(title || "");
    return CAMERA_WORD_RE.test(t) && !LENS_WORD_RE.test(t);
  }
  const bareLensRecord = (rt) => lensy(rt) && [...rt].every((t) => BRAND_SET.has(t) || COLORS.has(t) || LENS_SPEC_RE.test(t));
  // 型の語の片寄り（appraise.code_words・model_word_conflict・COMPACT_Q_RE と同じ。2026-12-08 AM-100 に「Olympus mju I 35mm Point & Shoot」）
  const COMPACT_Q_RE = new RegExp(G.compactWord || "(?!)", "i");
  const codeWords = (set) => new Set([...set].filter((t) => /[a-z]/.test(t) && /\d/.test(t) && !LENS_SPEC_RE.test(t) && !MARK_TOKENS.includes(t) && !t.startsWith("g:")).map((t) => t.replace(/-/g, "")));
  function modelWordConflict(qt, rt) {
    const qHead = new Set([...qt].map((t) => t.split("-")[0]));
    if (![...rt].some((t) => { const h = t.split("-")[0]; return Object.prototype.hasOwnProperty.call(LINE_WORDS, h) && !qHead.has(h); })) return false;
    const rFlat = new Set([...rt].map((t) => t.replace(/-/g, "")));
    const qc = [...codeWords(qt)];   // 型の語が1つも記録に無い時だけ（appraise.model_word_conflict）
    return qc.length > 0 && !qc.some((t) => rFlat.has(t));
  }
  const RANGEFINDER_Q = new RegExp(C.rangefinder || "(?!)", "i"), SLR_MOUNTS = new Set(C.slrMounts || []);
  const CONTAX_BODY_Q = new RegExp(C.contaxBody || "(?!)", "i"), CONTAX_BODY_WORDS = new Set(C.contaxBodyWords || []);
  // フィルムの判の mm（appraise.film_mm_tokens と同じ。2026-12-15）: 「Leica M3 35mm Rangefinder Film Camera」の 35mm は焦点距離でない
  const FILM_MM_F_AFTER_RE = /^\s*(?:f\s*\/?\s*\d|1\s*:\s*\d)/i;
  function filmMm(text) {
    const t = normTitle(text), film = new Set(), lens = new Set();
    if (LENS_WORD_RE.test(t)) return film;
    for (const m of t.matchAll(/(?<![\d.])(\d+(?:-\d+)?)\s*mm(?![a-z])/gi)) {
      const rest = t.slice(m.index + m[0].length);
      if (FILM_AFTER_RE.test(rest)) film.add(m[1] + "mm");
      else if (FILM_MM_F_AFTER_RE.test(rest)) lens.add(m[1] + "mm");
    }
    for (const x of lens) film.delete(x);
    return film;
  }
  const minusSet = (a, b) => new Set([...a].filter((t) => !b.has(t)));
  // 3つ以上の会社のメーカー名が並ぶ出品は型が決まらない（appraise.multi_brand_listing・BRAND_FAMILY。2026-12-19）
  const multiBrand = (ts) => new Set([...ts].filter((t) => BRAND_SET.has(t)).map((t) => (C.brandFamily || {})[t] || t)).size >= 3;
  // フィルムとデジタルの両方にある系統の名前（IXY）が片方にだけある（appraise.line_one_sided。2026-12-19）
  const lineOneSided = (qt, rt) => Object.entries(C.lineOneSided || {}).some(([w, same]) =>
    (qt.has(w) && !same.some((x) => rt.has(x))) || (rt.has(w) && !same.some((x) => qt.has(x))));
  // 区切りの無いボディ＋レンズの組（appraise.body_in_lens・BODY_IN_LENS。2026-12-19b）: 焦点距離より前のボディの型の名前. メーカーの語がある時だけ
  const BIL_RE = Object.entries(C.bodyInLens || {}).map(([b, p]) => [b, new RegExp((C.bodyInLensGuard || "(?!)").replace("{}", p), "gi")]);
  const FOCAL_LEN_RE = new RegExp(C.focalLen || "(?!)", "gi");
  function bodyInLens(title, tokens) {
    const t = normTitle(title);
    let cut = -1;
    for (const m of t.matchAll(FOCAL_LEN_RE)) { if (!FILM_AFTER_RE.test(t.slice(m.index + m[0].length))) { cut = m.index; break; } }
    if (cut < 0) return [];
    const pre = t.slice(0, cut), out = new Set();
    for (const [b, rx] of BIL_RE) if (tokens.has(b)) for (const m of pre.matchAll(rx)) out.add(m[0].replace(/[\s-]/g, "").toLowerCase());
    return [...out].sort();
  }
  // 記録の帯（appraise.band_filter。2026-12-19b）: 難の記録・黒と黒でない記録の混ざり・元箱の記録を、同じ根拠の段の中で分ける
  const REC_DEFECT_RE = new RegExp(C.recDefect || "(?!)", "i"), REC_BOX_RE = new RegExp(C.recBox || "(?!)", "i");
  function bandFilter(query, qt, rows) {
    const q = normTitle(query), note = (r) => normTitle(`${r.title || ""} ${r.source || ""}`);
    const blackOf = (r) => { const ts = r.tset || new Set(r.tokens || []); return ts.has("black") || ts.has("blackpaint"); };
    if (!REC_DEFECT_RE.test(q)) { const keep = rows.filter(([, r]) => !REC_DEFECT_RE.test(note(r))); if (keep.length) rows = keep; }
    const blk = rows.filter(([, r]) => blackOf(r));
    if (blk.length && blk.length < rows.length) rows = (qt.has("black") || qt.has("blackpaint")) ? blk : rows.filter(([, r]) => !blackOf(r));
    if (!REC_BOX_RE.test(q)) { const keep = rows.filter(([, r]) => !REC_BOX_RE.test(note(r))); rows = keep.length ? keep : (rows.length === 1 ? [] : rows); }
    return rows;
  }

  // 2026-12-20 ワニノコの漏斗・週1の相場メモの照らし（appraise.soft_var_tokens・compact_lens_spec・contax_system_soft と同じ）
  const CONTAX_G = ["g", "g1", "g2", "biogon", "hologon"], CONTAX_CY = ["distagon", "cy", "mmj", "aej", "aeg", "mmg"];
  function contaxSystemSoft(qt, rt) {
    if (!(qt.has("contax") && rt.has("contax") && lensy(qt) && lensy(rt))) return "";
    const sys = (ts) => (CONTAX_G.some((w) => ts.has(w)) ? "g" : "") + (CONTAX_CY.some((w) => ts.has(w)) ? "cy" : "");
    const sq = sys(qt), sr = sys(rt);
    if ((sq === "g" || sq === "cy") && (sr === "g" || sr === "cy") && sq !== sr) return "hard";
    return !!sq !== !!sr ? "soft" : "";
  }
  function softVarTokens(qt, rt) {
    const out = new Set();
    for (const g of C.variantGroups || []) {
      if (!(g.soft_one || g.soft_both) || !g.ctx.some((c) => qt.has(c) || rt.has(c))) continue;
      for (const v of Object.keys(g.vars)) if (qt.has(v) !== rt.has(v)) out.add(v);
    }
    return out;
  }
  function compactLensSpec(qt, r, rt) {
    const none = new Set();
    if (lensy(qt) || !COMPACT_Q_RE.test(r.title || "")) return none;
    const spec = new Set([...rt].filter((t) => /^(?:[\d.\-]+mm|f\d[\d.\-]*|\d{1,2}(?:\.\d+)?cm)$/.test(t)));
    if (!spec.size) return none;
    const codes = [...rt].filter((t) => !spec.has(t) && /[a-z]/.test(t) && /\d/.test(t) && !t.startsWith("iso"));
    if (codes.length && codes.every((t) => qt.has(t))) return spec;
    const series = G.compactSeries || [];
    const rest = [...rt].filter((t) => !spec.has(t) && !BRAND_SET.has(t) && !REC_DESC.has(t) && !COLORS.has(t) && t !== "compact");
    const b35 = rt.has("35mm") && ![...rt].some((t) => t !== "35mm" && (t.endsWith("mm") || /^(?:\d{1,2}(?:\.\d+)?cm|f\d(?:\.\d+)?)$/.test(t)));
    if (b35 && rest.some((t) => !series.includes(t)) && rest.every((t) => qt.has(t))) return spec;
    return none;
  }

  // レンズ一体のカメラ（Autocord・Konica III・Pen W）のボディの記録と、焦点距離・F値を書いた本体の出品（appraise.fixed_lens_body_spec。2026-12-26）
  const FIXED_LENS_EXTRA_RE = new RegExp("^(?:" + (G.fixedLensExtra || "(?!)") + ")$");
  const FOR_WORD_RE = new RegExp(G.forWord || "(?!)", "i");
  function fixedLensBodySpec(query, qt, rt) {
    const none = new Set();
    if (!lensy(qt) || lensy(rt) || !(G.fixedLensBodies || []).some((ws) => ws.every((w) => rt.has(w) && qt.has(w)))) return none;
    if (ACCESSORY_RE.test(query || "") || ACCESSORY_Q_RE.test(query || "") || FOR_WORD_RE.test(normTitle(query || ""))) return none;
    const core = [...rt].filter((t) => !BRAND_SET.has(t) && !COLORS.has(t) && !REC_DESC.has(t));
    const extra = [...qt].filter((t) => !rt.has(t));
    if (!core.length || !core.every((t) => qt.has(t)) || !extra.every((t) => FIXED_LENS_EXTRA_RE.test(t))) return none;
    return new Set(extra.filter((t) => /^(?:[\d.\-]+mm|f\d[\d.\-]*|\d{1,2}(?:\.\d+)?cm)$/.test(t)));
  }
  // 型に数字の無いボディ（Nikon F）の記録と、判の「35mm」だけがレンズの語の本体の出品（appraise.bare_body_35mm。2026-12-26）
  const BODY_WORD_RE = new RegExp(G.bodyWord || "(?!)", "i");
  function bareBody35(query, qt, rt, bare35, recTitle) {
    if (!(lensy(qt) && bare35(qt)) || lensy(rt) || [...rt].some((t) => /\d/.test(t))) return false;
    const t = normTitle(query || "");
    if (!(BODY_WORD_RE.test(t) || CAMERA_WORD_RE.test(t)) || LENS_WORD_RE.test(t) || ACCESSORY_RE.test(t) || FOR_WORD_RE.test(t)) return false;
    if (COMPACT_Q_RE.test(t) || COMPACT_Q_RE.test(recTitle || "")) return false;   // レンズ一体のコンパクト（μ・Tiara）は今までどおり
    const core = [...rt].filter((w) => !BRAND_SET.has(w) && !COLORS.has(w) && !REC_DESC.has(w));
    return core.length > 0 && core.every((w) => qt.has(w));
  }

  // ボディの型の語が違う（appraise.set_body_model_conflict・SET_BODY_MODELS。2026-12-21 「Nikon FA + New Nikkor 50mm」に「Nikon SP + 50mm 1.4」）
  const EXTRA_FLASH_RE = new RegExp(G.extraFlash || "(?!)", "i"), BODY_CTX_RE = new RegExp(G.bodyCtx || "(?!)", "i");
  function setBodyModelConflict(qt, rt, qBodyCtx, rBodyCtx) {
    for (const g of G.setBodyModels || []) {
      if (!qt.has(g.brand) || !rt.has(g.brand) || !g.need.every((t) => qt.has(t) && rt.has(t))) continue;
      if (g.one && !(qBodyCtx && rBodyCtx)) continue;
      const a = g.words.filter((t) => qt.has(t)), b = g.words.filter((t) => rt.has(t));
      if ((g.one ? (a.length || b.length) : (a.length && b.length)) && a.join(" ") !== b.join(" ")) return true;
    }
    return false;
  }
  function zmContaxConflict(qt, rt) {   // Zeiss ZM（ライカ M）と Contax は別のマウント（appraise.zm_contax_conflict。2026-12-21）
    if (qt.has("zm") === rt.has("zm")) return false;
    return (qt.has("zm") ? rt : qt).has("contax");
  }

  function matchRefs(query, refs) {
    const qt0 = tokensOf(query);
    if (!qt0.size) return [];
    if (multiBrand(qt0)) return [];
    const qmm0 = lensy(qt0), qFilm = new Set([...filmMm(query)].filter((t) => qt0.has(t)));
    const qt = qt0, qmm = qmm0;   // 行ごとに外す時は for の中の qt・qmm
    const qAcc = ACCESSORY_RE.test(query);
    const qFinder = FINDER_Q_RE.test(query);
    const qSet = isSetTitle(query) || bodyLensQuery(query), qMf = mfSetTitle(query), qAccQ = ACCESSORY_Q_RE.test(query), qCam = cameraListing(query);
    const qSeries = (G.compactSeries || []).some((w) => qt0.has(w));   // μ・Stylus・Trip の出品（appraise.match_sales の qseries。2026-12-17）
    const qCompact = ((COMPACT_Q_RE.test(query) && codeWords(qt).size > 0) || [...qt].some((t) => /^[a-z]{1,3}-\d{1,4}[a-z]{0,2}$/.test(t))) && !LENS_WORD_RE.test(query);   // appraise.HYPHEN_CODE_RE と同じ
    // ボディ＋レンズの組の出品にはレンズ単品の記録を当てない（appraise.match_sales の qbody と同じ。2026-12-07）
    const setBodyPart = (part) => { const p = String(part || "").replace(/#\S+/g, " "); return !lensy(tokensOf(p)) && !ACCESSORY_RE.test(p) && /[A-Za-z]\d|\d[A-Za-z]/.test(p); };
    // 数字の無いボディの型（Canon P・Nikon F・Pen-F. appraise.bare_body_part。2026-12-19c）
    const bareBodyPart = (part) => { const m = BARE_BODY_PART_RE.exec(String(part || "").replace(/#\S+/g, " ")); return !!m && hasBrand(m[1]) && !ACCESSORY_RE.test(m[1]); };
    const qBody = qSet && (setPartsLoose(query).some(setBodyPart) || normTitle(query).split(/\s*[＋+]\s*|\s\/\s/).some(bareBodyPart));
    const qBodyCtx = BODY_CTX_RE.test(query) || !qmm0;   // appraise.match_sales の qbodyctx（2026-12-21）
    const qRf = RANGEFINDER_Q.test(query), qCxBody = qmm && qt.has("contax") && CONTAX_BODY_Q.test(normTitle(query));   // appraise.match_sales の qrf・qcxbody
    const qMulti = multiQty(query);   // 同じ物の複数（×2・2台。appraise.match_sales の qmulti。2026-12-19c）
    const qBil = qmm0 && bodyInLens(query, qt0).length > 0;   // 区切りの無いボディ＋レンズの組（appraise.match_sales の qbil。2026-12-19b）
    let scored = [];
    const soft = [];   // 出品に型の語が無く、記録に書き忘れのある型の語がある物（appraise.match_sales と同じ）
    // 商品名の「35mm」を判の説明として外した本体の出品: 記録の焦点距離・F値の無い「35mm」も判の説明と読む（appraise.match_sales の q35・bare_35mm。2026-12-15）
    const q35 = !qt0.has("35mm") && /(?<![\d.])35\s*mm/i.test(normTitle(query));   // 焦点距離のある出品は、その記録の時だけ出品の側に 35mm を戻す
    const bare35 = (ts) => ts.has("35mm") && ![...ts].some((t) => t !== "35mm" && (t.endsWith("mm") || /^(?:\d{1,2}(?:\.\d+)?cm|f\d(?:\.\d+)?)$/.test(t)));
    for (const r of refs) {
      let qt = qt0, qmm = qmm0, rt = r.tset || (r.tset = new Set(r.tokens));
      rt = pentax67Same(qt, rt, r.title); qt = hyphenSame(qt, rt);   // Pentax 67 判の語・「Tele-Apotessar」と「Tele ApoTessar」（appraise.pentax67_same・hyphen_same。2026-12-29）
      if (q35 && bare35(rt)) { if (qmm0) qt = new Set([...qt0, "35mm"]); else { rt = new Set(rt); rt.delete("35mm"); } }
      if ([...qt].some((t) => THIRD.has(t) && !rt.has(t) && (qmm || !(C.thirdLensOnly || []).includes(t)))) continue;  // 12/3 に足した会社はレンズの出品の時だけ
      if ([...rt].some((t) => THIRD.has(t) && !qt.has(t))) continue;  // 逆向き（記録が社外レンズで、出品にその会社名が無い）
      let rb = [...rt].filter((t) => BRAND_SET.has(t));
      // Leitz は Leica の会社の名前（Leitz Minolta は別. appraise.match_sales。2026-12-21）
      if (rb.length === 1 && rb[0] === "leica" && qt.has("leitz") && !qt.has("minolta") && !rt.has("minolta")) rb = [];
      if (rb.length && !rb.some((t) => qt.has(t))) continue;
      if (zmContaxConflict(qt0, rt)) continue;   // 2026-12-21
      if (qt0.has("g:nk-ltm") && !rt.has("nikon") && !rt.has("nikkor")) continue;   // Nikon の L39 用レンズに Nikon の名の無い記録（appraise.nikon_ltm_conflict。2027-01-01）
      if (EXTRA_FLASH_RE.test(r.title || "") && !EXTRA_FLASH_RE.test(query)) continue;   // 記録にだけストロボ（appraise.EXTRA_FLASH_RE。2026-12-21）
      if (r.bodyCtx === undefined) r.bodyCtx = BODY_CTX_RE.test(r.title || "") || !lensy(new Set(r.tokens || []));
      if (setBodyModelConflict(qt0, rt, qBodyCtx, r.bodyCtx)) continue;   // ボディの型の語が違う（2026-12-21）
      if ((G.compactSeries || []).some((w) => rt.has(w)) && !qSeries) continue;   // シリーズの語（μ）が記録にだけある（appraise.match_sales。2026-12-20）
      let cs = null;
      if (qmm !== lensy(rt)) {   // 本体の出品の判の「35mm」・レンズ一体のコンパクトの記録の焦点距離（appraise.match_sales。2026-12-20）
        const rd = [...rt].filter((t) => /\d/.test(t));
        const cz = !lensy(rt) && (COMPACT_Q_RE.test(r.title || "") || ["mju", "stylus", "trip"].some((w) => rt.has(w))) ? [...qt].filter((t) => { const m = /^\d+(?:\.\d+)?-(\d+)mm$/.exec(t); return m && (rt.has(m[1]) || rt.has(m[1] + "vf")) && (qt.has(m[1]) || qt.has(m[1] + "vf")); }) : [];   // μ の記録・170VF の型も（appraise.compact_zoom_q。2026-12-27）
        if (qmm && bare35(qt) && rd.length && rd.every((t) => qt.has(t))) { qt = new Set(qt); qt.delete("35mm"); qmm = lensy(qt); }
        else if (bareBody35(query, qt, rt, bare35, r.title)) { qt = new Set(qt); qt.delete("35mm"); qmm = lensy(qt); }   // 型に数字の無いボディの判の「35mm」（2026-12-26）
        else if (fixedLensBodySpec(query, qt, rt).size) { qt = minusSet(qt, fixedLensBodySpec(query, qt, rt)); qmm = lensy(qt); }   // レンズ一体のカメラの焦点距離・F値（2026-12-26）
        else if (cz.length) { qt = minusSet(qt, new Set(cz)); qmm = lensy(qt); }   // コンパクトの出品のズーム（appraise.compact_zoom_q。2026-12-21）
        else { cs = compactLensSpec(qt, r, rt); if (cs.size) rt = minusSet(rt, cs); }
      }
      if (qmm !== lensy(rt)) {
        // 片方だけがフィルムの判の mm（「35mm Film Camera」）でレンズと読まれていたら、外して比べ直す（ボディどうし。appraise.match_sales と同じ）
        if (r.film === undefined) r.film = new Set([...filmMm(r.title || "")].filter((t) => rt.has(t)));
        if (r.compact === undefined) r.compact = COMPACT_Q_RE.test(r.title || "");   // レンズ一体のコンパクトは今までどおり
        if (!(qFilm.size || r.film.size) || lensy(minusSet(qt, qFilm)) !== lensy(minusSet(rt, r.film)) || COMPACT_Q_RE.test(query) || r.compact) continue;
        qt = minusSet(qt, qFilm); rt = minusSet(rt, r.film); qmm = lensy(qt);
      }
      if (r.acc && !qAcc) continue;
      if (r.accq === undefined) r.accq = ACCESSORY_Q_RE.test(r.title || "");
      if (r.accq !== qAccQ) continue;
      if (r.finder === undefined) r.finder = FINDER_REC_RE.test(r.title || "");
      if (r.finder && !qFinder) continue;   // 外付けのファインダーの記録は、ファインダーでない出品に当てない（appraise.FINDER_REC_RE。2026-12-07 Mamiya 50mm finder）   // ワインダー・モータードライブ・「〜用」のファインダー／マガジンの単品は、片方だけが付属品なら当てない
      if ((qCam || qCompact || qSeries) && bareLensRecord(rt)) continue;   // 機種名の無い記録は、カメラ本体の出品に当てない（コンパクトの語でも。2026-12-08）
      if (qRf && [...rt].some((t) => SLR_MOUNTS.has(t)) && ![...qt].some((t) => SLR_MOUNTS.has(t))) continue;   // レンジファインダーに一眼レフ用レンズの記録（2026-12-09）
      if (qCxBody && lensy(rt) && ![...rt].some((t) => CONTAX_BODY_WORDS.has(t))) continue;   // Contax のボディ＋レンズにレンズ単品の記録（2026-12-09）
      if (qMulti && !multiQty(r.title || "")) continue;   // 同じ物の複数に1点の記録（appraise.multi_qty。2026-12-19c）
      if (FIXED_LENS_CAMS.some((w) => qt0.has(w) !== rt.has(w)) && (qmm0 || lensy(rt))) continue;   // レンズ一体のカメラとレンズの記録（appraise.FIXED_LENS_CAMS。2026-12-19c）
      if (qmm && lensy(rt)) {   // 区切りの無いボディ＋レンズの組とレンズ単品は別（appraise.BODY_IN_LENS。2026-12-19b）
        if (r.bil === undefined) r.bil = bodyInLens(r.title || "", new Set(r.tokens || [])).length > 0;
        if ((qBil && !r.bil && !r.setBody) || (r.bil && !qBil && !qSet)) continue;
      }
      if (qSet && qMf && !r.setBody) continue;   // 中判のボディ＋レンズの組には、レンズだけ・ボディだけの記録を当てない
      if (qBody && !r.setBody && lensy(rt)) continue;
      // ボディ＋レンズの組の売値は単品に当てない。ボディの名前が全部この商品名にある（レンズ一体のコンパクト）ときだけ当てる（appraise.set_body_words。2026-12-01）
      if (r.setBody && !qSet && !(r.setBody.length && r.setBody.every((t) => qt.has(t)))) continue;
      if (premConflict(qt, rt)) continue;  // appraise.premium_conflict（CONTAX T2 は「チタン」の語で分けない。Sigma の AF の語は AF の時代の語があれば見ない）
      if ((qt.has("nonai") && (rt.has("ai") || rt.has("ai-s"))) || (rt.has("nonai") && (qt.has("ai") || qt.has("ai-s")))) continue;
      if (generationConflict(qt, rt)) continue;  // appraise.generation_conflict（Tamron の Di II の II は世代ではない）
      if (lineOneSided(qt, rt)) continue;   // appraise.line_one_sided（2026-12-19）
      if (mjuVariant(qt) !== mjuVariant(rt)) continue;  // μ の Zoom の型と単焦点は別物（appraise.mju_variant）
      if (linesConflict(qt, rt)) continue;  // XA と XA1、α7 と α7 II、Sigma の EX と Art は別物（appraise.lines_conflict）
      if (modelWordConflict(qt, rt)) continue;  // 記録にだけシリーズの語・出品にだけ型の語（appraise.model_word_conflict。2026-12-08）
      if (seriesOf(qt, qmm) !== seriesOf(rt, lensy(rt))) continue;
      // 社外レンズは mount3Of で見る（片方にだけマウントがある時は印つきで残す）. 純正レンズは今までどおり（appraise.match_sales。2026-12-03）
      const third = MOUNT3_MAKERS.some((w) => qt.has(w) && rt.has(w)), mlist = (s) => mountOf(s).split(",").filter(Boolean);
      let mqs = mountOf(qt), mrs = mountOf(rt);   // 「NIKKOR-N.C Auto」は F マウント（appraise.nikon_auto_f。2026-12-27）
      if (!mqs && mrs === "F" && nikonAutoF(qt)) mqs = mrs; else if (!mrs && mqs === "F" && nikonAutoF(rt)) mrs = mqs;
      if (qmm && ((third ? differ(mlist(qt), mlist(rt)) : mqs !== mrs) || (leicaMountOf(qt) && leicaMountOf(rt) && leicaMountOf(qt) !== leicaMountOf(rt)))) continue;
      { const zq = zeissMountOf(qt), zr = zeissMountOf(rt); if (zq && zr && zq !== zr) continue; }   // Zeiss の ZF.2 と C/Y（appraise.zeiss_mount_of。2026-12-31）
      if (bodyLensConflict(qt, rt)) continue;   // appraise.body_lens_conflict（2026-12-31）
      if (qmm && formatOf(qt) !== formatOf(rt)) continue;  // 110・645・67 判のレンズと 35mm 判のレンズは別物（appraise.format_of）
      if (variantsConflict(qt, rt)) continue;
      // 実績側の英字の語（メーカー・レンズ銘など）が1つも無ければ別物（YASHICA 35mm 2.8 に ALPA 35mm 2.8 が当たっていた）
      if (![...rt].some((t) => !/\d/.test(t) && !COLORS.has(t) && !MARK_TOKENS.includes(t) && qt.has(t))) continue;
      // 型の無い出品に、書き忘れのある型の記録（soft）: その型の語は「そろうこと」と重なりの割合に数えない（appraise.match_sales）
      const lmq = leicaMountOf(qt), lmr = leicaMountOf(rt);
      const lm1 = !!lmr && (!lmq || lmq === lmr);   // Leica のマウントは記録にだけ書いてあれば・同じマウントなら数えない（appraise.match_sales と同じ。2026-12-09・12-16）
      const m42 = rt.has("m42") && pentaxMount(qt).includes("M42");   // Takumar は M42（2026-12-16）
      const m645 = rt.has("m645") && qt.has("645") && lensy(rt);   // 記録の「for M645」（appraise.match_sales。2026-12-21）
      const isSoft = bodyTypeConflict(qt, rt) === "soft", m3 = mount3OneSided(qt, rt);
      const vsoft = isSoft ? softVarTokens(qt, rt) : new Set();   // 片方にだけある版の語（ISO400・前期。2026-12-20）
      const cz = qt.has("contax") && rt.has("contax"), nk = qt.has("nikon") && rt.has("nikon") && lensy(rt);   // Contax の Carl Zeiss・Nikon の Nikkor（2026-12-20）
      const lz = qt.has("leica") && rt.has("leica");   // Leica の Leitz（2026-12-21）
      const h66 = qt.has("hasselblad") && rt.has("hasselblad") && !formatOf(qt).length;   // Hasselblad の「6x6」は判の説明（appraise.match_sales。2026-12-30）
      const skip = (t) => WEAK_TOKENS.has(t) || (isSoft && SOFT_TOKENS.has(t)) || (m3 && MOUNT3_SKIP.has(t)) || (lm1 && !!(MOUNTS.leica || {})[t]) || (m42 && t === "m42") || (m645 && t === "m645")
        || vsoft.has(t) || (cz && (t === "carl" || t === "zeiss")) || (nk && t === "nikkor") || (lz && t === "leitz") || (h66 && t === "6x6");
      const digits = new Set([...rt].filter((t) => /\d/.test(t) && !skip(t)));
      if (!sub(digits, qt)) continue;
      if (!digits.size) {
        const slrB = rt.has("slr") && !lensy(minusSet(rt, filmMm(r.title || ""))) && !lensy(qt);   // 一眼のボディの記録の MF・C/Y Mount（appraise.slr_body_rec。2026-12-23）
        const core = new Set([...rt].filter((t) => !COLORS.has(t) && !WEAK_TOKENS.has(t) && !LENS_GEN_TOKENS.includes(t) && !REC_DESC.has(t) && !(isSoft && SOFT_TOKENS.has(t)) && !vsoft.has(t) && !(slrB && REC_SLR_DESC.has(t))));
        if (![...core].some((t) => !BRAND_SET.has(t)) || !sub(core, qt)) continue;
      }
      let counted = new Set([...rt].filter((t) => !MARK_TOKENS.includes(t) && !skip(t)));  // 印の語（di-ii・da* など）は重なりの割合に数えない（appraise.match_sales）
      if (!counted.size) counted = rt;
      let score = inter(counted, qt) / counted.size;
      if (score < 0.6 && (!isSoft || vsoft.size)) {
        // 記録の説明の語（Film Camera・Point & Shoot）を除いた残りの語が出品に全部ある時だけ当てる（appraise.REC_DESC_WORDS。2026-12-16）
        const bothLens = lensy(rt) && lensy(qt);   // レンズどうしは MF・Wide・hood なども説明の語（appraise.REC_LENS_DESC_WORDS。2026-12-21）
        if (bothLens && r.forw === undefined) { const fm = REC_FOR_RE.exec(r.title || ""); r.forw = fm ? new Set([...tokensOf(fm[1]), "for"]) : new Set(); }   // 記録の「for M645 645 Pro TL」（appraise.REC_FOR_RE。2026-12-21）
        const slrBody = rt.has("slr") && !lensy(minusSet(rt, filmMm(r.title || ""))) && !lensy(qt);   // 一眼のボディの記録の MF・C/Y Mount（appraise.REC_SLR_DESC_WORDS。2026-12-23）
        const rest = [...counted].filter((t) => !REC_DESC.has(t) && !COLORS.has(t) && !(slrBody && REC_SLR_DESC.has(t)) && !(bothLens && (REC_LENS_DESC.has(t) || r.forw.has(t))));   // 色は bandFilter が見る（2026-12-20）
        const qRest = bothLens ? new Set([...qt, ...hyphenParts(qt)]) : qt;   // 「Super-TAKUMAR」と「Super Takumar」（appraise.hyphen_parts。2026-12-21）
        if (r.tlens === undefined) { const tt = tokensOf(r.title || ""); r.tlens = lensy(minusSet(tt, filmMm(r.title || ""))); }   // 検索語で切れたレンズの組（appraise.rec_title_lens_gap）
        if (rest.length && rest.length !== counted.size && rest.every((t) => qRest.has(t)) && !(r.tlens && !lensy(rt) && !(cs && cs.size)) && (lensy(rt) || !LENS_WORD_RE.test(query))) score = 0.6;   // レンズの語もある出品（組かもしれない）にはボディの記録を使わない
      }
      if (score >= 0.6) (isSoft ? soft : scored).push([score, r]);
    }
    // 型の無い出品: 型の無い記録があればそれだけ. 1つも無い時は今までどおり型のある記録も当てる（返す配列に soft の印）
    // Canon F-1 の型の無い出品（strict）は、型の無い記録も確認してから（appraise.strict_unclear。2026-12-18）
    const noPlain = !scored.length;
    if (noPlain) scored = soft;
    const useSoft = noPlain || strictUnclear(qt0);
    for (const tier of [0, 1, 2, 3]) {  // 3 = リサーチ（推定）
      const c = bandFilter(query, qt0, scored.filter(([, r]) => r.tier === tier));   // 難・色・元箱の帯（appraise.band_filter。2026-12-19b）
      if (c.length) { const out = c.sort((a, b) => b[0] - a[0]).slice(0, 10).map(([, r]) => r); if (useSoft) out.soft = true; return out; }
    }
    return [];
  }

  function matchKantei(title) {
    const t = title.normalize("NFKC").toLowerCase();
    const qt = tokensOf(title);
    const qmm = lensy(qt);
    for (const r of KANTEI) {
      if (!r.re.every((re) => re && re.test(t))) continue;
      const rt = new Set(r.tokens);
      if ([...qt].some((x) => THIRD.has(x) && !rt.has(x))) continue;
      if (qt.has("nonai") && (rt.has("ai") || rt.has("ai-s"))) continue;
      // 付属品の出品に本体の表の行を当てない（appraise.match_kantei と同じ. 2026-12-30）
      if (ACCESSORY_RE.test(r.title || "") && !ACCESSORY_RE.test(title)) continue;
      if (ACCESSORY_Q_RE.test(r.title || "") !== ACCESSORY_Q_RE.test(title)) continue;
      if (qmm !== lensy(rt)) continue;
      if (linesConflict(qt, rt)) continue;  // appraise.match_kantei と同じ
      const model = [...rt].filter((x) => /\d/.test(x) && !x.endsWith("mm") && !x.startsWith("f"));
      if (model.length && !model.every((x) => qt.has(x))) continue;
      // 焦点距離・F値は表の側の値がタイトルに全部あること（「55mm F3.5」に「18mm f/3.5」が当たっていた）
      if (![...rt].filter((x) => /^(?:[\d.\-]+mm|f[\d.\-]+)$/.test(x)).every((x) => qt.has(x))) continue;
      return [r];
    }
    return [];
  }

  // ------------------------------------------------------------------ 利益計算
  function roundDown(p) {
    for (const [limit, step] of C.increments) if (p < (limit || Infinity)) return Math.floor(p / step) * step;
    return Math.floor(p);
  }

  function calculate(it, usd, fx) {
    const g = DATA.cfg;
    const rev = usd + g.buyerShippingUsd;
    const fees = rev * g.feePct / 100 + g.perOrderUsd;
    const net = (rev - fees) * fx * (1 - g.convLossPct / 100);
    const revJpy = rev * fx;
    const dom = it.ship == null ? g.defaultDomestic : it.ship;
    const intl = Math.round(g.deductionUsd * fx);
    const tm = it.tax ? 1 + g.storeTaxPct / 100 : 1;  // ストアは入札が税抜、支払いは×1.1
    const k = tm * (1 - g.refundRatio);
    const fixed = net - dom - intl - g.packing;
    // 安心ストア（フォロー中）の基準（appraise.py の calculate と同じ。2026-11-16 から全体と同じ値）
    const minP0 = it.trusted ? (g.trustedMinProfit ?? g.minProfit) : g.minProfit;
    const minP = g.lowPriceUsd && rev <= g.lowPriceUsd ? Math.max(minP0, g.lowPriceMinProfit || 0) : minP0;  // 売値$99以下は利益4,000円以上（appraise.low_price_min_profit）
    const minM = it.trusted ? (g.trustedMinMarginPct ?? g.minMarginPct) : g.minMarginPct;
    const maxBid = Math.max(0, roundDown(Math.min((fixed - minP) / k, (fixed - minM / 100 * revJpy) / k)));
    const be = Math.max(0, roundDown(fixed / k));
    const out = { tax: !!it.tax, maxBid, minProfit: minP, breakeven: be, fees: Math.round(fees * fx), intl, dom, net: Math.round(net), netUsd: usd - g.deductionUsd };
    if (it.price != null) {
      out.bidNow = it.price / tm;
      const p = fixed - out.bidNow * k;
      out.profit = Math.round(p);
      out.margin = Math.round((p / revJpy) * 1000) / 10;
    }
    return out;
  }

  // 光学難（2026-11-18 ユーザー決定・おまかせ）: カビ・クモリ・バルサム等がはっきり書かれた出品は × で見送る（実績は平均赤字）。
  // 「カビ・クモリなし」「クモリ：無」のような打ち消しは除く（appraise.py の optical_title_words と同じ）。傷・ヤケは要確認のまま
  const OPTICAL_RE = /(カビ|かび|黴|クモリ|くもり|曇り|白濁|バルサム|分離)/g;
  const OTHER_DEFECT_RE = /ヤケ|傷あり|キズあり|拭き傷/;
  const OPT_NEG_RE = /(なし|無し|ナシ|ありません|有りません|ございません|見られません|見当たりません|確認できません|(?<!少)ない|無い|(?<!少)なく|無く)/;
  // 二重の打ち消し（2026-11-23 「クモリがないわけではない」）は、打ち消しではなく「ある」（appraise.py の is_negated と同じ）
  const DOUBLE_NEG_RE = /(?:ない|無い|なし|無し)(?:という)?(?:わけ|訳)(?:では|じゃ)|(?:なく|無く)は(?:ない|無い|ありません)|少なく(?:は)?(?:ない|ありません)|(?:ない|無い|なし|無し)とは(?:言え|いえ|言い切れ|限り)/;
  function isNegated(seg) {
    seg = String(seg).replace(/(?:影響|問題|支障)(?:は|が|の|も)?(?:ない|なし|無い|無し|ありません|ございません|なく)/g, "");  // 「薄くもりのみで撮影には影響ない」は くもり あり
    return OPT_NEG_RE.test(seg) && !DOUBLE_NEG_RE.test(seg);
  }
  // 軽いカビ（appraise.LIGHT_MOLD_RE・HEAVY_MOLD_RE・light_mold と同じ。2026-11-26 オーナーが選択式で「軽いカビだけ別の枠」）
  const MOLD_RE = /^(カビ|かび|黴)$/;
  const LIGHT_MOLD_RE = /(?:小|点|微|極小|極少|薄い?|ごく小さな|小さな|わずかな|僅かな)\s*(?:カビ|かび|黴)|(?:カビ|かび|黴)\s*(?:が|は|も)?\s*(?:少し|少々|わずか|僅か|微|小|[1-3１-３一二三](?:\s*[,，、・~〜～\-－]\s*[1-3１-３一二三])?\s*(?:個|点|つ|ヶ所|か所|箇所|カ所))/;
  const HEAVY_MOLD_RE = /(?:カビ|かび|黴)[^。\n]{0,8}(?:多(?!少)|大き|全体|全面|広範囲|[4-9４-９]\s*(?:個|点|つ)|数か所|数ヶ所|複数)|(?:多数|大きな|大きい|多くの)[^。\n]{0,6}(?:カビ|かび|黴)|蜘蛛|クモの巣|くもの巣/;
  function lightMold(texts) {
    const has = texts.filter((t) => /カビ|かび|黴/.test(t || ""));
    return has.length > 0 && has.every((t) => LIGHT_MOLD_RE.test(t) && !HEAVY_MOLD_RE.test(t));
  }
  // シャッターの不良（appraise.SHUTTER_BAD_RE・shutter_bad と同じ。2026-12-01 オーナーが選択式で「両方とも下へ移す」）。
  // 評価99.5%未満とあわせて、◎○ のまま上の入札候補から外し、一番下のたたんだ枠に出す（判定・上限額は変えない）
  const SHUTTER_BAD_RE = /シャッター(?:スピード|速度|幕|羽根?)?\s*(?:が|は|に|の|も)?\s*(?:動作|作動)?\s*(?:変化なし|変化しない|変化しません|変わらない|変わりません|切れない|切れません|切れず|下りない|下りません|降りない|降りません|おりない|おりません|不良|不調|故障|不動|粘り|粘る|ネバリ|不安定|効かない|効きません|動かない|動きません|開かない|開きません|閉じない|閉じません|破れ|穴)|シャッター(?:スピード|速度)?\s*[：:]\s*(?:不良|不調|NG|ＮＧ|×|不可|切れない|切れません|故障|不動)|(?:(?:一部|いくつか|数段|高速|低速|スロー)(?:の)?(?:シャッター)?(?:速度|スピード|側|域)?|[0-9０-９\/／.]+\s*秒(?:以下|以上|より(?:遅い|低速))?|(?<![A-Za-z0-9])B\s*(?:[（(]\s*バルブ\s*[)）])?|バルブ)\s*(?:が|は|のみ|だけ|も|で)?\s*(?:効かない|効きません|効いていない|効いていません|切れない|切れません|変化なし|変わらない|変わりません|不良|不調|不安定|粘り|粘る|ネバリ)|(?:低速|スロー)(?:シャッター|側|域)?[^。\n、]{0,12}(?:遅い|遅く|遅れ|粘り|粘る)|ガバナー?\s*(?:が|は|に)?\s*(?:不良|不調|故障|粘り|固着)|(?:シャッター)?(?:速度|スピード)\s*(?:に)?\s*ムラ/g;
  const SHUTTER_NEG_RE = /^\s*(?:等|など|の症状)?\s*(?:は|が|も)?\s*(?:なし|無し|ナシ|ない|無い|ありません|有りません|ございません|見られません|見当たりません|なく|無く)|^\s*[：:]\s*(?:なし|無し|無|ない|-|ー|×)/;
  const SHUTTER_COND_RE = /^[^。\n]{0,4}?(?:の場合|場合|時は|ときは|があれば|でしたら|品の?(?:返品|返金|保証)|は(?:返品|返金|保証|対象))/;
  function shutterBad(text) {
    const t = String(text || "");
    for (const m of t.matchAll(SHUTTER_BAD_RE)) {
      const end = m.index + m[0].length, after = t.slice(end, end + 16);
      if (SHUTTER_NEG_RE.test(after) || SHUTTER_COND_RE.test(after) || t.slice(Math.max(0, m.index - 10), m.index).includes("万が一")) continue;
      return true;
    }
    return false;
  }
  function opticalWords(text) {
    const out = [];
    for (const m of String(text || "").matchAll(OPTICAL_RE)) {
      const w = m[1], rest = text.slice(m.index, m.index + 60);
      const kv = rest.slice(w.length).match(/^\s*[：:]\s*([^\s　、。|｜]+)/);
      if (kv) { if (/^(なし|無し|ナシ|無|ない|-|ー|×)/.test(kv[1])) continue; }
      else {
        const cut = rest.search(/[。\n】|｜]/);
        if (isNegated(cut < 0 ? rest : rest.slice(0, cut))) continue;
      }
      if (!out.includes(w)) out.push(w);
    }
    return out;
  }
  // 出品者の種類（appraise.junk_seller_kind と同じ。2026-11-26 オーナー「全商品のうち、50%以上がカメラの場合は、専門業者とみなします」
  // 「専門業者のジャンクには入札しませんが、完動品や綺麗なものには積極的に入札します」）。Mac が出品者のページで数えた data/seller_kind.csv
  const UNTESTED_RE = /^(?:動作未確認|動作確認(?:が|は)?(?:でき|出来)て(?:いません|いない|おりません))$/, UNTESTED_NOTE = "★ 動作未確認は狙い目（総合業者・個人）";   // appraise と同じ
  function junkSellerKind(sellerId) { return ((DATA.sellerKinds || {})[String(sellerId || "")]) || ""; }
  function judge(it) {
    const c = it.calc;
    if (!c) return ["要確認", "相場なし"];
    const kind = junkSellerKind(it.sellerId), junk = it.flags.includes("ジャンク");
    let pre = junk && kind === "専門店" ? "カメラ専門店のジャンク・" : junk && kind ? "★ ジャンクは狙い目（総合業者・個人）・" : junk ? "ジャンク・"
      : kind === "専門店" ? "★ カメラ専門店（完動・美品が多い）・" : "";
    const isSet = !!(it.setParts && it.setParts.length >= 2);  // まとめ売りで中身を2点以上当てたもの
    if (it.flags.includes("アダプター等") || (!isSet && it.flags.some((f) => f === "付属品のみ?" || f === "セット品")))
      return ["要確認", pre + it.flags.filter((f) => f !== "ジャンク").join("・") + "の可能性"];
    if (isSet) pre += `まとめ売り${it.setParts.length}点・`;
    let opt = opticalWords(it.title || "");
    it.lightMold = false;
    if (opt.length && opt.every((w) => MOLD_RE.test(w)) && lightMold([it.title || ""])) { opt = []; it.lightMold = true; pre += "軽いカビ（写真で程度を確認）・"; }
    if (opt.length) return ["×", pre + "光学難（" + opt.join("・") + "）は見送り"];
    if (it.flags.includes("光学難あり") && OTHER_DEFECT_RE.test(it.title || "")) return ["要確認", pre + "難あり（方針では避ける）"];
    if (c.maxBid <= 0) return ["×", pre + "基準を満たす入札額なし"];
    if (junk && kind === "専門店") return ["×", pre + "専門店のジャンクは入札しない"];
    if (it.price == null) return ["要確認", pre + "現在価格不明"];
    if (c.bidNow <= c.maxBid * 0.8) return ["◎", pre + "余裕あり"];
    if (c.bidNow <= c.maxBid) return ["○", pre + "上限に近い"];
    return ["×", pre + "上限超過"];
  }

  // 機種名に残すシリーズ名（appraise.LINE_WORDS と同じ。2026-11-19 ユーザー指摘「Canon Power Shot S110 → Canon S110」）
  // 機種名（表示・eBay 検索語・相場メモの名前）だけに使い、比較用キー（まとめ方）と相場の当たり方には使わない
  const LINE_WORDS = C.lineWords || {}, KEEP_NUM_AFTER = new Set(C.keepNumAfter || []), FORMAT_NUMS = new Set(C.formatNums || []);
  const DISPLAY_WORDS = C.displayWords || {};  // BODY_SKIP は下の modelWord と共通（const の巻き上げで先に使える）
  function modelKey(title) {
    const toks = titleToQuery(title, 20, true).split(" ").filter(Boolean);
    // 知らないメーカーでも、先頭が英字の語ならメーカー名として扱う（Rodenstock Apo-Sironar-N など。無いと相場が当たらない）
    const brand = toks.length && (BRAND_SET.has(toks[0].toLowerCase()) || (/^[A-Za-z][A-Za-z-]{2,}$/.test(toks[0]) && !/\d/.test(toks[0]))) ? toks[0] : "";
    let rest = brand ? toks.slice(1) : toks;
    let [btDrop, btLabels] = bodyTypeWords(tokensOf(title));   // ボディの型の語は機種名から抜き、後ろに書き方をそろえて足す（appraise.model_key）
    rest = rest.filter((t) => !btDrop.has(t.toLowerCase()));
    // 管理番号らしい語（C-2436・OL4709・2-2-2441・e8480）、レンズの機種名に混ざった数字（焦点距離と同じ数字・3桁以上。645・110 の判は残す）、
    // ズーム倍率（3x）は機種名に入れない（appraise.model_key と同じ）
    const isLens = rest.some((t) => /mm$/i.test(t));
    const mmNums = new Set(rest.filter((t) => /mm$/i.test(t)).flatMap((t) => t.match(/\d+/g) || []));
    const ratio = (t) => /^\d+(?:\.\d+)?x$/i.test(t);
    const hasModel = rest.some((t) => /\d/.test(t) && !ratio(t));
    const code = (i, t) => {
      if (/^(?:[A-Za-z]{1,2}-\d{4,}|[A-Za-z]{2,3}\d{4,}|\d{4,}-\d{1,3}|[a-z]{1,2}\d{3,5})$/.test(t)) return true;
      if (ratio(t) && hasModel && !/converter|extender|teleplus|テレコン/i.test(title)) return true;
      if (/^\d+$/.test(t) && isLens) {
        if (FORMAT_NUMS.has(t) || (i > 0 && (KEEP_NUM_AFTER.has(rest[i - 1].toLowerCase()) || LINE_WORDS[rest[i - 1].toLowerCase().split("-")[0]]))) return false;
        return t.length >= 3 || mmNums.has(t);
      }
      return false;
    };
    // 世代（II・III・Mark II）と限定・チタンなどの型も機種名に残す（「Sony α7 II」が「Sony α7」になり、［直す］の相場が当たらなかった）
    const gen = (t) => GENS.has(t.toLowerCase()) || PREMIUM.has(t.toLowerCase());
    const keyToks = [];
    rest.forEach((t, i) => {
      if ((/\d/.test(t) && !code(i, t)) || gen(t)) {
        if (!(gen(t) && keyToks.some((x) => x.toLowerCase() === t.toLowerCase()))) keyToks.push(t);
      }
    });
    while (keyToks.filter((t) => !gen(t)).length > 3) keyToks.splice(keyToks.findLastIndex((t) => !gen(t)), 1);
    // シリーズ名（PowerShot・IXY・EOS Kiss・COOLPIX・PEN・mju など）と、そのすぐ後ろの数字の無い型番（EOS RP・PEN F・PEN EE）
    let lines = [];
    rest.forEach((t, i) => {
      const lt = t.toLowerCase();
      if (LINE_WORDS[lt] || (lt.includes("-") && LINE_WORDS[lt.split("-")[0]] && !/\d/.test(lt))) {  // PEN-FT・mju-II
        lines.push(LINE_WORDS[lt] || t);
        const nx = rest[i + 1] || "";
        if (LINE_WORDS[lt] && /^[A-Z]{1,3}$/.test(nx) && !BODY_SKIP.has(nx.toLowerCase()) && !LINE_WORDS[nx.toLowerCase()]) lines.push(nx);
      }
    });
    if (lines.includes("Kiss") && !lines.includes("EOS") && brand.toLowerCase() === "canon") lines.splice(lines.indexOf("Kiss"), 0, "EOS");
    if (brand.toLowerCase() === "nikon" && /(?:nikon|ニコン)\s*1\s*(?:[JVS][1-9]|AW1|nikkor)/i.test(title.normalize("NFKC"))) lines.unshift("1");
    lines = [...new Set(lines)];
    const vt = variantOf(tokensOf(title));
    const hasMount = !!mountOf(tokensOf(title));
    const ser = rest.filter((t, i) => (SERIES.has(t.toLowerCase()) || (hasMount && MOUNT_TOKENS.has(t.toLowerCase()))) && rest.findIndex((x) => x.toLowerCase() === t.toLowerCase()) === i);
    const used = new Set(lines.concat(ser).map((x) => x.toLowerCase()));
    const fallback = rest.slice(0, 2).filter((t, i) => !code(i, t));  // 型番の数字が無い機種
    const body = (keyToks.some((t) => !gen(t)) ? keyToks : fallback).filter((t) => !used.has(t.toLowerCase()));
    // シリーズ名が型番の一部になっているとき（mju-7040・mju-II）は、シリーズ名だけの語を重ねない
    lines = lines.filter((x) => !lines.concat(body).some((y) => y.toLowerCase().startsWith(x.toLowerCase() + "-")));
    // 商品名に書かれた順に並べる（Canon EOS Kiss X5 EF-S 18-55mm。補った EOS・Nikon 1 の 1 はシリーズ名の前）
    const pos = {};
    rest.forEach((t, i) => { if (!(t.toLowerCase() in pos)) pos[t.toLowerCase()] = i; });
    if (lines.includes("Kiss") && !("eos" in pos)) pos.eos = (pos.kiss || 0) - 0.5;
    if (!("1" in pos)) pos["1"] = -1;
    const at = (w) => (w.toLowerCase() in pos ? pos[w.toLowerCase()] : 99);
    const words = (brand ? [brand] : []).concat([...new Set(lines.concat(ser, body))].sort((a, b) => at(a) - at(b)));
    if (vt && !words.some((w) => w.toLowerCase() === vt.key)) words.push(vt.label);  // 型（AEJ・MMJ・SSC）も機種名に。New FD を2回書かない
    if (canonL(tokensOf(title))) words.push("L");  // Canon の L は機種名・検索語に残す
    if (!brand) btLabels = [];
    { const tk = tokensOf(title);
      if (isLens && minoltaGLens(tk) && tk.has("g")) words.push("G");   // Minolta AF の G
      const have = " " + words.join(" ").toLowerCase() + " ";
      for (const x of btLabels) if (!have.includes(" " + x.toLowerCase() + " ")) words.push(x); }
    const label = [...new Set(words.map((w) => DISPLAY_WORDS[w] || w))].join(" ");  // eBay で通じる書き方に（NewFD → New FD）
    const lineLow = new Set(lines.map((x) => x.toLowerCase()));
    const norm = label.toLowerCase().split(" ").filter((t) => !lineLow.has(t)).map((t) => {  // シリーズ名は比較用キーに入れない
      if (/^f\/?\d+(\.\d)?(-\d+(\.\d)?)?$/.test(t)) t = t.replace(/^f\/?/, "");
      return /^\d+(\.\d)?(-\d+(\.\d)?)?$/.test(t) && t.includes(".") ? "f" + t : t;
    });
    return [label, norm.join(" ")];
  }

  const ebay = (q) => ({
    sold: "https://www.ebay.com/sch/i.html?_nkw=" + encodeURIComponent(q).replace(/%20/g, "+") + "&LH_Sold=1&LH_Complete=1&_sop=16&_ipg=120",
    now: "https://www.ebay.com/sch/i.html?_nkw=" + encodeURIComponent(q).replace(/%20/g, "+") + "&_sop=16&_ipg=120",
    pr: "https://www.ebay.com/sh/research?marketplace=EBAY-US&keywords=" + encodeURIComponent(q) + "&dayRange=90&tabName=SOLD",
  });

  const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  // 相場メモ（手で直した相場）は過去データより優先する。appraise.py の analyze() と同じ
  const isMemo = (r) => String(r.source || "").startsWith("相場メモ");
  // 相場メモ（手で直した相場）が同じ出品に2つ以上当たったら、いちばん新しい1つだけを使う（2026-11-20 ユーザー指摘:
  // 「Canon X10 $540」と新しく［直す］した「$320」の真ん中 $430 で計算され、直しても変わらなかった）。
  // 新しさ: このブラウザで直したもの（t＝直した時刻）＞ Mac の相場メモ（d＝日付）。appraise.match_prefer_memo と同じ
  function newestMemo(m) {
    if (m.length < 2) return m;
    const key = (r) => [r.local ? 1 : 0, r.t || 0, String(r.d || "")];
    const best = m.reduce((a, b) => { const x = key(a), y = key(b); return (y[0] - x[0] || y[1] - x[1] || (y[2] > x[2] ? 1 : y[2] < x[2] ? -1 : 0)) > 0 ? b : a; });
    return [best];
  }
  // 相場メモ（［直す］・チャットで決めた相場）が当たった行にも、同じ出品に当たる売れた記録（自分の販売・Chatwork・頒布会）を
  // 表示用に残す（2026-12-08 オーナー「直したら、頒布会の履歴消えてるじゃん。残せって言ったよな」）。上限・判定・相場の額には使わない。
  // 別の型の記録だけ（soft）は出さない。額の高い順に2件まで。appraise.kept_sold と同じ
  function keptSold(query, otherRefs) {
    const o = matchRefs(query, otherRefs);
    if (o.soft) return [];
    return o.filter((r) => r.price != null && /販売実績|^頒布会/.test(r.source || "")).sort((a, b) => b.price - a.price).slice(0, 2);
  }
  // 相場メモより後の日付で、メモより高く売れた同じ型の記録（自分の販売・Chatwork・頒布会）の印（2026-12-09 ゼニガメの案）。
  // 照らし方は keptSold と同じ（別の型だけなら出さない）。いちばん新しい1件（同じ日なら高い方）。表示だけで、メモの額・判定・上限は変えない。
  // このブラウザで直したメモ（local）は直した日（t）を日付にする。appraise.memo_newer_sold と同じ
  function memoNewerSold(memo, query, otherRefs) {
    const md = memo && (memo.d || (memo.t ? new Date(memo.t + 9 * 3600e3).toISOString().slice(0, 10) : ""));
    if (!md || memo.price == null) return null;
    const o = matchRefs(query, otherRefs);
    if (o.soft) return null;
    const hit = o.filter((r) => r.price != null && /販売実績|^頒布会/.test(r.source || "") && String(r.d || "") > md && r.price > memo.price);
    if (!hit.length) return null;
    return hit.reduce((a, b) => (String(b.d) > String(a.d) || (b.d === a.d && b.price > a.price) ? b : a));
  }
  // 型の語の無い相場メモは、型の名前（Summar・Planar など）のある出品に当てない（appraise.memo_name_gap。2026-12-09）
  const MEMO_HOME = C.memoNameHome || {};
  const lensNamesOf = (ts) => new Set([...ts].flatMap((t) => t.split("-")).filter((p) => Object.prototype.hasOwnProperty.call(MEMO_HOME, p)));
  const memoNameGap = (qt, rt) => { const qn = lensNamesOf(qt), rn = lensNamesOf(rt);
    const need = [...qn].filter((n) => !MEMO_HOME[n].some((w) => rt.has(w)));
    return need.length > 0 && !need.some((n) => rn.has(n)) && ![...qn].some((n) => rn.has(n)); };
  function matchPreferMemo(query, memoRefsList, otherRefs) {
    const qt0 = tokensOf(query || "");
    memoRefsList = (memoRefsList || []).filter((r) => !memoNameGap(qt0, new Set(r.tokens || tokensOf(r.title || ""))));
    const m = matchRefs(query, memoRefsList);
    if (m.length && m.soft) {   // 相場メモが別の型だけなら、型の無い売れた記録を先に使う（appraise.match_prefer_memo）
      const o = matchRefs(query, otherRefs);
      if (o.length && !o.soft) return o;
    }
    if (!m.length) return matchRefs(query, otherRefs);
    const out = newestMemo(m);
    if (m.soft) out.soft = true;
    out.sold = keptSold(query, otherRefs);
    out.newer = memoNewerSold(out[0], query, otherRefs);
    return out;
  }

  // 過去データの状態（商品名の MINT・Exc+++ など。頒布会リストはコンディション欄）。表示用
  // 規則は appraise.py の COND_RULES・COND_RANK・LISTING_COND_RULES（build_extension.py が渡す）
  const COND_RULES = (C.condRules || []).map(([p, o]) => [new RegExp(p, "i"), o]);
  const LISTING_COND = (C.listingCondRules || []).map(([p, r]) => [new RegExp(p), r]);
  function conditionOf(r) {
    // 頒布会リストのコンディション欄・手で直した相場の状態（source の括弧内。例: 頒布会リスト(Near Mint 小傷)・相場メモ(MINT)）を先に、
    // 無ければ商品名を見る
    const h = String(r.source || "").normalize("NFKC").match(/^(頒布会リスト|相場メモ|リサーチ)\((.*?)\)?$/);
    for (const t of [h ? h[2] : "", String(r.title || "").normalize("NFKC")]) {
      for (const [re, out] of COND_RULES) { const m = t.match(re); if (m) return out.includes("$1") ? out.replace("$1", m[1]) : out; }
    }
    if (h && h[1] === "相場メモ") return h[2].trim();
    const w = h && h[2].match(/^[^\s)]+/);
    return w ? w[0] : "";
  }
  // 状態の補正（appraise.py の condition_adjusted と同じ）: 過去データの価格を、この出品の状態に合わせて1ランク step %ずつ動かす（2026-11-18 から割合。実績から推定）
  function listingRank(title) {
    const t = String(title || "").normalize("NFKC");
    for (const [re, r] of LISTING_COND) if (re.test(t)) return r;
    return C.listingDefaultRank || 7;
  }
  const RANK_LABEL = { 11: "Unused", 10: "TOP MINT", 9: "MINT", 8: "Almost MINT", 7: "Near MINT", 6: "Exc+5", 5: "Exc+4", 4: "Exc+3", 3: "Exc+2", 2: "Exc+1", 1: "Exc" };
  // 補正したときの説明（例: この出品は「美品」→ Near MINT として、状態1ランク＝$10で補正）。補正しなかったら ""
  function conditionNote(refs, title, flags, rank) {
    if (flags.includes("ジャンク") || !Number(DATA.cfg.condStep || 0)) return "";
    if (!refs.some((r) => (C.condRank || {})[conditionOf(r)] != null)) return "";
    if (rank == null && refs.some(isMemo)) return "";   // 相場メモ（直した相場）は補正しないので、補正の文も出さない（2026-12-01）
    if (rank != null) return `この出品は［直す］で ${RANK_LABEL[rank]} と指定`;
    const t = String(title || "").normalize("NFKC");
    const hit = (C.listingCondRules || []).find(([p]) => new RegExp(p).test(t));
    const word = hit ? t.match(new RegExp(hit[0]))[0] : "表記なし";
    return `この出品は${hit ? "「" + word + "」" : "表記なし"}＝${RANK_LABEL[listingRank(title)]}で補正（1ランク${DATA.cfg.condStep}%）`;
  }
  function conditionAdjusted(refs, title, flags, rank) {
    const step = Number(DATA.cfg.condStep || 0);
    const lr = flags.includes("ジャンク") || !step ? null : rank != null ? rank : listingRank(title);
    return refs.map((r) => {
      const rr = (C.condRank || {})[conditionOf(r)];
      // 相場メモ（［直す］・チャットで決めた相場）は、商品名の言葉で補正し直さない（appraise.condition_adjusted と同じ。2026-12-01 オーナー
      // 「直してからは上限金額を補正するなよ」）。rank があるのは、実物を見て状態を選んだとき（店舗アプリの［実物］）だけ
      if (rank == null && isMemo(r)) return r.price;
      return lr != null && rr != null ? Math.round(Math.max(r.price * Math.pow(1 + step / 100, lr - rr), 0) * 100) / 100 : r.price;
    });
  }
  // ---- まとめ売り（appraise.py の set_part_titles・set_value と同じ。2026-11-18）: 中身ごとに相場を当てて合計する
  const SET_SPLIT_RE = /\s*(?:[＋+、,／/＆&・()（）]|\sと\s|\s(?:and|with)\s)\s*/i;  // かっこはキットの中身（Python と同じ）
  const KIT_RE = /キット|\bkit\b/i;
  function brandOf(title) {
    const t = String(title || "").normalize("NFKC");
    for (const [ja, en] of C.brandsJa || []) if (t.includes(ja)) return en;
    for (const w of t.match(/[A-Za-z]+/g) || []) {
      const lw = w.toLowerCase();
      if (C.brandsEn[lw] && !["OM", "Carl"].includes(C.brandsEn[lw])) return C.brandsEn[lw];
      if (C.lensLines && C.lensLines[lw] && C.lensLines[lw] !== "Zeiss") return C.lensLines[lw];
    }
    return "";
  }
  // 型の語（appraise.py の norm_title・lens_mm_spans・is_f_number・_model_word・set_part_titles と同じ。2026-11-18）
  const FILM_AFTER_RE = new RegExp((C.filmFormatAfter || "(?!)").replace("(?i)", ""), "i");  // 古い相場データ（11/18 より前）に無くても止まらない
  const F_BEFORE_RE = new RegExp("(?:\\d+(?:\\.\\d+)?\\s*(?:mm)?|" + (C.lensWords || "(?!)") + ")\\s*[/,:]?\\s*$", "i");
  const BODY_SKIP = new Set(C.bodyCodeSkip || []), BODY_OK = new Set(C.bodyCodeOk || []);

  function lensMmSpans(text) {
    const t = normTitle(text), out = [];
    for (const m of t.matchAll(/(?<![\d.])(\d+(?:-\d+)?)\s*mm(?![a-z])/gi))
      if (!FILM_AFTER_RE.test(t.slice(m.index + m[0].length))) out.push({ start: m.index, end: m.index + m[0].length, n: m[1] });
    return out;
  }
  function isFNumber(tok, text, start) {
    const tl = tok.toLowerCase().replace(/^[.,]+|[.,]+$/g, "");
    if (/^(?:f(?:\/\d+(?:\.\d+)?|\d+\.\d+)|1:\d+(?:\.\d+)?)$/.test(tl)) return true;
    if (/^f\d{1,2}$/.test(tl)) {
      const t = normTitle(text), i = start != null ? start : t.toLowerCase().indexOf(tl);
      return F_BEFORE_RE.test(t.slice(Math.max(0, i - 14), Math.max(0, i)));
    }
    return false;
  }
  function modelWord(title) {
    const t = normTitle(title);
    const mm = new Map(lensMmSpans(t).map((s) => [s.start, s.n + "mm"]));
    const allowed = new Set(titleToQuery(t, 12).toLowerCase().split(" ").filter(Boolean));
    let prev = "";
    for (const m of t.matchAll(/[Ff]\/\d+(?:\.\d+)?|1:\d+(?:\.\d+)?|[A-Za-z0-9][A-Za-z0-9\-]*(?:\.\d+)?/g)) {
      const tok = m[0], tl = tok.toLowerCase();
      if (mm.has(m.index)) return mm.get(m.index);
      if (allowed.has(tl) || allowed.has(tl.replace(/^[.,]+|[.,]+$/g, ""))) {
        if (/\d/.test(tl) && /[a-z]/.test(tl) && !/^\d+(?:-\d+)?mm$/.test(tl) && !isFNumber(tok, t, m.index) && !/^\d+(?:\.\d+)?(?:mp|x|s)$/.test(tl)) return tok;
        if (/^[A-Za-z]{2,3}$/.test(tok) && tok === tok.toUpperCase() && brandOf(prev) && (BODY_OK.has(tl) || !BODY_SKIP.has(tl))) return tok;
      }
      prev = tok;
    }
    return "";
  }
  const FILM_MM_RE = new RegExp("(?<![\\d.])\\d+\\s*mm(?=\\s*(?:判|フィルム|film|カメラ|camera|一眼|レンジファインダー|rangefinder|slr|コンパクト|compact))", "gi");
  function splitByModels(seg) {
    const spans = lensMmSpans(seg);
    if (!spans.length) return [seg];
    const head = seg.slice(0, spans[0].start);
    if (spans.length < 2 && !modelWord(head)) return [seg];
    if (spans.length < 2 && MQ && MQ.fixedLens && MQ.fixedLens.test(head)) return [seg];   // レンズ固定のカメラの内蔵レンズ（appraise._split_by_models と同じ。2026-12-21）
    const cuts = spans.map((s) => s.start);
    const pieces = [head].concat(cuts.map((c, i) => seg.slice(c, i + 1 < cuts.length ? cuts[i + 1] : seg.length)));
    return pieces.filter((x) => x.trim());
  }
  // 組のはっきりした区切りがあり、中身が2つ以上（appraise.is_set_title と同じ。「・」「/」「()」は1つの名前の中にも出るので数えない）
  // 同じ物の複数（appraise.multi_qty・MULTI_QTY_RE。2026-12-19c）
  const MULTI_QTY_RE = new RegExp(C.multiQty || "(?!)", "i"), MULTI_QTY_SKIP_RE = new RegExp(C.multiQtySkip || "(?!)", "gi"), MULTI_QTY_CONV_RE = new RegExp(C.multiQtyConv || "(?!)", "i");
  function multiQty(title) {
    const t = String(title || "").normalize("NFKC");
    return !MULTI_QTY_CONV_RE.test(t) && MULTI_QTY_RE.test(t.replace(MULTI_QTY_SKIP_RE, " "));
  }
  const BARE_BODY_PART_RE = new RegExp(C.bareBodyPart || "(?!)");   // appraise.BARE_BODY_PART_RE（大文字の型. i を付けない）
  const SET_MARK_RE = /[＋+＆、]|(?<!\d),|,(?!\d)|&(?!\s*shoot)|\sと\s|\s(?:and|with)\s|\s\/\s|セット|キット|\bkit\b/i;   // 前後に空白のある斜線も（appraise.SET_MARK_RE。2026-12-19c）
  // 組の区切りに見えて組ではない「＋」（appraise.SET_CLEAN_RES と同じ）
  const SET_CLEAN_RES = [/\[[^\]]*\]/g, /(?<=[A-Za-z])\++\d*(?=\s|$)/g, /\+\s*(?:hood|cap|caps|case|strap|filter|box|manual)\b/gi,
    /(?:\bwith|(?<![A-Za-z])w\/)\s*(?:box|hood|cap|caps|case|strap|filter|manual)\b/gi,   // 「Lens With Box」も付属品（2026-12-09）
    /\/\s*[A-Z]{1,2}\d{3,5}\s*$/g];   // 末尾の「/A2845」はストアの管理番号（2026-12-16）
  const FINDER_REC_RE = /(?<!range)(?<!range )(?<!range-)(?<!\bae)(?<!\bae )(?<!\bae-)\b(?:view\s*)?finder\b/i, FINDER_Q_RE = /(?<!レンジ)(?<!レンジ )(?<!AE)(?<!AE )(?<!AE-)ファインダー|(?<!range)(?<!range )(?<!range-)(?<!\bae)(?<!\bae )(?<!\bae-)\b(?:view\s*)?finder\b/i;   // appraise.FINDER_REC_RE・FINDER_Q_RE
  function setPartsLoose(title) {  // appraise._set_parts_loose と同じ
    let t = normTitle(title || "");
    for (const r of SET_CLEAN_RES) t = t.replace(r, " ");
    if (!SET_MARK_RE.test(t)) return [];
    const parts = setPartTitles(t).filter((p) => /\d/.test(p));
    if (parts.length >= 2) return parts;
    const loose = t.split(SET_SPLIT_RE).filter((p) => p && /[A-Za-z]/.test(p) && /\d/.test(p)).map((p) => p.trim());
    if (loose.length >= 2) return loose;
    // 数字の無いボディ（Pen-F など）とレンズを「+」でつないだ組（appraise._set_parts_loose と同じ。2026-12-02）
    const plus = t.split(/\s*[＋+]\s*|\s\/\s/).map((p) => p.trim());   // 前後に空白のある斜線も（2026-12-19c）
    if (plus.length >= 2 && plus.every((p) => /[A-Za-z]{3}/.test(p)) && plus.some((p) => /\d/.test(p)) && !plus.some((p) => ACCESSORY_RE.test(p))) return plus;
    return loose;
  }
  // 区切りの無い中判のボディ＋レンズの組（appraise.mf_set_title と同じ。式は consts.mfBody）
  const MF_BODY_RE = new RegExp(C.mfBody || "(?!)", "i");
  function mfSetTitle(title) {
    const t = normTitle(title || "").replace(new RegExp(C.mfFor || "(?!)", "i"), " ");   // 「Lens for M645 645 Pro TL」の for から後ろ（appraise.mf_set_title。2026-12-21）
    return MF_BODY_RE.test(t) && lensMmSpans(t).length > 0;
  }
  function isSetTitle(title) {
    return setPartsLoose(title).length >= 2 || mfSetTitle(title);
  }
  function setPartTitles(title) {
    // 末尾のストアの管理番号（…/ジャンク/N031）は区切りで分ける前に外す（分けた後では型番と見分けられない。appraise と同じ）
    const t = normTitle(title).replace(/\/[A-Z]{1,2}\d{3}\s*$/, " "), b0 = brandOf(t), out = [];
    for (const seg0 of t.split(SET_SPLIT_RE)) {
      for (let seg of splitByModels(seg0.trim())) {
        seg = seg.trim();
        if (!seg || !modelWord(seg)) continue;
        const f = detectFlags(seg);
        if (f.includes("付属品のみ?") || f.includes("アダプター等")) continue;
        seg = seg.replace(FILM_MM_RE, " ").trim();
        if (b0 && !seg.toLowerCase().includes(b0.toLowerCase())) seg = b0 + " " + seg;  // 「AF-S DX Zoom-NIKKOR」にもメーカー名を付ける
        out.push(seg);
      }
    }
    return out.length >= 2 ? out : [];
  }
  function setValue(parts, fx) {
    const extra = (DATA.cfg.deductionUsd || 0) + DATA.cfg.perOrderUsd + DATA.cfg.packing / fx;
    return Math.round((parts.reduce((a, p) => a + p.usd, 0) - (parts.length - 1) * extra) * 100) / 100;
  }
  // ---- 狙い目スペック（講座資料「レンズ狙い目スペック」。店舗アプリも使うので @core の中）: 単焦点の焦点距離×F値で印を付けるだけ（判定・上限額は変えない）
  //      50mm から離れるほど、F値が小さいほど高い。ズーム（28-70mm など）は対象外
  const SWEET = [[24, 99, "24mm以下は基本全部OK"], [31, 2, "28mm は f/2 より明るい"], [40, 2, "35mm は f/2 より明るい"],
    [60, 1.2, "50mm は f/1.2 より明るい"], [89, 99, "85mm は基本全部OK"], [115, 2, "100mm前後は f/2 より明るい"],
    [160, 2, "135mm は f/2 より明るい"], [250, 2.8, "200mm は f/2.8 より明るい"], [350, 2.8, "300mm は f/2.8 より明るい"],
    [99999, 2.8, "400mm以上は f/2.8 より明るい"]];
  function sweetSpot(title) {
    const t = String(title || "").replace(/[\uff01-\uff5e]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/㎜/g, "mm");
    if (/\d\s*[-~〜]\s*\d+\s*mm/i.test(t)) return "";  // ズーム
    const mm = t.match(/(\d{1,4}(?:\.\d)?)\s*mm/i);
    if (!mm) return "";
    const fl = Number(mm[1]);
    const fs = [...t.matchAll(/(?:\bf\s*\/?\s*|1\s*:\s*)(\d{1,2}(?:\.\d{1,2})?)/gi)].map((m) => Number(m[1])).filter((v) => v > 0.6 && v < 33);
    if (!fs.length) return "";
    const f = Math.min(...fs), band = SWEET.find(([max]) => fl <= max);
    return band && f <= band[1] + 1e-9 ? band[2] : "";
  }
  // ---- 再出品（2026-12-15 14:18 オーナー。店舗アプリも使うので @core の中. ledger_sync.relist_rec・relist_back と同じ線・test_relist が同じ例で確かめる）:
  //      ヤフオクの再出品は同じオークションIDのまま終わりの日時が延びる. 見送り・入札の後に終わりが延びた同じ ID は、今の価格が上限入札額以下の時だけ候補に戻す.
  //      戻すのは「金額」だけの見送り（オーナーの札・ゼニガメの「金額: 今 X が上限 Y を超え」）と入札・確認・予約の処理済みだけ. 判定・上限額・利益の計算は変えない
  const RELIST_MIN_MS = 6 * 3600e3;   // 自動延長は5分ずつ. 再出品は前の終わりの後に1日以上
  const ZENI_PRICE_RE = /^\s*金額\s*[:：]\s*今\s*([\d,]+)\s*円?\s*が\s*上限\s*([\d,]+)/;
  function relistWhen(s) {
    let t = String(s ?? "").trim().replace(/\//g, "-");
    if (!t) return null;
    if (/^\d{4}-\d\d-\d\d$/.test(t)) t += "T00:00";
    t = t.replace(" ", "T");
    if (!/(Z|[+-]\d\d:?\d\d)$/i.test(t)) t += "+09:00";   // 時差の無い物は日本時間
    const x = Date.parse(t);
    return Number.isFinite(x) ? x : null;
  }
  // 見送り（picks の1件）→ 戻してよい見送りなら照らす材料 {end}／{price}、品物の理由の見送り・推奨などは null
  function relistRec(p) {
    if (!p || p.mark !== "見送り") return null;
    if ("why" in p) {
      const parts = new Set(String(p.why || "").split("・").map((x) => x.trim()).filter(Boolean));
      return parts.size === 1 && parts.has("金額") ? { end: p.end || "" } : null;
    }
    const m = String(p.reason || "").match(ZENI_PRICE_RE);
    return m ? { price: Number(m[1].replace(/,/g, "")) } : null;
  }
  // null＝再出品でない（今までどおり）／true＝再出品で今の価格が上限入札額以下（戻す）／false＝再出品だが上限超え（出さない）
  function relistBack(rec, end, price, maxBid) {
    if (!rec) return null;
    const o = relistWhen(rec.end), n = relistWhen(end), has = (v) => v !== null && v !== undefined && v !== "";
    let re = false;
    if (o != null && n != null && n - o >= RELIST_MIN_MS) re = true;
    else if (has(rec.price) && has(price)) re = Number(price) < Number(rec.price);
    if (!re) return null;
    const p = Number(price), mx = Number(maxBid);
    return has(price) && has(maxBid) && Number.isFinite(p) && Number.isFinite(mx) && mx > 0 && p <= mx;
  }
  // ---- 審査し直しの印（2026-12-17 サトシ. ledger_sync.review_stale と同じ線・test_relist が同じ例で確かめる）: 再出品で同じ ID のまま終わりが延びると、
  //      前の出品の時の 共有_ゼニガメの推奨（審査・推奨・上限）が今の出品にも効き続けていた（mju II: 12/3 の推奨）. 表示だけ（判定・上限額・並び・予約・札の関所は変えない）.
  //      出品の始まりの日時は取っていないので: 1 前の終わりから RELIST_MIN_MS 以上延び、審査がその前の終わりより前／2 審査が今の終わりより
  //      LISTING_MAX_MS＋RELIST_MIN_MS より前（出品は長くて7日）／3 理由が「金額: 今 X が上限 Y を超え」で今の価格が X より安い. 決められなければ印なし
  const LISTING_MAX_MS = 7 * 864e5;
  function pickWhen(s) {   // 確かめた日時（日本時間・「2026-12-10 7:23」など）→ ms（ledger_sync._pick_time と同じ読み方）
    const m = String(s ?? "").match(/^\s*(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (!m) return null;
    const z = (x) => String(x || 0).padStart(2, "0"), mo = Number(m[2]), d = Number(m[3]);
    if (mo < 1 || mo > 12 || d < 1 || d > new Date(Date.UTC(Number(m[1]), mo, 0)).getUTCDate() || Number(m[4] || 0) > 23 || Number(m[5] || 0) > 59 || Number(m[6] || 0) > 59) return null;
    return relistWhen(`${m[1]}-${z(m[2])}-${z(m[3])}T${z(m[4])}:${z(m[5])}:${z(m[6])}`);
  }
  function reviewStale(p, end, price, prevEnd) {
    if (!p || "why" in p) return false;   // オーナーの見送りは relistBack の照らしのまま
    const t = pickWhen(p.at);
    if (t == null) return false;
    const n = relistWhen(end), o = relistWhen(prevEnd);
    if (n != null && o != null && n - o >= RELIST_MIN_MS && t < o) return true;
    if (n != null && n - t > LISTING_MAX_MS + RELIST_MIN_MS) return true;
    const m = String(p.reason || "").match(ZENI_PRICE_RE);
    if (!m || price === null || price === undefined || price === "") return false;
    const x = Number(price);
    return Number.isFinite(x) && x < Number(m[1].replace(/,/g, ""));
  }
  function reviewStaleNote(p, end, price, prevEnd) {
    if (!reviewStale(p, end, price, prevEnd)) return "";
    const m = String(p.at).match(/^\s*\d{4}[-/](\d{1,2})[-/](\d{1,2})/);
    return `審査し直し（${Number(m[1])}/${Number(m[2])} の審査は今の出品より前）`;
  }

  return { stripSearchNoise, titleToQuery, tokensOf, detectFlags, matchRefs, matchKantei, calculate, judge, modelKey, ebay, median, roundDown, matchPreferMemo, isMemo, conditionOf, conditionAdjusted, conditionNote, setPartTitles, setValue, KIT_RE, sweetSpot, siblingExcludes, bodyQuery, modelQuery, cleanQuery, ebaySearchQuery, queryForTitle, relistWhen, relistRec, relistBack, recCat };
}
if (typeof module !== "undefined" && module.exports) module.exports = { makeCore };
