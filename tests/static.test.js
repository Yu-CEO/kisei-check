/**
 * static.test.js：ページ全体の決まり（通信・保存・見た目・機密・規約）をファイルの中身から確かめる。
 * AC-6・AC-9・AC-10・AC-16・AC-17・AC-18・AC-20。
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const H = require("./helpers");

const ROOT = path.join(__dirname, "..");
const jsFiles = H.listFiles(path.join(H.WEB_DIR, "js"), [".js"]);
const webTexts = H.listFiles(H.WEB_DIR, [".js", ".css", ".html"]).map((file) => ({ file, text: fs.readFileSync(file, "utf8") }));

/** コメントを除いたコードだけ（コメントに書いた言葉で検査が反応しないように） */
function codeOnly(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

test("AC-10 通信・保存に使う仕組みをコードで使っていない", () => {
  const banned = [
    "fetch(", "XMLHttpRequest", "WebSocket", "sendBeacon", "EventSource", "importScripts",
    "localStorage", "sessionStorage", "indexedDB", "document.cookie", "caches.", "serviceWorker", "new Image("
  ];
  jsFiles.forEach((file) => {
    const code = codeOnly(fs.readFileSync(file, "utf8"));
    banned.forEach((word) => assert.ok(!code.includes(word), path.basename(file) + " に " + word));
  });
});

test("AC-10 index.html：CSP で外への送り先を止め、外のファイル・計測・入力欄が無い", () => {
  const html = H.readWeb("index.html");
  const csp = html.match(/Content-Security-Policy"\s+content="([^"]+)"/);
  assert.ok(csp, "CSP がありません");
  ["default-src 'none'", "script-src 'self'", "style-src 'self'", "connect-src 'none'", "form-action 'none'"].forEach((part) => {
    assert.ok(csp[1].includes(part), part);
  });
  assert.ok(!/unsafe-inline|unsafe-eval|https?:/.test(csp[1]));
  const srcs = html.match(/(src|href)="[^"]+"/g) || [];
  srcs.forEach((attr) => assert.ok(!/https?:\/\//.test(attr), "外のファイルを読んでいる：" + attr));
  assert.ok(!/<input|<textarea|<form|<select/i.test(html));
  assert.ok(!/<script>[^<]/.test(html), "ページの中に直接書いたスクリプトがある");
  assert.ok(!/ style="/.test(html));
});

test("AC-10 計測を入れていない（外のサービスの名前が無い）", () => {
  webTexts.forEach(({ file, text }) => {
    ["google-analytics", "gtag", "goatcounter", "googletagmanager"].forEach((word) => {
      assert.ok(!text.toLowerCase().includes(word), path.basename(file) + " に " + word);
    });
  });
});

test("AC-1・AC-6 index.html：題名・viewport・コードの読み込み順", () => {
  const html = H.readWeb("index.html");
  assert.ok(html.includes("<title>帰省で15分 親のスマホ いっしょにチェック</title>"));
  assert.ok(html.includes('name="viewport"'));
  const order = ["check_items", "ui_text", "dom_helper", "check_flow", "device_pick", "start_view", "check_view", "passphrase_card", "ending_view", "app"];
  let last = -1;
  order.forEach((name) => {
    const position = html.indexOf('js/' + name + '.js"');
    assert.ok(position > last, name + " の読み込み順");
    last = position;
  });
});

test("AC-6 時計・時間で動くものをコードで使っていない（残り時間・急がせる表示が作れない）", () => {
  jsFiles.forEach((file) => {
    const code = codeOnly(fs.readFileSync(file, "utf8"));
    ["Date", "setInterval", "setTimeout", "requestAnimationFrame", "performance."].forEach((word) => {
      assert.ok(!code.includes(word), path.basename(file) + " に " + word);
    });
  });
  const css = H.readWeb("css/style.css") + H.readWeb("css/print.css");
  assert.ok(!/blink|infinite/i.test(css), "点滅・くり返しの動き");
});

test("AC-16 文字の大きさ：本文18px以上・押せるものは56px以上（style.css）", () => {
  const css = H.readWeb("css/style.css");
  const sizes = [...css.matchAll(/--fs-[a-z]+:\s*(?:clamp\()?(\d+)px/g)].map((m) => Number(m[1]));
  assert.ok(sizes.length >= 5);
  sizes.forEach((px) => assert.ok(px >= 18, "18px未満の文字：" + px));
  // font-size を直接 px で書いた所も 18px 以上（数字の大きさの指定のみ）
  [...css.matchAll(/font-size:\s*(\d+)px/g)].forEach((m) => assert.ok(Number(m[1]) >= 18, m[0]));
  assert.ok(/--tap-min:\s*56px/.test(css));
  assert.ok(/--btn-h:\s*68px/.test(css));
  assert.ok(!/min-height:\s*(\d|[1-4]\d)px/.test(css), "56px未満の押せる高さ");
});

test("AC-16 360px で横にはみ出さない作り（折り返し・横スクロール止め）と、答えのボタンの文字の札", () => {
  const css = H.readWeb("css/style.css");
  assert.ok(css.includes("overflow-x:hidden"));
  assert.ok(css.includes("box-sizing:border-box"));
  assert.ok(/\.app\{[^}]*max-width:var\(--page-max\)/.test(css));
  const checkView = H.readWeb("js/check_view.js");
  assert.ok(checkView.includes('className: "mk"'), "済・元から・あと の札");
});

test("AC-17 動きを減らす設定で、画面の切り替えの動きが止まる", () => {
  const css = H.readWeb("css/style.css");
  const reduce = css.match(/@media \(prefers-reduced-motion:reduce\)\{([\s\S]*?)\n\}/);
  assert.ok(reduce, "prefers-reduced-motion がありません");
  assert.ok(/--move:0ms/.test(reduce[1]));
  assert.ok(/animation:none/.test(reduce[1]));
});

test("AC-18 ページ・データ・コメント・テスト・README に、内輪の言葉や機密の言葉が無い", () => {
  const targets = H.listFiles(ROOT, [".js", ".css", ".html", ".md", ".yml"])
    .filter((file) => !file.includes(path.sep + "docs" + path.sep) && !file.includes(path.sep + "ci" + path.sep));
  assert.ok(targets.length >= 15);
  // 機密の言葉は、ここに書かず外から受け取る（CI は環境変数 CONFIDENTIAL_WORDS、手元は .confidential_words.txt）。無ければ何もしない
  const wordsFile = path.join(ROOT, ".confidential_words.txt");
  const fromFile = fs.existsSync(wordsFile) ? fs.readFileSync(wordsFile, "utf8") : "";
  const secretWords = ((process.env.CONFIDENTIAL_WORDS || "") + "\n" + fromFile)
    .split(/\r?\n/).map((w) => w.trim()).filter(Boolean);
  secretWords.forEach((word) => {
    targets.forEach((file) => {
      // 失敗の表示にも言葉は出さず、ファイル名だけ出す
      assert.ok(!fs.readFileSync(file, "utf8").includes(word), path.relative(ROOT, file) + " に機密の言葉があります");
    });
  });
});

test("AC-18 画面の部品の名前（class・id）に広告っぽい名前を使っていない", () => {
  webTexts.forEach(({ file, text }) => {
    if (file.endsWith(".js") || file.endsWith(".html") || file.endsWith(".css")) {
      const hits = (text.match(/(?:class(?:Name)?[=:]\s*"[^"]*\b(?:ad|adv|ads|banner|sponsor)[a-z-]*\b[^"]*")/g) || []);
      assert.strictEqual(hits.length, 0, path.basename(file) + "：" + hits.join(","));
    }
  });
});

test("AC-20 規約：1ファイル300行以内・先頭に日本語の説明コメント", () => {
  webTexts.forEach(({ file, text }) => {
    const lines = text.split("\n").length;
    assert.ok(lines <= 300, path.basename(file) + " が " + lines + " 行");
    if (file.endsWith(".js") || file.endsWith(".css")) {
      assert.ok(/^\/\*\*[\s\S]*?[ぁ-んァ-ン一-龥]/.test(text), path.basename(file) + " の先頭コメント");
    }
  });
});
