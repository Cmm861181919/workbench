# 川禾川调 · 工作台（GitHub 免费托管版）

目标：**电脑关不关机都不影响**，点链接就能看最新记录；后续其他模块也加到这个工作台上。

## 原理

```
GitHub Actions 定时任务（每2小时，免费）
   ↓
node build.js  → 调飞书开放平台拉「每日事项记录」
   ↓
生成 workbench/index.html + detail.html + data.json
   ↓
自动 commit + push 回仓库
   ↓
GitHub Pages 提供固定网址：https://<用户名>.github.io/<仓库名>/
```

不需要服务器、不需要电脑开机、不需要买任何东西。
私有仓库每月免费 2000 分钟 Actions 额度，这个任务一次约 20 秒，一天 12 次 ≈ 用 4 分钟/天，额度绰绰有余。

## 一次性部署步骤（约 15 分钟）

### 1. 建 GitHub 仓库

- 注册/登录 github.com
- 右上角 + → New repository
- 仓库名建议 `workbench`（或 `chct-workbench`）
- 选 **Private**（私有）——这样只有你能看，也可以随时改成公开
- 创建

### 2. 把这几个东西传进仓库

在仓库页面点 **Add file → Upload files**，把本目录（也就是 `D:\wbwork\2026-12-07-09-04-55`）里这些传上去（保持目录结构）：

```
build.js
scripts/feishu_fetch.js
workbench/  （整个文件夹：index.html、detail.html、render.js、_skin.css、_css_part.js、logo.png、data.json）
.github/workflows/update-workbench.yml
```

> 传 `.github` 文件夹时，网页上传可能隐藏点开头的文件夹——可以上传后在仓库顶部找到它确认一下在不在。不在的话用 GitHub 网页的 Create new file 按路径 `​.github/workflows/update-workbench.yml` 新建，把文件内容贴进去。

### 3. 填飞书应用凭证（Secrets）

仓库 → **Settings** → 左侧 **Secrets and variables** → **Actions** → New repository secret：

| Name | Value |
|---|---|
| `FEISHU_APP_ID` | `cli_ab9a659c61385bb5` |
| `FEISHU_APP_SECRET` | 飞书后台「凭证与基础信息」里复制的那 32 位 |

### 4. 开启 GitHub Pages

仓库 → **Settings** → 左侧 **Pages** → Source 选 **Deploy from a branch** → Branch 选 `main`（或你的默认分支）/ 目录选 `/ (root)` → Save。

等 1-2 分钟，Pages 页面顶部会给出网址，形如：

```
https://<你的用户名>.github.io/workbench/
```

这个网址就是你的工作台链接，打开应为 `index.html`，点「每日事项记录」进详情。

### 5. 手动跑一次确认

仓库 → **Actions** → 左侧「工作台定时刷新」→ 右侧 **Run workflow** → Run。

跑完看日志最后一两行有没有：

```
已生成：17 天 / 125 条，最新 20261219
```

有就成功。之后每 2 小时它会自己跑；也可以随时点 Run workflow 手动刷新。

## 后续往工作台加新模块

- 直接在 `workbench/render.js` 的 `MODULES` 数组里加卡片，`renderIndex` 里填对应的内容函数。
- 新模块的数据可以放到 `scripts/` 里（比如另一个抓取脚本），在 `build.js` 里合并进渲染。
- 只要 `build.js` 能生成出来，GitHub Actions 会自动提交、Pages 自动更新，流程不变。

## 常见问题

- **改了飞书文档，页面多久更新？** 每 2 小时一次；想立刻刷新就在 Actions 点 Run workflow。
- **页面打进浏览器缓存看到旧的？** 强制刷新（Ctrl+F5），或稍等下一次 Actions 跑完。
- **不想让别人看？** 仓库保持 Private 即可；GitHub Pages 对私有仓库需要 Pro 账号才能托管，**如果你没有 Pro，最省事的做法是把仓库设为 Public**（仓库公开 ≠ 泄露密码，密钥只存在 Secrets 里）。或者用 Cloudflare/Netlify 从私有仓库发布。
- **不想把凭证放 GitHub？** 这个任务的 Secrets 只有你能看，Actions 日志里也不会打印。飞书应用本身已具备分钟级只读权限。
- **定时任务停了？** 公开仓库 60 天没活动会自动暂停 schedule，点一次 Run 或随便提交一次即可恢复；私有仓库无此问题。
