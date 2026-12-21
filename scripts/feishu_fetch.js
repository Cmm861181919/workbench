'use strict';
/**
 * 飞书读取层：用「应用凭证」直接调开放平台接口，不依赖任何本机登录态。
 * 凭证从环境变量读取：FEISHU_APP_ID / FEISHU_APP_SECRET / FEISHU_DOC_TOKEN
 * 可选：FEISHU_API_BASE（默认 https://open.feishu.cn）
 */
const API = (process.env.FEISHU_API_BASE || 'https://open.feishu.cn').replace(/\/$/, '');
const DOC_TOKEN = process.env.FEISHU_DOC_TOKEN || 'QOs5dL6EUox2gexzlM7c0oaknNf';

let cache = { token: '', exp: 0 };

async function getToken() {
  const now = Date.now();
  if (cache.token && now < cache.exp) return cache.token;
  const appId = process.env.FEISHU_APP_ID;
  const appSecret = process.env.FEISHU_APP_SECRET;
  if (!appId || !appSecret) throw new Error('缺少 FEISHU_APP_ID / FEISHU_APP_SECRET 环境变量');
  const r = await fetch(API + '/open-apis/auth/v3/tenant_access_token/internal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ app_id: appId, app_secret: appSecret }),
  });
  const j = await r.json();
  if (!j.tenant_access_token) throw new Error('飞书凭证获取失败：' + JSON.stringify(j));
  cache = { token: j.tenant_access_token, exp: now + ((j.expire || 7200) - 120) * 1000 };
  return cache.token;
}

async function getBlocks() {
  const token = await getToken();
  const items = [];
  let pageToken = '';
  do {
    const qs = 'page_size=500' + (pageToken ? '&page_token=' + encodeURIComponent(pageToken) : '');
    const r = await fetch(`${API}/open-apis/docx/v1/documents/${encodeURIComponent(DOC_TOKEN)}/blocks?${qs}`, {
      headers: { Authorization: 'Bearer ' + token },
    });
    const j = await r.json();
    if (j.code !== 0) throw new Error('飞书文档读取失败 code=' + j.code + ' ' + (j.msg || ''));
    const data = j.data || {};
    items.push(...(data.items || []));
    pageToken = data.has_more ? data.page_token : '';
  } while (pageToken);
  return items;
}

function blockText(b) {
  const arr = (b.text && b.text.elements) || (b.heading1 && b.heading1.elements) || [];
  return arr.map((e) => (e.text_run ? e.text_run.content : '')).join('');
}

/** 把 blocks 还原成 { days: [{date, items:[{t,text}]}] }，与 workbench/data.json 结构一致 */
function blocksToDays(items) {
  const byId = new Map(items.map((b) => [b.block_id, b]));
  const root = items.find((b) => b.block_type === 1);
  if (!root) throw new Error('飞书文档没有根 block');
  const days = [];
  let cur = null;
  let planMode = false;
  for (const cid of root.children || []) {
    const b = byId.get(cid);
    if (!b) continue;
    const text = blockText(b).trim();
    if (b.block_type === 3) {
      if (/^20\d{6}$/.test(text)) { cur = { date: text, items: [] }; days.push(cur); planMode = false; }
      continue;
    }
    if (b.block_type !== 2 || !cur || !text) continue;
    const indent = b.text && b.text.style && b.text.style.indentation_level === 'OneLevelIndent';
    let t = 'text';
    if (/^明日.*计划[：:]?$/.test(text)) { t = 'planhead'; planMode = true; }
    else if (planMode && /^\d+\s*[、.．]/.test(text)) t = 'plan';
    else if (indent && /^\d+\s*[）)]/.test(text)) t = 'sub';
    else if (/^\d+\s*[、.．]/.test(text)) { t = 'item'; planMode = false; }
    else if (/^\d+\s*[）)]\s*/.test(text)) { t = 'sub'; planMode = false; }
    else { t = 'text'; planMode = false; }
    cur.items.push({ t, text });
  }
  return { source: '飞书文档「每日事项记录」', fetchedAt: new Date().toISOString(), days };
}

async function fetchDaily() {
  const items = await getBlocks();
  return blocksToDays(items);
}

module.exports = { fetchDaily, blocksToDays, DOC_TOKEN };
