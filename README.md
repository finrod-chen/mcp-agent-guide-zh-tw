**繁體中文** | [English](README.en.md)

# MCP 與 AI Agent 實作指南（繁體中文）

給想動手做 AI Agent 的繁體中文讀者：用實際做過的案例，說明什麼是 MCP、怎麼架一個最小的 MCP 伺服器、怎麼和 n8n、Claude 搭配，以及要注意哪些安全問題。

## 為什麼做這個

MCP（Model Context Protocol）相關的教學大多是英文或簡體中文。這個專案想補上一份以實際操作為主、適合初學者閱讀的繁中資料。

## 適合誰

- 想了解 MCP 是什麼的初學者
- 想把自己的工具或資料接到 Claude 的人
- 想用 n8n 做自動化流程的人

## 內容規劃

| 章 | 主題 | 狀態 |
|----|------|------|
| 01 | [什麼是 MCP：一頁看懂](docs/01-what-is-mcp.md) | 已完成 |
| 02 | [用 Cloudflare Workers 架一個最小 MCP 伺服器](docs/02-minimal-mcp-server.md) | 主要流程已驗證（本機、部署、連到 Claude） |
| 03 | [把 MCP 連接器加到 Claude](docs/03-add-to-claude.md) | 草稿（手機 App 流程已實測） |
| 04 | [讓 Claude 透過 n8n 連接器建立自動化流程](docs/04-claude-builds-n8n-workflow.md) | 草稿（建流程與測試已實測） |
| 05 | [連接器的權限與金鑰安全：初學者檢查清單](docs/05-permissions-and-secrets.md) | 草稿（整理自官方文件，未經資安專家審閱） |

### 一鍵部署第 02 章範例

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/finrod-chen/mcp-agent-guide-zh-tw/tree/main/examples/ch02-minimal-server)

這會把範例複製到你自己的 GitHub 帳號並部署到你的 Cloudflare。部署後的伺服器沒有登入保護，任何人拿到網址都能呼叫，請先讀第 02 章的說明。作者已用這個按鈕部署並連到 Claude，實測成功；逐步畫面尚未記錄。

## 內容原則

- 範例來自作者自己的實作，並已移除個人與公司資訊。
- 不收錄任何金鑰、密碼或內部資料。
- 部分內容會用 Claude 協助整理與校對，發布前由作者實際驗證。

## 授權

MIT License

## 回饋

歡迎透過 Issues 提出問題或建議。
