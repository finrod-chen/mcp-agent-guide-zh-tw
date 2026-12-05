import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
	const server = new McpServer({
		name: "Minimal Guide Server",
		version: "1.0.0",
	});

	// 一個無害的工具：回報目前時間（台北時區）。
	// 不讀取任何私人資料，適合當第一個範例。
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
