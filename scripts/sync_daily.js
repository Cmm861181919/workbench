#!/usr/bin/env node
/**
 * 每日事项记录同步：ima 笔记 → 飞书文档（单向）
 *
 * 用法：
 *   node scripts/sync_daily.js              # 正常跑，只追加飞书里没有的新日期
 *   node scripts/sync_daily.js --dry-run    # 只打印将要插入的内容，不写飞书
 *   node scripts/sync_daily.js --ima-file x.html   # 用本地 DOM 快照代替抓取，便于测试
 *
 * 规则（来自《工作接续手册》）：
 *   - ima 笔记最新日期在最顶部，只能读不能写
 *   - 飞书文档结构：h1「每日事项记录」→ 一个空 h1 → 每个日期一个 h1（YYYYMMDD，倒序）
 *   - 条目用 <p>「1、内容」，二级条目 <p text-indent="1">「1）内容」
 *   - 新日期整段插到那个空 h1 后面（block_insert_after）
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const IMA_URL = 'https://ima.qq.com/note/share/_A0bMLGI8AGULpMSb1FlMA?channel=4';
const DOC_TOKEN = process.env.SYNC_DOC_TOKEN || 'QOs5dL6EUox2gexzlM7c0oaknNf';
const CHROME = process.env.SYNC_CHROME || [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p)) || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const valOf = (f) => {
  const i = args.indexOf(f);
  return i >= 0 ? args[i + 1] : undefined;
};

const DRY = has('--dry-run');
const IMA_FILE = valOf('--ima-file');

function fail(msg) {
  console.error('FAIL ' + msg);
  process.exit(1);
}

function log(msg) {
  console.log(msg);
}

/* ---------- 1. 取 ima 页面 DOM ---------- */

function readImaDom() {
  if (IMA_FILE) {
    if (!fs.existsSync(IMA_FILE)) fail('--ima-file 不存在：' + IMA_FILE);
    return fs.readFileSync(IMA_FILE, 'utf8');
  }
  if (!fs.existsSync(CHROME)) fail('找不到 Chrome：' + CHROME);
  const out = execFileSync(
    CHROME,
    ['--headless=new', '--disable-gpu', '--virtual-time-budget=15000', '--dump-dom', IMA_URL],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 60000, stdio: ['ignore', 'pipe', 'ignore'] }
  );
  if (!out || out.length < 1000) fail('ima 页面抓取为空，可能未登录或网络不通');
  return out;
}

/* ---------- 2. 解析出日期小节 ---------- */

function stripTags(html) {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\u200b/g, '')
    .trim();
}

function parseIma(dom) {
  const blockRe = /<(div|h1|h2|p)[^>]*class="slate-(h1|h2|p)[^"]*"[^>]*>([\s\S]*?)<\/\1>/g;
  const sections = [];
  let cur = null;
  let m;
  while ((m = blockRe.exec(dom)) !== null) {
    const kind = m[2];
    const text = stripTags(m[3]);
    if (!text) continue;
    if (kind !== 'p' && /^20\d{6}$/.test(text)) {
      cur = { date: text, lines: [] };
      sections.push(cur);
      continue;
    }
    if (!cur || kind !== 'p') continue;
    // 多行段落按换行拆开
    for (const raw of text.split('\n')) {
      const line = raw.trim();
      if (!line) continue;
      cur.lines.push({ text: line, level: /^\d+\s*[）)]/.test(line) ? 2 : 1 });
    }
  }
  return sections;
}

/* ---------- 3. 读飞书文档结构 ---------- */

function runCli(cliArgs, opts = {}) {
  const cmd = ['lark-cli', ...cliArgs].join(' ');
  const r = spawnSync(cmd, {
    shell: true,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    timeout: 120000,
    cwd: opts.cwd || process.cwd(),
  });
  if (r.error) fail('调用 lark-cli 失败：' + r.error.message);
  return (r.stdout || '') + (r.stderr || '');
}

function readFeishu() {
  const raw = runCli(['docs', '+fetch', '--doc', DOC_TOKEN, '--detail', 'with-ids']);
  let json;
  try {
    json = JSON.parse(raw.slice(raw.indexOf('{')));
  } catch (e) {
    fail('飞书文档返回无法解析：' + raw.slice(0, 200));
  }
  if (!json.ok) fail('飞书文档读取失败：' + JSON.stringify(json.error || json));
  const content = json.data.document.content || '';

  const dates = new Set();
  const h1Re = /<h1 id="[^"]+">([\s\S]*?)<\/h1>/g;
  let m;
  while ((m = h1Re.exec(content)) !== null) {
    const t = stripTags(m[1]);
    if (/^20\d{6}$/.test(t)) dates.add(t);
  }
  const anchorM = content.match(/<h1 id="([^"]+)"><\/h1>/);
  return { dates, anchor: anchorM ? anchorM[1] : null, content };
}

/* ---------- 4. 组装 XML ---------- */

function esc(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');
}

function buildXml(sections) {
  const out = [];
  for (const s of sections) {
    out.push('<h1>' + s.date + '</h1>');
    for (const l of s.lines) {
      out.push(l.level === 2 ? '<p text-indent="1">' + esc(l.text) + '</p>' : '<p>' + esc(l.text) + '</p>');
    }
  }
  return out.join('');
}

/* ---------- 5. 主流程 ---------- */

function main() {
  const dom = readImaDom();
  const imaSections = parseIma(dom);
  if (!imaSections.length) fail('没从 ima 页面解析出任何日期，页面结构可能变了');
  log('ima 最新日期：' + imaSections[0].date + '（共 ' + imaSections.length + ' 个日期可见）');

  const feishu = readFeishu();
  if (!feishu.anchor) fail('飞书文档里找不到那个空 h1 锚点，已停止（不要盲插）');
  log('飞书已有日期：' + [...feishu.dates].sort().reverse().slice(0, 5).join(' / '));

  const todo = imaSections
    .filter((s) => !feishu.dates.has(s.date))
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  if (!todo.length) {
    log('无新日期，飞书已是最新，本次不写入。');
    return;
  }

  const xml = buildXml(todo);
  log('待插入日期：' + todo.map((s) => s.date).join(' / ') + '（' + todo.reduce((n, s) => n + s.lines.length, 0) + ' 条）');

  if (DRY) {
    log('--- dry-run，以下内容未写入 ---');
    log(xml);
    return;
  }

  const tmp = path.join(os.tmpdir(), 'daily_sync_' + Date.now() + '.xml');
  fs.writeFileSync(tmp, xml, 'utf8');

  const upd = runCli([
    'docs', '+update',
    '--doc', DOC_TOKEN,
    '--command', 'block_insert_after',
    '--block-id', feishu.anchor,
    '--content', '@' + tmp,
  ]);
  fs.unlinkSync(tmp);

  let uj = null;
  try { uj = JSON.parse(upd.slice(upd.indexOf('{'))); } catch (e) { /* ignore */ }
  if (uj && uj.ok === false) fail('写入失败：' + JSON.stringify(uj.error || uj));

  // 回读校验
  const after = readFeishu();
  const missing = todo.filter((s) => !after.dates.has(s.date)).map((s) => s.date);
  if (missing.length) fail('写入后回读仍缺日期：' + missing.join(',') + '，请人工检查');

  log('已写入并校验通过：' + todo.map((s) => s.date).join(' / '));
}

main();
