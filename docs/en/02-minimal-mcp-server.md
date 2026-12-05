# Chapter 02: Build a Minimal MCP Server on Cloudflare Workers

[繁體中文版](../02-minimal-mcp-server.md) | **English**

> This is an English translation of the Traditional Chinese original, translated by Claude. If the two differ, the Chinese version is authoritative.

> **Verification status: main flow verified**
>
> | Step | Status |
> |------|--------|
> | Deploy to Cloudflare with the one-click Deploy button | Tested: the author deployed successfully with the button (2026-12-05). Step-by-step screenshots are not yet recorded |
> | Add to Claude and call the tools | Tested: the author added the deployed `/mcp` URL as a Claude custom connector, and Claude's calls to `get_time` and `greet` both returned the expected results (2026-12-05) |
> | "Advanced (optional)": edit code and test on your own computer | Tested (run by Claude in a cloud environment, Node.js 22) |
>
> This chapter is written for beginners. The main path uses only the Deploy button: no terminal and no coding needed. Verification status is updated as the author tests more.

## Goal of this chapter

Without writing any code, press one button and deploy an MCP server to your own Cloudflare account. It has only two harmless tools:

- `get_time`: reports the current time in Taipei
- `greet`: greets the name you give it

The example code lives in [`examples/ch02-minimal-server`](../../examples/ch02-minimal-server).

## Before you start

- A Cloudflare account
- A GitHub account (according to the official documentation, the button copies the example into your own GitHub account [^3])

You do not need to install Node.js or use a terminal.

## A warning first: this is an "authless" server

The template Cloudflare provides is authless, meaning no login is required. Once deployed, anyone who has the URL can call it.

That is why this chapter deliberately includes only two tools that touch no data. **Do not turn this template into something that reads your private data.** We cover protected versions in Chapter 05.

## Step 1: Take a look at the two tools

You can skip this if you do not want to read code. It does not affect the later steps. This is `src/index.ts` in the example folder. The Deploy button deploys exactly this version, and you do not need to modify it.

> Note: the tool descriptions and comments in the example are written in Traditional Chinese, because that is the version that was tested. Their English meaning: `get_time` "reports the current date and time (Taipei time zone)", `greet` "greets the given name". Translating them would be a code change, so it has not been tested.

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

There are only three things to notice:

- `registerTool("name", { description and input format }, what it does)`: every tool is registered this way.
- `inputSchema` describes the input with zod. `greet` requires a name of 1 to 50 characters, and anything else is rejected.
- A tool returns a `content` array. Here it returns one piece of text.

## Step 2: Press the one-click Deploy button

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/finrod-chen/mcp-agent-guide-zh-tw/tree/main/examples/ch02-minimal-server)

According to the official documentation, this is what happens after you press the button [^3]:

1. Cloudflare copies the example into **your own** GitHub account.
2. On one page, you set the project name and the Worker name.
3. Cloudflare builds and deploys it with Workers Builds.

Notes:

- The button requires the example to be in a public GitHub repository, as a fully self-contained subfolder [^3]. The example folder in this chapter meets both conditions.
- You need to allow Cloudflare to access your GitHub. Check which permissions it asks for on the authorization screen.
- The author deployed successfully with this button. Step-by-step screenshots are not recorded yet, so follow the official documentation and what you see on screen.

## Step 3: Get your connector URL

According to the official guide, after deployment the server appears on your workers.dev subdomain, with a path ending in `/mcp` [^2]. Your connector URL will look like this:

```text
https://<your Worker name>.<your account subdomain>.workers.dev/mcp
```

Which screen of the Cloudflare dashboard shows the URL was not recorded by the author at the time. To be added.

This URL is public and anyone can call it. Both tools touch no private data, so the risk is low. Before you switch to tools that read data, read Chapter 05.

The next chapter adds this URL to Claude and asks Claude to call the tools. That is also the simplest way to verify everything, and it needs no commands.

## Advanced (optional): modify and test on your own computer

> This section needs a terminal and Node.js. It is for people who want to change the tools themselves. If you only want to get MCP running first, skip straight to Chapter 03.
> This section covers local testing only. It does not include deploying by command line.

### A-1: Get the official template

