# LLM Timeline

全球大语言模型发布时间线，汇总模型发布日期、参数规模、权重开放状态及官方来源。

**[在线访问 · llm.kawaii.cv](https://llm.kawaii.cv/)**

## 本地运行

```sh
python3 -m http.server 8080 --directory public
```

访问 http://localhost:8080/。

## 部署

纯静态站点，无需数据库或后端。可部署至 Cloudflare Workers、GitHub Pages 等静态托管平台。

Cloudflare Workers：连接 GitHub 仓库，生产分支选择 `main`，构建命令为 `npm run validate`，部署命令为 `npx wrangler deploy`。自建站点请按需修改 `wrangler.jsonc` 中的域名配置。

## 数据维护

模型数据位于 [`public/data/models.json`](public/data/models.json)，与页面渲染分离。新增或修正记录时应保留官方来源，并运行校验：

```sh
npm run validate
```

维护规范见 [`AGENTS.md`](AGENTS.md)。
