# 第 02 章　用 Cloudflare Workers 架一個最小 MCP 伺服器

**繁體中文** | [English](en/02-minimal-mcp-server.md)

> **驗證狀態：主要流程已驗證**
>
> | 步驟 | 狀態 |
> |------|------|
> | 一鍵部署按鈕部署到 Cloudflare | 已實測：作者用按鈕部署成功（2026-12-05），逐步畫面尚未記錄 |
> | 加到 Claude 並呼叫工具 | 已實測：作者把部署後的 `/mcp` 網址加成 Claude 自訂連接器，Claude 呼叫 `get_time` 與 `greet` 都回傳預期結果（2026-12-05） |
> | 「進階（選讀）」：在自己電腦上改程式與測試 | 已實測（Claude 在雲端環境執行，Node.js 22） |
>
> 本章以初學者為對象，主線只用按鈕部署，不需要終端機、不需要寫程式。驗證狀態會隨作者實測更新。

## 本章目標

不寫任何程式，按一個按鈕，就在自己的 Cloudflare 帳號上部署一個 MCP 伺服器。它只有兩個無害的工具：

- `get_time`：回報台北時間
- `greet`：向你指定的名字打招呼

範例程式放在 [`examples/ch02-minimal-server`](../examples/ch02-minimal-server)。

## 事前準備

- 一個 Cloudflare 帳號
- 一個 GitHub 帳號（依官方文件，按鈕會把範例複製到你自己的 GitHub 帳號[^3]）

不需要安裝 Node.js，也不需要使用終端機。

## 先看一個提醒：這是「無驗證」伺服器

Cloudflare 官方提供的範本是 authless，也就是不需要登入。一旦部署上去，任何拿到網址的人都能呼叫它。

所以本章刻意只放兩個不碰任何資料的工具。**不要把這個範本直接改成讀取你的私人資料。** 需要保護的版本，我們留到第 05 章討論。

## 步驟 1：看一眼這兩個工具長怎樣

不想看程式碼可以跳過，不影響後面的操作。範例資料夾裡的 `src/index.ts` 長這樣，按鈕部署的就是這個版本，你不需要自己修改：
```ts
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
	const server = new McpServer({
		name: "Minimal Guide Server",
		version: "1.0.0",
	});

	// 一個無害的工具：回報目前時間（台北時區）。
	server.registerTool(
		"get_time",
		{
			description: "回報目前的日期與時間（台北時區）",
			inputSchema: z.object({}),
		},
		async () => ({
			content: [
				{
					type: "text",
					text: new Date().toLocaleString("zh-TW", {
						timeZone: "Asia/Taipei",
					}),
				},
			],
		}),
	);

	// 第二個範例：接受參數的工具。
	server.registerTool(
		"greet",
		{
			description: "向指定的名字打招呼",
			inputSchema: z.object({ name: z.string().min(1).max(50) }),
		},
		async ({ name }) => ({
			content: [{ type: "text", text: `你好，${name}！` }],
		}),
	);

	return server;
}

const handler = createMcpHandler(createServer);

export default {
	fetch(request: Request, env: Env, ctx: ExecutionContext) {
		return handler(request, env, ctx);
	},
} satisfies ExportedHandler<Env>;
```

重點只有三個：

- `registerTool("名稱", { 說明與輸入格式 }, 執行內容)`：每個工具都這樣註冊。
- `inputSchema` 用 zod 描述輸入。`greet` 要求名字是 1 到 50 個字，不符合會被擋下來。
- 工具的回傳是 `content` 陣列，這裡回傳一段文字。

## 步驟 2：按下一鍵部署按鈕

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/finrod-chen/mcp-agent-guide-zh-tw/tree/main/examples/ch02-minimal-server)

依官方文件的說明，按下按鈕後的流程是這樣[^3]：

1. Cloudflare 會把這個範例複製到**你自己的** GitHub 帳號。
2. 你在一個頁面裡設定專案名稱和 Worker 名稱。
3. Cloudflare 用 Workers Builds 建置並部署。

注意事項：

- 按鈕需要範例位在公開的 GitHub 儲存庫，並且是獨立完整的子資料夾[^3]。本章的範例資料夾符合這兩點。
- 你需要同意 Cloudflare 存取你的 GitHub。請在授權畫面確認它要求的權限。
- 作者已用這個按鈕部署成功；逐步畫面尚未記錄，操作細節以官方文件和你看到的畫面為準。

## 步驟 3：取得你的連接器網址

依官方指南，部署後伺服器會出現在你的 workers.dev 子網域，路徑結尾為 `/mcp`[^2]。你的連接器網址會是這個格式：

```text
https://<你的 Worker 名稱>.<你的帳號子網域>.workers.dev/mcp
```

在 Cloudflare 後台的哪個畫面找到網址，作者當時沒有記錄，待補。

這個網址是公開的，任何人都能呼叫。兩個工具都不碰私人資料，所以風險很低；之後換成會讀資料的工具前，一定要先看第 05 章。

