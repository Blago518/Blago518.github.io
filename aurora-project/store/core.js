// 自動生成ファイル: tools/build_store.py が tools/extension_template.js の @core 部分をコピーしたもの。
// 直接編集しない（拡張機能と判定を一致させるため）。データは入っていない。
function makeCore(DATA) {
  "use strict";
  const C = DATA.consts;
  // ------------------------------------------------------------------ 文字列処理（appraise.py と同じ規則）
  const BRAND_SET = new Set(Object.values(C.brandsEn).map((b) => b.toLowerCase()));
  const NOISE = new Set(C.noise), THIRD = new Set(C.thirdParty), COLORS = new Set(C.colors);
  const VNORM = C.variantNormalize.map(([p, r]) => [new RegExp(p, "gi"), r]);
  const GENS = new Set(C.generations), PREMIUM = new Set(C.premium), SERIES = new Set(C.series || []);
  // 系統の語（appraise.series_of と同じ）: Zuiko Digital・M.Zuiko と OM Zuiko、Rolleicord と Rolleiflex は別物
  const canonL = (ts) => ts.has("l") && ts.has("canon");  // Canon の L レンズ（appraise.canon_l）
  const seriesOf = (ts, lens) => { const s = new Set([...ts].filter((t) => SERIES.has(t))); if (canonL(ts)) s.add("l"); if (s.has("m.zuiko")) s.add("digital");
    if (!lens) { s.delete("digital"); s.delete("m.zuiko"); } return [...s].sort().join(","); };
  // マウント（appraise.mount_of と同じ）: レンズはマウントの組が両方で同じときだけ相場を当てる
  const MOUNTS = C.mounts || {}, MOUNT_TOKENS = new Set(Object.entries(MOUNTS).flatMap(([b, d]) => Object.keys(d).filter((t) => !(b === "leica" && t.length === 1))));
  // フィルムの判（appraise.format_of と同じ）: 「Pentax 645 200mm F4」「PENTAX-110 50mm F2.8」に 35mm 判の同じ焦点距離の相場を当てない
  const FORMATS = C.formats || {};
  const formatOf = (ts) => [...new Set([...ts].filter((t) => FORMATS[t]).map((t) => FORMATS[t]))].sort().join(",");
  const mountOf = (ts) => { const out = new Set(); for (const [b, w] of Object.entries(MOUNTS)) if (b !== "leica" && (ts.has(b) || (b === "fujifilm" && ts.has("fuji")))) for (const t of ts) if (w[t]) out.add(w[t]); return [...out].sort().join(","); };
  // Leica の R・M・L39（2026-11-26）: 両方に書いてあって違うときだけ当てない（appraise.leica_mount_of と同じ）
  const leicaMountOf = (ts) => { if (!ts.has("leica") && !ts.has("leitz")) return ""; const w = MOUNTS.leica || {}; return [...new Set([...ts].filter((t) => w[t]).map((t) => w[t]))].sort().join(","); };
  const ACCESSORY_RE = new RegExp(C.accessoryRe, "i");
  const FLAG_RES = C.flagRules.map(([name, pat]) => [name, new RegExp(pat, "i")]);
  const KANTEI = DATA.kantei.map((r) => ({ ...r, re: r.patterns.map((p) => { try { return new RegExp(p, "i"); } catch (e) { return null; } }) }));

  // 出品者の管理番号（Tj036・Ft644461・NA77401・【L256】・OL4709 など）。規則と理由は appraise.py の is_stock_code と同じ:
  // 相場データに出てくる語は型番なので外さない／型番に無い形は外す／型番にもある形はメーカー名より前のときだけ外す
  const STOCK_STRONG = [/^[A-Z][a-z]\d{3,}$/, /^[A-Za-z]{1,3}-?\d{5,}$/], STOCK_WEAK = [/^[A-Za-z]{2,3}\d{4}$/];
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
  function titleToQuery(title, maxTokens = 7) {
    let t = stripSearchNoise(title.normalize("NFKC"));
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
    for (const [re, rep] of VNORM) t = t.replace(re, rep);  // 型の表記をそろえる（Python と同じ）
    t = t.replace(/(?<![A-Za-z0-9])N[oO]\.\s*[A-Za-z]{0,3}-?\d{3,}[A-Za-z]?(?![A-Za-z0-9])/g, " ");  // No.10131（以前は「NIKON D850」の「N D850」まで消していた）
    t = t.replace(/(\d)\s*[・･]\s*(\d)/g, "$1.$2");
    t = t.replace(/\b[fF]\s*\/\s*(\d)/g, "F$1");
    t = t.replace(/\b1\s*:\s*(\d(?:\.\d)?)\b/g, "F$1");
    t = t.replace(/\b(EF-S|EF|RF|FD|XF|FE)(\d+(?:-\d+)?\s*(?:mm|㎜))/gi, "$1 $2");  // 焦点距離が続くときだけ（Nikon FE2・FE10 は分けない）
    t = t.replace(/\b([fF]\d(?:\.\d)?(?:-\d(?:\.\d)?)?)([LGD])\b/g, "$1 $2");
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
      const line = low.replace(/^[a-z]\./, "");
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
  function modelVariant(tokens) {
    const out = [];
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
    return false;
  }
  function linesConflict(qt, rt) {
    if (modelVariant(qt) !== modelVariant(rt) || nearModelConflict(qt, rt)) return true;
    const ql = sigmaLine(qt), rl = sigmaLine(rt);
    return !!(ql && rl && ql !== rl);
  }
  function tokensOf(s) {
    s = String(s || "").replace(/\bexc?(?=\s*\+)/gi, " ");  // 状態の「EX+」は Sigma の EX と読まない（appraise._tokens）
    let q = titleToQuery(s, 20).normalize("NFKC").toLowerCase();
    q = q.replace(/(\d)\s*mm(?![a-z])/g, "$1mm").replace(/\bf\s*\/\s*(\d)/g, "f$1").replace(/[()\[\]+&]/g, " ");
    const out = new Set();
    for (let t of q.split(/[\s/,]+/)) {
      t = t.replace(/^[.\-]+|[.\-]+$/g, "");
      if (!t || NOISE.has(t) || t === "body" || t === "lens" || t === "本体") continue;
      if (/^\d{1,2}\.\d$/.test(t)) t = "f" + t;
      if (t === "ais" || t === "ai-s") t = "ai-s";
      if (/^α\d/.test(t)) t = "a" + t.slice(1);  // Sony の α7 と a7 は同じ（appraise._tokens）
      out.add(t);
      const m = /^([a-z]+)-(?:\d+[a-z]?|[a-z]{1,2})$/.exec(t);  // Jupiter-12 → jupiter、Topcor-S → topcor も（Python の _tokens と同じ）
      if (m && THIRD.has(m[1])) out.add(m[1]);
    }
    for (const [kana, word] of Object.entries(C.sovietKana || {})) if (String(s).includes(kana)) out.add(word);  // カタカナの旧ソ連製（Python の SOVIET_KANA と同じ）
    return out;
  }

  const has = (set, pred) => { for (const x of set) if (pred(x)) return true; return false; };
  const sub = (a, b) => { for (const x of a) if (!b.has(x)) return false; return true; };
  const inter = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n; };
  function variantsConflict(qt, rt) {
    for (const g of C.variantGroups) {
      if (!g.ctx.some((c) => qt.has(c) || rt.has(c))) continue;
      const vs = Object.keys(g.vars);
      const qv = vs.filter((v) => qt.has(v)).sort().join("|"), rv = vs.filter((v) => rt.has(v)).sort().join("|");
      if (g.strict ? qv !== rv : qv && rv && qv !== rv) return true;
    }
    return false;
  }
  // タイトルの型（1つに決まるときだけ）: label は機種名に入れる表記、must/not は eBay出品中の集計で使う
  const VLABEL = C.variantLabels || { newfd: "New FD", ssc: "SSC", sc: "SC", nonai: "Non-Ai", ai: "Ai", "ai-s": "Ai-S", aikai: "Ai改" };  // appraise.VARIANT_LABELS
  function variantOf(toks) {
    for (const g of C.variantGroups) {
      if (!g.ctx.some((c) => toks.has(c))) continue;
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
      if (!g.ctx.some((c) => toks.has(c))) continue;
      const found = Object.keys(g.vars).filter((v) => toks.has(v));
      if (found.length !== 1) continue;
      const v = found[0], disp = g.vars[v];
      words = words.map((w) => (w.toLowerCase() === v ? disp : w));
      if (!words.includes(disp)) words.push(disp);
      if (g.neg) for (const [k, d] of Object.entries(g.vars)) if (k !== v && d !== disp) words.push("-" + d);
    }
    return [...new Set(words)].join(" ");
  }
  // 紛らわしい兄弟の機種を eBay の検索から外す語（2026-11-22 オーナーが「Olympus ZUIKO AUTO-W 24mm F2」に自分で「-2.8」を足した）。
  // 相場データに、同じメーカー・同じ焦点距離で F値だけ違うレンズがあれば「-2.8」（ボディの世代語は外さない: 「F3」とだけ書いた HP の売れた記録まで消えて相場を低く読むため）。
  // 表示・リンクだけ（照合・判定には使わない）。Python の appraise.sibling_excludes と同じ
  const MM_RE = /^\d+(?:-\d+)?mm$/, FNUM_RE = /^f\d+(?:\.\d+)?$/;
  // ボディで外す語（2026-11-30 オーナーが選択式で「初代だけに絞る」。Python の appraise.body_excludes と同じ）
  // 後の世代・派生が別の機種のボディ（Python の appraise.BODY_FAMILIES と同じ。2026-11-30 オーナー「rtsもバージョンあるよね？」）
  const BODY_FAMILIES = [["contax", "rts", ["ii", "iii"], ["-II", "-III"]], ["canon", "f-1", ["new"], ["-New"]], ["leica", "m6", ["ttl"], ["-TTL"]]];
  // レンズ一体のコンパクトで型番の違いで値段が大きく違う系統（Python の appraise.COMPACT_FAMILIES と同じ。2026-12-03 オーナー「mjuは…型番によって単価が異なります」）
  const MJU_VARIANTS = ["zoom", "80", "105", "110", "115", "120", "130", "140", "170", "panorama", "deluxe", "vf"];
  const COMPACT_FAMILIES = [["olympus", ["mju", "ii"], MJU_VARIANTS.concat(["black", "limited"]), ["-110", "-115", "-170", "-black", "-zoom"]],
    ["olympus", ["mju"], MJU_VARIANTS.concat(["ii", "iii"]), ["-II", "-III", "-zoom", "-panorama"]],
    ["canon", ["ae-1"], ["program", "p"], ["-Program"]], ["canon", ["af35m"], ["ii", "iii"], ["-II", "-III"]],
    ["pentax", ["me"], ["super", "f"], ["-Super"]], ["olympus", ["pen", "f"], ["ft", "fv"], ["-FT", "-FV"]],
    ["rollei", ["35"], ["s", "se", "t", "te", "led", "classic", "35s", "35se", "35t", "35te"], ["-35S", "-35SE", "-35T", "-35TE", "-SE", "-TE", "-LED", "-Classic"]],
    ["fujifilm", ["klasse"], ["s", "w"], ['-"Klasse S"', '-"Klasse W"']], ["fuji", ["klasse"], ["s", "w"], ['-"Klasse S"', '-"Klasse W"']]];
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
    return found.length === 1 ? NIKON_SERIES[found[0]].slice() : [];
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
    const mm = [...qt].some((t) => t.endsWith("mm") || /^\d+(?:\.\d+)?cm$/.test(t));
    let best = null;
    for (const [brands, need, keep, words, body] of (C.typeFamilies || [])) {
      if (!brands.some((b) => qt.has(b)) || !need.every((n) => qt.has(n)) || keep.some((k) => qt.has(k)) || (body && mm)) continue;
      if (!best || need.length > best[0].length) best = [need, words];
    }
    return best ? notInQuery(best[1].slice(0, 5), ebaySearchQuery(fq, "")) : [];
  }
  // link はリンクに実際に使う検索語（queryForTitle）。渡すと、型違い辞書はその語で引き、リンクにある語と同じ外す語は付けない（appraise.sibling_excludes と同じ）
  function siblingExcludes(query, refs, limit = 3, link = "") {
    const out = siblingExcludesBase(query, refs, limit, link);
    return link ? notInQuery(out, link) : out;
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
    const res = notInQuery([...new Set(out)].slice(0, limit).map((w) => "-" + w).concat(nikonSeriesExcludes(qt)), query);
    const have = new Set(res.map((w) => w.toLowerCase()));
    return res.concat(fam.filter((w) => !have.has(w.toLowerCase())));
  }
  // eBay の検索語は機種の語だけ（build_store.model_query と同じ。決まりの正規表現は C.modelQuery で Python から渡す）
  const MQ = C.modelQuery ? {
    lensLike: new RegExp(C.modelQuery.lensLike, "i"), kit: new RegExp(C.modelQuery.kitWords, "i"), fixed: new RegExp(C.modelQuery.fixedBody, "i"), fixedLens: C.modelQuery.fixedLens ? new RegExp(C.modelQuery.fixedLens, "i") : null,
    family: new RegExp(C.modelQuery.lensFamily, "i"), maker: new RegExp("^(?:" + C.modelQuery.lensMaker + ")", "i"), skip: new RegExp("^(?:" + C.modelQuery.bodySkip + ")$"),
    seriesBody: new Set(C.modelQuery.seriesBody), line: new Set(C.modelQuery.lensLine), series: new RegExp("^(?:" + C.modelQuery.series + ")$", "i"),
    gen: new RegExp("^(?:" + C.modelQuery.gen + ")$", "i"), keep: new RegExp("^(?:" + C.modelQuery.lensKeep + ")$") } : null;
  function bodyBeforeMmQ(title) {
    const t0 = String(title || "").normalize("NFKC");
    if (MQ.kit.test(t0)) return true;
    const hasFor = /\bfor\b|用/i.test(t0);
    if (MQ.fixed.test(t0) && !hasFor) return true;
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
  const LINK_HEAD_CODE = /^\s*([A-Za-z]{1,2}\d{2,5})\s+(\S+)/, LINK_HEAD_BODY = /^(?:D\d{2,4}|F\d{2,3}|[EKX]\d{2,3}|[AS]\d{3,4}|[MZ]\d{2}|N(?:50|55|60|65|70|75|80|90|2000|4004|6006|8008))$/;
  const LINK_SERIAL = /\d+(?:\.\d+)?\s*万\s*(?:番\s*)?台(?:代)?/g, LINK_WORD = /(?<![A-Za-z0-9\-])(?<!6 )(?:LENS|MF)(?![A-Za-z0-9\-])/gi;
  const LINK_COLOR = /(?<![A-Za-z0-9\-])(?:black|silver)(?![A-Za-z0-9\-])(?!\s*(?:paint|chrome))|(?:ブラック|シルバー)(?!\s*(?:ペイント|クローム))/gi;
  const LINK_ONE_DIGIT = /(?<![A-Za-z0-9\-])(EOS|Kiss|Mamiya|Canon|Nikon|Z|[DVC]-LUX|マミヤ|キヤノン|キャノン|ニコン)\s+([1-9])(?![A-Za-z0-9.\-\/+:×]|\s*(?:円|個|台|本|点|枚|回|年|月|日|号|番|速|段|倍|つ|コ(?!ン)|ヶ|か|セット))/gi;   // Nikon Z 5・Leica D-LUX 4 も（2026-12-03 続き）
  const LINK_ONE_DIGIT_JA = { "マミヤ": "mamiya", "キヤノン": "canon", "キャノン": "canon", "ニコン": "nikon" };
  // リンクの語の続きの直し（appraise の LINK_HEAD_NUM_RE〜link_extra と同じ。2026-12-03。どれもリンクだけ）
  const LINK_HEAD_NUM = /^\s*\d{1,4}\)\s*/, LINK_HEAD_CODE2 = /^\s*([A-Za-z]{1,2}\d{3,5}[*_][A-Za-z0-9*_]*|\d{2,4}[A-Za-z]{2,6}\d{2,4})\s+/;
  const LINK_USM = /(?<![A-Za-z])USM(?![A-Za-z])/i, LINK_ULTRASONIC = /(?<![A-Za-z])ULTRASONIC(?![A-Za-z])/gi, LINK_DI = /(?<=\d)(?=Di(?![A-Za-z]))/g;
  const LINK_AF_LENS = /(?<![A-Za-z0-9\-])AF(?=\s*レンズ)/g, LINK_DUP_SPEC = /(?<![A-Za-z0-9.\-])\d{2,3}(?:-\d{2,3})?\s*\/\s*1\s*:\s*\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?/g;
  const LINK_ZOOM_LENS = /(?<![A-Za-z0-9\-])ZOOM\s+(?=LENS(?![A-Za-z0-9\-]))/gi, LINK_LEICA = /leica|leitz|ライカ|ライツ/i;
  const LINK_TAIL_WORDS = new Set(["vr", "ii", "iii", "iv", "ed", "wr", "lm", "pro", "asph", "asph.", "apo", "stm", "is", "os", "vc", "do", "dn", "di", "dg",
    "art", "contemporary", "sports", "macro", "micro", "limited", "gm", "oss"]);
  const LINK_STAR = /(?<![A-Za-z])((?:PENTAX-)?(?:DA|FA))\s?[*★☆](?![A-Za-z])/gi, LINK_T_STAR = /(?<![A-Za-z0-9\-])T\s?[*★☆]/;
  const LINK_Z_S = /NIKKOR\s+Z\s+\d+(?:\.\d+)?(?:-\d+)?\s*mm\s+[fF]\s*\/?\s*\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?\s+S(?![A-Za-z0-9\-])/i;
  const LINK_FIXED_SKIP = new Set(["carl", "zeiss", "vario"]);
  // 頭の 数字5桁＋英字3字 の管理番号・「◯ショット」・Tamron の G2（appraise の LINK_HEAD_CODE3_RE・LINK_SHOT_RE・LINK_G2_RE と同じ。2026-12-03）
  const LINK_HEAD_CODE3 = /^\s*(\d{5}[A-Za-z]{3})\s+/, LINK_SHOT = /(?<![A-Za-z0-9.\-])[\d,]+\s*ショット/g;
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
    if (LINK_Z_S.test(prepped) && !ws.includes("S")) ws.splice(negAt(), 0, "S");
    if (LINK_TAMRON.test(prepped) && LINK_G2.test(prepped) && !ws.includes("G2")) ws.splice(negAt(), 0, "G2");
    return ws.join(" ");
  }
  function linkPrep(title) {
    let t = String(title || "").normalize("NFKC");
    const m = t.match(LINK_HEAD_CODE);
    if (m) {   // すぐ後ろがメーカー名で、その後ろに数字のある語がある時だけ
      const code = m[1], nxt = m[2], rest = t.slice(m[0].length);
      const isBrand = !!C.brandsEn[nxt.toLowerCase().replace(/^[.\-]+|[.\-]+$/g, "")] || C.brandsJa.some(([ja]) => nxt.startsWith(ja));
      if (isBrand && /\d/.test(rest) && !KNOWN_MODELS.has(code.toLowerCase()) && (/^[a-z]/.test(code) || !LINK_HEAD_BODY.test(code))) t = t.slice(m[0].length - nxt.length);
    }
    t = t.replace(LINK_HEAD_NUM, "");
    const m2 = t.match(LINK_HEAD_CODE2);
    if (m2 && !KNOWN_MODELS.has(m2[1].toLowerCase().replace(/[^a-z0-9]/g, "")) && hasBrand(t.slice(m2[0].length)) && /\d/.test(t.slice(m2[0].length))) t = t.slice(m2[0].length);
    const m3 = t.match(LINK_HEAD_CODE3);
    if (m3 && !KNOWN_MODELS.has(m3[1].toLowerCase()) && hasBrand(t.slice(m3[0].length)) && /\d/.test(t.slice(m3[0].length))) t = t.slice(m3[0].length);
    t = t.replace(LINK_SHOT, " ");
    t = t.replace(LINK_ULTRASONIC, LINK_USM.test(t) ? " " : " USM ").replace(LINK_DI, " ").replace(LINK_AF_LENS, " ");
    if (/\d\s*mm/i.test(t)) t = t.replace(LINK_DUP_SPEC, " ");
    t = t.split("ブラックペイント").join(" Black Paint ").split("ブラッククローム").join(" Black Chrome ");
    if (LINK_LEICA.test(t)) t = t.split("沈胴").join(" Collapsible ");
    const fixed = (MQ && MQ.fixedLens && MQ.fixedLens.test(t)) || /[μµ]|ミュー/.test(t);
    if (!fixed) t = t.replace(LINK_ZOOM_LENS, " ");
    t = t.replace(LINK_SERIAL, " ").replace(LINK_WORD, " ");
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
    const flags = FLAG_RES.filter(([, re]) => re.test(t)).map(([n]) => n);
    if (!flags.includes("付属品のみ?") && modelListTitle(t)) flags.push("付属品のみ?");
    return flags;
  }

  // 焦点距離（50mm・5cm）があればレンズ
  const lensy = (set) => has(set, (t) => t.endsWith("mm") || /^\d+(?:\.\d+)?cm$/.test(t));
  function matchRefs(query, refs) {
    const qt = tokensOf(query);
    if (!qt.size) return [];
    const qmm = lensy(qt);
    const qAcc = ACCESSORY_RE.test(query);
    const qSet = isSetTitle(query);
    const scored = [];
    for (const r of refs) {
      const rt = r.tset || (r.tset = new Set(r.tokens));
      if ([...qt].some((t) => THIRD.has(t) && !rt.has(t))) continue;
      const rb = [...rt].filter((t) => BRAND_SET.has(t));
      if (rb.length && !rb.some((t) => qt.has(t))) continue;
      if (qmm !== lensy(rt)) continue;
      if (r.acc && !qAcc) continue;
      // ボディ＋レンズの組の売値は単品に当てない。ボディの名前が全部この商品名にある（レンズ一体のコンパクト）ときだけ当てる（appraise.set_body_words。2026-12-01）
      if (r.setBody && !qSet && !(r.setBody.length && r.setBody.every((t) => qt.has(t)))) continue;
      if (premOf(qt) !== premOf(rt)) continue;  // appraise.premium_of（CONTAX T2 は「チタン」の語で分けない）
      if ((qt.has("nonai") && (rt.has("ai") || rt.has("ai-s"))) || (rt.has("nonai") && (qt.has("ai") || qt.has("ai-s")))) continue;
      if (pick(qt, GENS) !== pick(rt, GENS)) continue;
      if (mjuVariant(qt) !== mjuVariant(rt)) continue;  // μ の Zoom の型と単焦点は別物（appraise.mju_variant）
      if (linesConflict(qt, rt)) continue;  // XA と XA1、α7 と α7 II、Sigma の EX と Art は別物（appraise.lines_conflict）
      if (seriesOf(qt, qmm) !== seriesOf(rt, lensy(rt))) continue;
      if (qmm && (mountOf(qt) !== mountOf(rt) || (leicaMountOf(qt) && leicaMountOf(rt) && leicaMountOf(qt) !== leicaMountOf(rt)))) continue;
      if (qmm && formatOf(qt) !== formatOf(rt)) continue;  // 110・645・67 判のレンズと 35mm 判のレンズは別物（appraise.format_of）
      if (variantsConflict(qt, rt)) continue;
      // 実績側の英字の語（メーカー・レンズ銘など）が1つも無ければ別物（YASHICA 35mm 2.8 に ALPA 35mm 2.8 が当たっていた）
      if (![...rt].some((t) => !/\d/.test(t) && !COLORS.has(t) && qt.has(t))) continue;
      const digits = new Set([...rt].filter((t) => /\d/.test(t)));
      if (!sub(digits, qt)) continue;
      if (!digits.size) {
        const core = new Set([...rt].filter((t) => !COLORS.has(t)));
        if (![...core].some((t) => !BRAND_SET.has(t)) || !sub(core, qt)) continue;
      }
      const score = inter(qt, rt) / rt.size;
      if (score >= 0.6) scored.push([score, r]);
    }
    for (const tier of [0, 1, 2, 3]) {  // 3 = リサーチ（推定）
      const c = scored.filter(([, r]) => r.tier === tier);
      if (c.length) return c.sort((a, b) => b[0] - a[0]).slice(0, 10).map(([, r]) => r);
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
  const SHUTTER_BAD_RE = /シャッター(?:スピード|速度|幕|羽根?)?\s*(?:が|は|に|の|も)?\s*(?:動作|作動)?\s*(?:変化なし|変化しない|変化しません|変わらない|変わりません|切れない|切れません|切れず|下りない|下りません|降りない|降りません|おりない|おりません|不良|不調|故障|不動|粘り|粘る|ネバリ|不安定|効かない|効きません|動かない|動きません|開かない|開きません|閉じない|閉じません|破れ|穴)|シャッター(?:スピード|速度)?\s*[：:]\s*(?:不良|不調|NG|ＮＧ|×|不可|切れない|切れません|故障|不動)|(?:(?:一部|いくつか|数段|高速|低速|スロー)(?:の)?(?:シャッター)?(?:速度|スピード|側|域)|[0-9０-９\/／.]+\s*秒)\s*(?:が|は|のみ|だけ|も)?\s*(?:効かない|効きません|効いていない|効いていません|切れない|切れません|変化なし|変わらない|変わりません|不良|不調)/g;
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
    const toks = titleToQuery(title, 20).split(" ").filter(Boolean);
    // 知らないメーカーでも、先頭が英字の語ならメーカー名として扱う（Rodenstock Apo-Sironar-N など。無いと相場が当たらない）
    const brand = toks.length && (BRAND_SET.has(toks[0].toLowerCase()) || (/^[A-Za-z][A-Za-z-]{2,}$/.test(toks[0]) && !/\d/.test(toks[0]))) ? toks[0] : "";
    const rest = brand ? toks.slice(1) : toks;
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
  function matchPreferMemo(query, memoRefsList, otherRefs) {
    const m = matchRefs(query, memoRefsList);
    return m.length ? newestMemo(m) : matchRefs(query, otherRefs);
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
  const normTitle = (text) => String(text || "").normalize("NFKC").replace(/(\d)\s*(?:ミリ|㎜)/g, "$1mm");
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
    const cuts = spans.map((s) => s.start);
    const pieces = [head].concat(cuts.map((c, i) => seg.slice(c, i + 1 < cuts.length ? cuts[i + 1] : seg.length)));
    return pieces.filter((x) => x.trim());
  }
  // 組のはっきりした区切りがあり、中身が2つ以上（appraise.is_set_title と同じ。「・」「/」「()」は1つの名前の中にも出るので数えない）
  const SET_MARK_RE = /[＋+＆、]|(?<!\d),|,(?!\d)|&(?!\s*shoot)|\sと\s|\s(?:and|with)\s|セット|キット|\bkit\b/i;
  // 組の区切りに見えて組ではない「＋」（appraise.SET_CLEAN_RES と同じ）
  const SET_CLEAN_RES = [/\[[^\]]*\]/g, /(?<=[A-Za-z])\++\d*(?=\s|$)/g, /\+\s*(?:hood|cap|caps|case|strap|filter|box|manual)\b/gi];
  function setPartsLoose(title) {  // appraise._set_parts_loose と同じ
    let t = normTitle(title || "");
    for (const r of SET_CLEAN_RES) t = t.replace(r, " ");
    if (!SET_MARK_RE.test(t)) return [];
    const parts = setPartTitles(t).filter((p) => /\d/.test(p));
    if (parts.length >= 2) return parts;
    const loose = t.split(SET_SPLIT_RE).filter((p) => p && /[A-Za-z]/.test(p) && /\d/.test(p)).map((p) => p.trim());
    if (loose.length >= 2) return loose;
    // 数字の無いボディ（Pen-F など）とレンズを「+」でつないだ組（appraise._set_parts_loose と同じ。2026-12-02）
    const plus = t.split(/\s*[＋+]\s*/).map((p) => p.trim());
    if (plus.length >= 2 && plus.every((p) => /[A-Za-z]{3}/.test(p)) && plus.some((p) => /\d/.test(p)) && !plus.some((p) => ACCESSORY_RE.test(p))) return plus;
    return loose;
  }
  function isSetTitle(title) {
    return setPartsLoose(title).length >= 2;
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

  return { stripSearchNoise, titleToQuery, tokensOf, detectFlags, matchRefs, matchKantei, calculate, judge, modelKey, ebay, median, roundDown, matchPreferMemo, isMemo, conditionOf, conditionAdjusted, conditionNote, setPartTitles, setValue, KIT_RE, sweetSpot, siblingExcludes, bodyQuery, modelQuery, cleanQuery, ebaySearchQuery, queryForTitle };
}
if (typeof module !== "undefined" && module.exports) module.exports = { makeCore };
