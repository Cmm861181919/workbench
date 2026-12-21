const lightCss = `
/* ===== 工作台补充样式（基于极光骨架令牌） ===== */
html{background:#0d0f12}
body{background:transparent;overflow-x:hidden}
.wrap{max-width:1180px;margin:0 auto;padding:0 20px 90px;position:relative;z-index:1}
.toph{margin:56px 0 34px;position:relative}
.toph .tagline{display:inline-block;font-size:12px;letter-spacing:.18em;color:var(--cyan2);border:1px solid var(--glass-b);border-radius:20px;padding:5px 14px;margin-bottom:18px;background:var(--glass)}
.toph h1{font-family:var(--serif);font-size:clamp(1.8rem,4.6vw,2.6rem);font-weight:900;line-height:1.22}
.toph h1 .gold-grad{background:var(--grad);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;background-size:220% auto;animation:shimmer 6s linear infinite}
.toph p{color:var(--muted2);font-size:14px;line-height:1.9;margin-top:12px;max-width:680px}
.toph img.logo{height:58px;display:block;margin-bottom:18px}
.toph .meta-line{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
.toph .meta-line span{font-size:12.5px;color:var(--muted);border:1px solid var(--glass-b);border-radius:20px;padding:5px 14px;background:var(--glass)}
.mod-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:26px}
.mod{position:relative;display:block;text-decoration:none;color:inherit;min-height:176px;padding:22px 22px 18px;background:var(--glass);border:1px solid var(--glass-b);border-radius:1.2rem;backdrop-filter:blur(16px);transition:transform .35s,box-shadow .35s,border-color .35s;overflow:hidden}
.mod:hover{transform:translateY(-5px);box-shadow:0 22px 44px -18px rgba(212,136,46,.38);border-color:rgba(223,163,77,.32)}
a.mod{border-top:3px solid var(--gold3);cursor:pointer}
a.mod::after{content:"查看完整记录 →";position:absolute;right:22px;top:22px;font-size:12px;color:var(--gold1);opacity:.85;letter-spacing:.04em;transition:opacity .3s,transform .3s}
a.mod:hover::after{opacity:1;transform:translateX(3px)}
.mod .mod-h{display:flex;align-items:baseline;gap:10px;margin-bottom:12px}
.mod .mod-h i{font-style:normal;font-family:var(--serif);font-size:12px;font-weight:700;color:var(--gold1);opacity:.7;flex:none}
.mod .mod-h b{font-family:var(--serif);font-size:1.08rem;color:var(--gold1);font-weight:800;display:flex;align-items:center;gap:8px}
.mod .mod-h b::before{content:"";width:4px;height:15px;background:var(--grad);border-radius:3px;display:inline-block}
.mod.c2 .mod-h b::before{background:linear-gradient(120deg,var(--cyan3),var(--cyan1))}
.mod.c3 .mod-h b::before{background:linear-gradient(120deg,var(--mag3),var(--mag1))}
.mod .latest{font-size:12px;color:var(--cyan2);letter-spacing:.14em;font-weight:700;margin-bottom:4px}
.mod .arrow{position:absolute;right:26px;top:50%;transform:translateY(-50%);font-size:18px;color:var(--gold1);opacity:.75;transition:transform .3s,opacity .3s}
.mod:hover .arrow{transform:translateY(-50%) translateX(4px);opacity:1}
.mod .date{font-family:var(--serif);font-size:1.5rem;font-weight:800;line-height:1.15;background:var(--grad);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.mod .excerpt{font-size:13px;color:var(--muted2);line-height:1.8;margin-top:10px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;padding-right:44px;min-height:70px}
.mod .count{position:absolute;right:22px;bottom:16px;font-size:11.5px;color:var(--gold1);border:1px solid rgba(223,163,77,.28);border-radius:20px;padding:3px 10px;background:rgba(212,136,46,.10);letter-spacing:.02em}
.mod .empty{font-size:13px;color:var(--muted);line-height:1.85;text-align:center;flex:1;display:flex;align-items:center;justify-content:center;min-height:84px;gap:8px}
.mod.is-empty{display:flex;flex-direction:column}
.mod .empty::before{display:none}

.mod .empty-top{color:var(--muted);font-size:12px;letter-spacing:.14em}

/* 详情页 */
.detail-wrap{max-width:920px;margin:0 auto;padding:0 20px 90px;position:relative;z-index:1}
.detail-head{padding:48px 0 8px}
.back{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--muted2);text-decoration:none;padding:7px 14px;border:1px solid var(--glass-b);border-radius:20px;background:var(--glass);margin-bottom:24px;transition:.2s}
.back:hover{color:var(--gold1);border-color:rgba(223,163,77,.4)}
.detail-head .tagline{display:inline-block;font-size:12px;letter-spacing:.18em;color:var(--cyan2);border:1px solid var(--glass-b);border-radius:20px;padding:5px 14px;margin-bottom:16px;background:var(--glass)}
.detail-head h1{font-family:var(--serif);font-size:clamp(1.8rem,4.4vw,2.5rem);font-weight:900;line-height:1.2}
.detail-head h1 .gold-grad{background:var(--grad);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.detail-head p{color:var(--muted2);font-size:13.5px;margin-top:10px}
.day{position:relative;padding:26px 0 8px 34px;border-left:1px solid var(--glass-b);margin-left:8px}
.day:last-child{padding-bottom:30px}
.day::before{content:"";position:absolute;left:-5px;top:33px;width:9px;height:9px;border-radius:50%;background:var(--gold1);box-shadow:0 0 12px rgba(233,192,125,.65)}
.day:first-child::before{background:var(--cyan1);box-shadow:0 0 12px rgba(127,224,230,.7)}
.day .d-h{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.day .d-date{font-family:var(--serif);font-size:1.35rem;font-weight:800;line-height:1.1;background:var(--grad);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.day .d-sub{font-size:12.5px;color:var(--muted);letter-spacing:.06em}
.day .d-list{display:flex;flex-direction:column;gap:10px}
.day .it{font-size:14px;color:var(--muted2);line-height:1.9;padding-left:26px;position:relative}
.day .it .no{position:absolute;left:0;top:0;font-family:var(--serif);font-weight:700;color:var(--gold1);font-size:13px}
.day .it.sub{padding-left:44px}
.day .it.sub .no{left:18px;color:var(--cyan1)}
.day .it.plain{padding-left:16px;color:var(--muted);font-size:13.5px}
.day .it.inline-plan{padding-left:16px;color:var(--cyan2);font-weight:700;letter-spacing:.04em}
.day .it.plain .no{display:none}
.day .plan-head{font-size:13px;font-weight:700;color:var(--cyan1);letter-spacing:.06em;margin-top:6px}
.day .it.plan{padding-left:26px}
.day .it.plan .no{position:static;display:inline-block;margin-right:8px;color:var(--cyan1)}
.day .it.plan .no::before{content:""}
.day .it.plan .no{width:16px;font-size:12px}

@media(max-width:900px){.mod-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:600px){.mod-grid{grid-template-columns:1fr}.wrap,.detail-wrap{padding-left:16px;padding-right:16px;overflow:hidden}.mod{min-height:0}.toph{margin-top:36px}.toph h1{font-size:1.85rem}.toph p{font-size:13.5px}.mod .excerpt{padding-right:0;min-height:0}.mod .count{position:static;display:inline-block;margin-top:10px}a.mod::after{position:static;display:inline-block;margin-left:10px;top:auto;right:auto}}
`;
// 打印：与骨架一致，用静态背景图替换极光（放在这里统一处理）
const printCss = `
@media print{
  body{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .aurora{position:fixed;inset:0;z-index:-2;background:radial-gradient(70vw 55vh at 12% -6%,rgba(192,110,36,.42),transparent 62%),radial-gradient(60vw 50vh at 92% 0%,rgba(166,75,214,.40),transparent 62%),radial-gradient(45vw 40vh at 50% 42%,rgba(223,163,77,.14),transparent 70%),radial-gradient(75vw 60vh at 80% 80%,rgba(42,157,159,.42),transparent 68%),radial-gradient(60vw 45vh at 8% 94%,rgba(223,163,77,.26),transparent 65%),#0d0f12}
  .blob,.grain{display:none!important}
  .mod:hover{transform:none}
  .mod-grid{gap:14px}
}
`;