下一章會把這個網址加到 Claude，並請 Claude 呼叫工具，這同時也是最簡單的驗證方式，不需要任何指令。

## 進階（選讀）：在自己的電腦上修改與測試

> 這一節需要終端機與 Node.js，適合想自己改工具的人。只想先把 MCP 跑起來的話，直接跳到第 03 章即可。
> 這一節只做到本機測試，不包含用指令部署。

### A-1　取得官方範本

官方指南的做法是用一行指令建立專案，並使用 Streamable HTTP 傳輸方式[^1]：

```bash
npm create cloudflare@latest -- my-mcp-server --template=cloudflare/ai/demos/remote-mcp-authless
```

> **實測備註：** 我在雲端測試環境裡執行這行指令時，範本下載失敗（環境有網路限制），所以改用 git 取得同一份官方範本。你的電腦通常可以直接用上面那行指令。如果它失敗，可以用下面的備用做法：
>
> ```bash
> git clone --depth 1 --filter=blob:none --sparse https://github.com/cloudflare/ai
> cd ai
> git sparse-checkout set demos/remote-mcp-authless
> cp -r demos/remote-mcp-authless ../my-mcp-server
> cd ../my-mcp-server
> ```

接著安裝套件：

```bash
npm install
```

預期結果：安裝完成，資料夾裡出現 `node_modules`。可能會看到 npm 的安全性警告，不影響本章練習。

### A-2　修改工具後做型別檢查

如果你改了 `src/index.ts`，先檢查型別：

```bash
npm run cf-typegen   # 產生 Env 型別檔 worker-configuration.d.ts
npm run type-check
```

預期結果：沒有任何錯誤訊息。

> `worker-configuration.d.ts` 是自動產生的大檔案，所以範例資料夾沒有附上，需要自己用 `cf-typegen` 產生。

### A-3　在本機啟動

```bash
npx wrangler dev --port 8788
```

預期結果：終端機最後出現 `Ready on http://localhost:8788`。

你的 MCP 端點是 `http://localhost:8788/mcp`。`/mcp` 這個路徑與官方指南部署後的網址格式一致[^2]。

### A-4　用 curl 測試

打開第二個終端機。每個請求都要帶這兩個標頭，因為伺服器可能以串流格式回應：

```bash
H='-H Content-Type:application/json -H Accept:application/json,text/event-stream'
```

**A-4-1　初始化**

```bash
curl -s -X POST http://localhost:8788/mcp $H -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"0"}}}'
```

我實測得到的結果（節錄）：回應裡有 `"serverInfo":{"name":"Minimal Guide Server","version":"1.0.0"}`，並宣告支援 `tools`。

**A-4-2　列出工具**

```bash
curl -s -X POST http://localhost:8788/mcp $H -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
```

預期結果：回應裡有 `get_time` 和 `greet` 兩個工具，以及它們的說明和輸入格式。

**A-4-3　呼叫 `get_time`**

```bash
curl -s -X POST http://localhost:8788/mcp $H -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get_time","arguments":{}}}'
```

預期結果：回應文字是台北時間，例如 `2026/12/5 上午9:27:33`。

**A-4-4　呼叫 `greet`**

```bash
curl -s -X POST http://localhost:8788/mcp $H -d '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"greet","arguments":{"name":"Finrod"}}}'
```

預期結果：回應文字是 `你好，Finrod！`。

**A-4-5　故意送錯誤輸入**

```bash
curl -s -X POST http://localhost:8788/mcp $H -d '{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"greet","arguments":{"name":""}}}'
```

預期結果：回應帶有 `"isError":true`，訊息說名字至少要 1 個字。這代表輸入驗證有生效。

### 進階常見問題

| 狀況 | 可能原因與處理 |
|------|----------------|
| `npm create cloudflare` 下載範本失敗 | 網路限制。改用 A-1 的 git 備用做法。 |
| 型別檢查說找不到 `Env` | 還沒產生型別檔。先執行 `npm run cf-typegen`。 |
| curl 回應是錯誤，說不接受某種內容類型 | 少了 `Accept` 標頭。照 A-4 帶上兩個標頭。 |
| 連接埠被占用 | 換一個 `--port`。 |

## 本章重點

1. 初學者按一個按鈕就能部署 MCP 伺服器，不需要終端機。
2. 一個工具就是「名稱、說明、輸入格式、執行內容」四個部分。
3. 無驗證伺服器一旦部署就是公開的，只放無害的工具。
4. 連接器網址是 Worker 網址加 `/mcp`。

## 下一章

第 03 章會把 MCP 連接器加到 Claude，並測試工具能不能被呼叫。

## 參考來源

[^1]: Cloudflare 官方文件，Build a Remote MCP server，https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/
[^2]: Cloudflare 官方文件，Build a Remote MCP server（舊版路徑），https://developers.cloudflare.com/agents/guides/build-mcp-server
[^3]: Cloudflare 官方文件，Deploy to Cloudflare buttons，https://developers.cloudflare.com/workers/platform/deploy-buttons/
