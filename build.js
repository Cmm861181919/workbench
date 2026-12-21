'use strict';
/**
 * 生成器：调飞书开放平台拉「每日事项记录」→ 渲染 workbench/index.html + detail.html
 * 用于 GitHub Actions 定时刷新（也手动可跑）。
 *
 * 环境变量：
 *   FEISHU_APP_ID       飞书应用 App ID
 *   FEISHU_APP_SECRET   飞书应用 App Secret
 *   FEISHU_DOC_TOKEN    可选，默认每日事项记录文档
 *
 * 用法：node build.js
 */
const fs = require('fs');
const path = require('path');
const { fetchDaily } = require('./scripts/feishu_fetch');
const { renderIndex, renderDetailPage } = require('./workbench/render');

const here = __dirname;
const OUT = path.join(here, 'workbench');

(async () => {
  const data = await fetchDaily();
  if (!data.days.length) throw new Error('飞书返回 0 天数据，可能文档结构变了');
  fs.writeFileSync(path.join(OUT, 'index.html'), renderIndex(data), 'utf8');
  fs.writeFileSync(path.join(OUT, 'detail.html'), renderDetailPage(data), 'utf8');
  fs.writeFileSync(path.join(OUT, 'data.json'), JSON.stringify(data, null, 1), 'utf8');
  const total = data.days.reduce((n, d) => n + d.items.length, 0);
  console.log(`已生成：${data.days.length} 天 / ${total} 条，最新 ${data.days[0].date}`);
})().catch((e) => { console.error(e && e.message); process.exit(1); });
