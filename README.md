# LLM Release Timeline

静态、数据驱动的全球 LLM 发布时间线。海外在左、中国在右，最新模型置顶。当前数据包括美团 LongCat 和蚂蚁百灵（Ling、Ring、Ming、LLaDA）。

## 本地预览

需要 Node.js 20+（校验）及 Python 3（可选预览）。

```sh
npm run validate
python3 -m http.server 8080 --directory public
```

打开 http://localhost:8080/ 。拆分版从独立 JSON 加载，不能保证直接通过 `file://` 打开 HTML。

## Cloudflare Workers（推荐）

1. 将本目录内容推送到私有 GitHub 仓库 `KawaiiHachimi/llm-timeline` 的 `main` 分支（不要将外层目录再嵌套进去）。
2. 在 Cloudflare Dashboard → Workers & Pages → Create application 中连接 GitHub 仓库。
3. Worker 名称设为 `llm-timeline`，与 `wrangler.jsonc` 一致；生产分支选 `main`，根目录为仓库根目录。
4. Build command: `npm run validate`；Deploy command: `npx wrangler deploy`。
5. `wrangler.jsonc` 已指定 Custom Domain `llm.kawaii.cv`，需确保 `kawaii.cv` 在同一 Cloudflare 账户下为有效 zone，且不存在冲突的 DNS 记录；部署后验证 `https://llm.kawaii.cv/` 和 `/data/models.json`。

后续只要 GitHub `main` 更新，Workers Builds 即自动部署。该项目仅使用静态资源，无 Worker 脚本、数据库或 CF API Token。也可以将 `public/` 作为 GitHub Pages 的部署产物，通过自定义 Pages workflow 发布；页面使用相对路径，兼容仓库子路径。

## 文件结构

- `public/index.html`：页面骨架
- `public/styles.css`：浅色卡片布局及响应式样式
- `public/app.js`：读取 JSON、过滤、渲染、详情弹窗
- `public/data/models.json`：唯一模型数据源
- `public/_headers`：静态资源响应头与数据缓存设置
- `scripts/validate.mjs`：结构、时间、来源、去重校验
- `AGENTS.md`：AI Agent 维护规则
- `DAILY_UPDATE.md`：ChatGPT / Codex 每日更新任务提示词
- `.github/workflows/validate.yml`：GitHub CI 校验
- `wrangler.jsonc`：Cloudflare 部署配置

## 数据格式（schemaVersion 1）

`brands` 字典：厂商代码 → `{n: 名称, s: 别名, r: 国家代码, c: 颜色}`。
`rows` 每行是一条发布记录：

```json
{"b":"D","d":"2025-01-20","n":"DeepSeek-R1","p":"671B · A37B","a":"W","s":["r1"],"note":"模型参数采用官方标称。"}
```

这里 `s` 的引用键只是格式示例，实际新增数据时必须在 `sources` 中添加或复用真实存在的来源键。`d` 支持 YYYY-MM-DD 或仅确认月份的 YYYY-MM。`p` 为展示字符串，未公开或未核实用 `—`；MoE 总参数及激活量分别写 `671B · A37B`。`a=W` 为开放权重（不等于全部采用开源许可），`a=C` 为闭源或未确认开放。`sources` 为来源代码 → `[标题, URL]`。`updatedAt` 表示最近一次有效数据更新日期，不是每日巡检时间。

只修改数据时无需重写页面。每次更新后先运行 `npm run validate`。校验只检查数据结构和一致性，不替代事实核查。历史数据来自此前汇总，未逐条重新审计。

## 每日维护

推荐在 ChatGPT 的云端 Work 中使用定时任务和 GitHub 插件，按 `DAILY_UPDATE.md` 每日读取最新 main、查证、更新 JSON。用户已授权每日任务直接提交通过校验的数据文件到 main；若无法可靠校验或权限受限，则改用 PR 或报告阻塞。GitHub 和 Cloudflare 的写权限、分支规则及审批设置可能限制自动化；请先完成一次实际更新测试。不要在聊天或仓库里粘贴 API Token。
