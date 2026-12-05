# 第 01 章　什麼是 MCP：一頁看懂

**繁體中文** | [English](en/01-what-is-mcp.md)

> 狀態：草稿，待作者實際驗證。
> 本章只說明概念，不含程式碼。實作從第 02 章開始。

## 一句話說明

MCP（Model Context Protocol，模型上下文協定）是一套標準，規定 AI 應用程式要如何連到外部的工具和資料。有了這個標準，同一個工具只要做一次，就能被不同的 AI 應用程式使用，不用每個應用程式各寫一套串接程式。

這個協定由 Anthropic 在 2024 年 11 月提出[^1]。

## 為什麼需要它

AI 模型本身只會處理文字，不能直接查你的訂閱帳本、讀你的資料庫，或操作你的自動化流程。過去每個應用程式要接一個外部服務，都得自己寫客製的串接程式，很難維護，也很難擴充[^1]。

MCP 把這件事標準化：外部服務依照統一的格式提供功能，AI 應用程式依照同樣的格式呼叫。

## 三個角色

MCP 的架構有三個角色[^2]：

| 角色 | 白話說明 | 例子 |
|------|----------|------|
| Host（主機端） | 使用者實際操作的 AI 應用程式，負責管理連線、權限和使用者的授權決定 | Claude 這類 AI 應用程式 |
| Client（用戶端） | 由 Host 建立，每個 Client 只對應一個 Server | 應用程式內部的連線元件 |
| Server（伺服器） | 提供工具和資料的一方，可以在本機執行，也可以在遠端 | 你自己做的訂閱帳本連接器 |

關係是這樣的：一個 Host 可以同時建立多個 Client，每個 Client 各自連一個 Server[^2]。

```text
Host（AI 應用程式）
 ├─ Client 1 ──→ Server A（例如：檔案）
 ├─ Client 2 ──→ Server B（例如：資料庫）
 └─ Client 3 ──→ Server C（例如：外部服務 API）
```

## Server 能提供什麼

Server 透過三種基本功能對外提供內容：資源（resources）、工具（tools）和提示（prompts）[^3]。

- **資源：** 可以讀取的資料，例如一份文件或一筆紀錄。
- **工具：** 可以執行的動作，例如「新增一筆訂閱」。
- **提示：** 預先寫好的提問範本。

初學者最常遇到的是「工具」。你在 Claude 裡請它查詢或新增資料時，背後通常就是在呼叫某個 Server 提供的工具。

## 安全邊界

MCP 的設計把安全放在架構裡面：

- Host 負責控管 Client 的連線權限，並處理使用者的授權[^2]。
- 每個 Server 彼此隔離，一個 Server 看不到完整的對話內容，也看不到其他 Server 的內容[^2]。

這表示：你替 AI 接上的每一個連接器，都是在交出一部分權限。哪些工具要開放、能讀寫哪些資料，需要自己判斷。第 05 章會專門談這個主題。

## 底層用什麼溝通

訊息格式建立在 JSON-RPC 之上[^4]。初學者不需要現在就理解細節，只要知道它是一種通用、有明確規格的訊息交換方式即可。

## 注意：規格會更新

MCP 的官方規格有多個版本，不同版本的描述會有差異。舉例來說，早期版本把連線描述為有狀態的工作階段，較新的草稿則強調每個請求自帶版本與能力資訊[^5]。閱讀或實作時，請以你使用的規格版本為準，並回到官方文件確認。

## 本章重點

1. MCP 是 AI 應用程式連接外部工具與資料的標準。
2. 三個角色：Host、Client、Server，Client 和 Server 是一對一。
3. Server 提供資源、工具和提示三種功能。
4. 每個連接器都是授權，需要管理權限。

## 下一章

第 02 章會實際動手，用 Cloudflare Workers 架一個最小的 MCP 伺服器。

## 參考來源

[^1]: OpenCV，〈The Rise of the Model Context Protocol (MCP)〉，https://opencv.org/?p=31268
[^2]: MCP 官方規格，Architecture，https://modelcontextprotocol.io/specification/latest/architecture
[^3]: MCP 官方規格 2025-03-26 版，Architecture，https://modelcontextprotocol.io/specification/2025-03-26/architecture/index.md
[^4]: MCP 官方文件，Architecture（舊版概念頁），https://modelcontextprotocol.io/legacy/concepts/architecture
[^5]: 對照 MCP 官方規格 2025-03-26 版與 draft 版的 Architecture 頁面：https://modelcontextprotocol.io/specification/2025-03-26/architecture/index.md 、https://modelcontextprotocol.io/specification/draft/architecture
