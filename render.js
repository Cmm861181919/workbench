'use strict';
/**
 * 渲染层：把「每日事项记录」数据渲染成工作台 HTML。
 * 样式与 build.js 同一来源（_skin.css + _css_part.js），页面与现有 workbench 一致。
 */
const fs = require('fs');
const path = require('path');
const here = __dirname;

const skinCss = fs.readFileSync(path.join(here, '_skin.css'), 'utf8');
const cssPart = fs.readFileSync(path.join(here, '_css_part.js'), 'utf8');

let lightCss = '';
let printCss = '';
try {
  const fn = new Function(cssPart + '\nreturn { lightCss: typeof lightCss === "undefined" ? "" : lightCss, printCss: typeof printCss === "undefined" ? "" : printCss };');
  const r = fn();
  lightCss = r.lightCss || '';
  printCss = r.printCss || '';
} catch (e) {
  console.error('[render] 解析 css 片段失败:', e.message);
}

const logoPath = path.join(here, 'logo.png');
const hasLogo = fs.existsSync(logoPath);
const logoData = hasLogo ? 'data:image/png;base64,' + fs.readFileSync(logoPath).toString('base64') : '';

const BODY_BG = `<div class="aurora"></div><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div><div class="grain"></div>`;

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const fmtDate = (d) => `${Number(d.slice(4, 6))}月${Number(d.slice(6, 8))}日`;

function totalItems(data) {
  return data.days.reduce((n, d) => n + d.items.length, 0);
}

function stripNo(s) {
  return String(s).replace(/^\s*\d+\s*[、.．）)]\s*/, '');
}

/* 详情页：把 data.json 的结构渲染成 HTML */
function renderDetail(data) {
  return data.days.map((d) => {
    const seq = { item: 0, sub: 0 }; let planNo = 0; let plan = false;
    const rows = [];
    for (const it of d.items) {
      const text = it.text || '';
      if (it.t === 'planhead' || /^明日.*计划[：:]?$/.test(text)) {
        plan = true;
        rows.push(`<div class="plan-head">${esc(text)}</div>`);
        continue;
      }
      if (it.t === 'plan') {
        planNo++;
        rows.push(`<div class="it plan"><span class="no">${planNo}、</span>${esc(stripNo(text))}</div>`);
        continue;
      }
      if (it.t === 'sub') {
        plan = false; seq.sub++;
        rows.push(`<div class="it sub"><span class="no">${seq.sub}）</span>${esc(stripNo(text))}</div>`);
        continue;
      }
      if (it.t === 'item') {
        plan = false; seq.item++;
        rows.push(`<div class="it"><span class="no">${seq.item}、</span>${esc(stripNo(text))}</div>`);
        continue;
      }
      rows.push(`<div class="it plain">${esc(text)}</div>`);
    }
    return `<article class="day"><div class="d-h"><span class="d-date">${d.date.slice(0, 4)}.${d.date.slice(4, 6)}.${d.date.slice(6, 8)}</span><span class="d-sub">${d.items.length} 条</span></div><div class="d-list">${rows.join('')}</div></article>`;
  }).join('\n');
}

const MODULES = [
  { no: '01', name: '每日事项记录', cls: 'c1', kind: 'data' },
  { no: '02', name: '模块 02', cls: 'c2', kind: 'empty' },
  { no: '03', name: '模块 03', cls: 'c3', kind: 'empty' },
  { no: '04', name: '模块 04', cls: 'c1', kind: 'empty' },
  { no: '05', name: '模块 05', cls: 'c2', kind: 'empty' },
  { no: '06', name: '模块 06', cls: 'c3', kind: 'empty' },
];

function renderIndex(data) {
  const latest = data.days[0];
  if (!latest) {
    return page({ title: '川禾川调 · 工作台', body: emptyStateBody('暂无事项记录') });
  }
  const itemOne = latest.items.find((i) => i.t === 'item') || latest.items[0] || { text: '' };

  const cards = MODULES.map((m) => {
    if (m.kind === 'data') {
      return `<a class="mod ${m.cls}" href="detail" aria-label="查看完整的每日事项记录">
      <div class="mod-h"><i>${m.no}</i><b>${m.name}</b></div>
      <div class="latest">最新 · ${fmtDate(latest.date)}</div>
      <div class="date">${latest.date.slice(0, 4)}.${latest.date.slice(4, 6)}.${latest.date.slice(6, 8)}</div>
      <div class="excerpt">${esc(itemOne.text)}</div>
      <span class="count">共 ${data.days.length} 天</span>
    </a>`;
    }
    return `<div class="mod ${m.cls} is-empty" aria-label="${m.name}（暂无内容）">
    <div class="mod-h"><i>${m.no}</i><b>${m.name}</b></div>
    <div class="empty-top">暂无内容</div>
    <div class="empty">这个模块还空着<br>后续补充</div>
  </div>`;
  }).join('\n');

  const body = `
<nav><div class="nav-inner"><b>川禾川调 · 工作台</b><a href="./" style="background:var(--gold3);color:#0a0a0a">首页</a><a href="detail">每日事项记录</a></div></nav>
<div class="wrap">
  <div class="toph">
    ${hasLogo ? `<img class="logo" src="${logoData}" alt="川禾川调集团">` : ''}
    <span class="tagline">川禾川调集团 · 工作台</span>
    <h1>手边这几件事，<br><span class="gold-grad">一屏看全。</span></h1>
    <p>这里会陆续接入团队正在推进的事情。目前只有「每日事项记录」写好了，其余模块先占位，后续逐个填上。</p>
    <div class="meta-line"><span>数据来源：飞书每日事项记录</span><span>最近更新：${fmtDate(latest.date)}</span><span>共 ${data.days.length} 天记录</span></div>
  </div>
  <div class="mod-grid">
${cards}
  </div>
</div>`;
  return page({ title: '川禾川调 · 工作台', body });
}

function renderDetailPage(data) {
  const latest = data.days[0];
  const body = `
<nav><div class="nav-inner"><b>川禾川调 · 工作台</b><a href="./">首页</a><a href="detail" style="background:var(--gold3);color:#0a0a0a">每日事项记录</a></div></nav>
<div class="detail-wrap">
  <div class="detail-head">
    <a class="back" href="./">← 返回工作台</a>
    <span class="tagline">每日事项记录 · 完整版</span>
    <h1>${latest ? fmtDate(latest.date) : '—'} <span class="gold-grad">起 ${data.days.length} 天记录</span></h1>
    <p>单向归档：ima 笔记随手记 → 飞书文档正式归档。这里展示飞书里已归档的全部内容，共 ${data.days.length} 个日期、${totalItems(data)} 条。</p>
  </div>
${renderDetail(data)}
</div>`;
  return page({ title: '每日事项记录 · 川禾川调工作台', body });
}

function emptyStateBody(msg) {
  return `<div class="wrap"><div class="toph"><span class="tagline">川禾川调集团 · 工作台</span><h1>${esc(msg)}</h1><p>请稍后再试，或检查飞书文档是否可访问。</p></div></div>`;
}

function page({ title, body }) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
${skinCss}
${lightCss}
${printCss}
</style>
</head>
<body>
${BODY_BG}
${body}
<footer>
  <b>川禾川调集团</b> · 工作台 ｜ 记录数据来源于飞书文档「每日事项记录」 ｜ 单文件自包含 · 不构成投资建议
</footer>
</body>
</html>`;
}

module.exports = { renderIndex, renderDetailPage, renderDetail, esc, fmtDate };