The official guide's approach is to create the project with one command, using the Streamable HTTP transport [^1]:

```bash
npm create cloudflare@latest -- my-mcp-server --template=cloudflare/ai/demos/remote-mcp-authless
```

> **Testing note:** When I ran this command in my cloud test environment, the template download failed (the environment has network restrictions), so I fetched the same official template with git instead. On your own computer, the command above should usually work. If it fails, use this fallback:
>
> ```bash
> git clone --depth 1 --filter=blob:none --sparse https://github.com/cloudflare/ai
> cd ai
> git sparse-checkout set demos/remote-mcp-authless
> cp -r demos/remote-mcp-authless ../my-mcp-server
> cd ../my-mcp-server
> ```

Then install the packages:

```bash
npm install
```

Expected result: the installation finishes and a `node_modules` folder appears. You may see npm security warnings, which do not affect this exercise.

### A-2: Type-check after changing the tools

If you changed `src/index.ts`, check the types first:

```bash
npm run cf-typegen   # generates the Env type file worker-configuration.d.ts
npm run type-check
```

Expected result: no error messages.

> `worker-configuration.d.ts` is a large auto-generated file, so the example folder does not include it. You need to generate it yourself with `cf-typegen`.

### A-3: Start it locally

```bash
npx wrangler dev --port 8788
```

Expected result: the terminal finally shows `Ready on http://localhost:8788`.

Your MCP endpoint is `http://localhost:8788/mcp`. The `/mcp` path matches the URL format of the deployed server in the official guide [^2].

### A-4: Test with curl

Open a second terminal. Every request needs these two headers, because the server may respond in a streaming format:

```bash
H='-H Content-Type:application/json -H Accept:application/json,text/event-stream'
```

**A-4-1: Initialize**

```bash
curl -s -X POST http://localhost:8788/mcp $H -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"0"}}}'
```

Result I observed (excerpt): the response contains `"serverInfo":{"name":"Minimal Guide Server","version":"1.0.0"}` and declares support for `tools`.

**A-4-2: List the tools**

```bash
curl -s -X POST http://localhost:8788/mcp $H -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
```

Expected result: the response lists the two tools `get_time` and `greet`, with their descriptions and input formats.

**A-4-3: Call `get_time`**

```bash
curl -s -X POST http://localhost:8788/mcp $H -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get_time","arguments":{}}}'
```

Expected result: the response text is the Taipei time, for example `2026/12/5 上午9:27:33` (the format comes from the `zh-TW` locale in the code; 上午 means AM).

**A-4-4: Call `greet`**

```bash
curl -s -X POST http://localhost:8788/mcp $H -d '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"greet","arguments":{"name":"Finrod"}}}'
```

Expected result: the response text is `你好，Finrod！` ("Hello, Finrod!").

**A-4-5: Send invalid input on purpose**

```bash
curl -s -X POST http://localhost:8788/mcp $H -d '{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"greet","arguments":{"name":""}}}'
```

Expected result: the response contains `"isError":true`, with a message saying the name must be at least 1 character. This shows the input validation is working.

### Advanced troubleshooting

| Symptom | Likely cause and fix |
|---------|----------------------|
| `npm create cloudflare` fails to download the template | Network restrictions. Use the git fallback in A-1. |
| Type check says `Env` cannot be found | The type file has not been generated. Run `npm run cf-typegen` first. |
| curl returns an error saying a content type is not accepted | The `Accept` header is missing. Send both headers as in A-4. |
| The port is already in use | Use a different `--port`. |

## Key takeaways

1. A beginner can deploy an MCP server with one button, with no terminal.
2. A tool has four parts: name, description, input format, and what it does.
3. An authless server is public the moment it is deployed, so include only harmless tools.
4. The connector URL is the Worker URL plus `/mcp`.

## Next chapter

Chapter 03 adds the MCP connector to Claude and tests whether the tools can be called.

## Sources

[^1]: Cloudflare official documentation, Build a Remote MCP server, https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/
[^2]: Cloudflare official documentation, Build a Remote MCP server (older path), https://developers.cloudflare.com/agents/guides/build-mcp-server
[^3]: Cloudflare official documentation, Deploy to Cloudflare buttons, https://developers.cloudflare.com/workers/platform/deploy-buttons/
