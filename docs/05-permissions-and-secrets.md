# 第 05 章　連接器的權限與金鑰安全：初學者檢查清單

**繁體中文** | [English](en/05-permissions-and-secrets.md)

> **內容性質：整理型章節**
>
> 本章沒有實測的操作步驟，內容整理自 Claude 官方說明、MCP 官方安全文件和 OWASP 的 MCP 安全速查表，並對照本指南前四章實際遇到的情況。這份清單是入門用的基本檢查，**不是資安稽核，也沒有經過資安專家審閱**。處理重要資料或公司環境時，請另外諮詢專業人員。

## 先建立一個觀念

連接器不是「讓 Claude 讀資料」而已。依 Claude 官方說明，自訂連接器讓 Claude 能存取那些服務，**並在其中採取動作**[^1]。

所以每加一個連接器，等於交出一部分權限。要問的是：這個連接器能讀什麼、能改什麼、出事時怎麼收回。

## 對照前四章：我們已經遇到的風險

| 章 | 我們做了什麼 | 對應的風險 |
|----|--------------|------------|
| 02 | 部署無驗證的 MCP 伺服器 | 知道網址的人都能呼叫，所以只放無害的工具 |
| 03 | 把自己的伺服器加到 Claude | 連接器網址等同入口；加別人的連接器要先確認可信 |
| 04 | 讓 Claude 透過 n8n 建流程 | 這個連接器有寫入權限，能建出會對外動作的流程 |

## 檢查清單 A：加連接器之前（使用者）

- [ ] **我信任這個伺服器的提供者。** Claude 官方提醒，只連接你信任、並了解 Claude 如何與它互動的遠端 MCP 伺服器[^2]。Claude 的新增表單也有類似提醒：Anthropic 無法控制開發者提供哪些工具，也無法驗證它們是否照預期運作。
- [ ] **我知道它有哪些工具。** 能讀、能寫、能刪各是哪些，先弄清楚再接。
- [ ] **授權畫面的權限我看過。** 官方建議授權時仔細看伺服器要求的權限，能縮小就縮小，不必要的就拒絕[^3]。
- [ ] **這個連接器真的需要寫入權限嗎？** 只想讀資料的需求，不要接可以寫入的連接器。
- [ ] **我知道連線是從 Anthropic 的雲端發出的。** 官方說明，Claude 是從 Anthropic 的雲端基礎設施連到你的伺服器，不是從你的電腦，所以伺服器必須能從公開網路連到[^4]。這也是為什麼沒有驗證的伺服器等於對全世界開放。

## 檢查清單 B：使用時（使用者）

- [ ] **工具被呼叫前，我看了 Claude 的批准請求。** 官方提醒要仔細看批准請求，並清楚自己授權了哪些工具[^5]。
- [ ] **使用 Research 功能搭配自訂連接器時，我停用了會寫入的工具。** 這是官方在安全考量裡的建議[^5]。
- [ ] **要求 Claude 動手前，我先請它說明計畫。** 第 04 章的做法：先看計畫再同意，建好的流程維持未啟用，自己檢查後才開。
- [ ] **我留意 Claude 一次送出的請求量。** 官方提醒要注意大量請求對連接器的影響[^5]。

## 檢查清單 C：自己架伺服器時（開發者）

- [ ] **無驗證的伺服器只放無害的工具。** 第 02 章的範例就是這樣設計。要碰真實資料，就要加上驗證。Claude 的自訂連接器設定提供選填的 OAuth 用戶端 ID 與密鑰欄位[^1]。
- [ ] **最小權限。** OWASP 的 MCP 安全速查表把最小權限列為第一項最佳實務[^6]。伺服器能做的事，不要超過這個用途真正需要的。
- [ ] **唯讀要在資料來源那端強制。** 速查表建議用唯讀的資料庫角色或唯讀的 API token，不要只靠過濾模型送出的查詢，並舉了一個靠檢查查詢的唯讀模式被繞過的案例[^7]。
- [ ] **優先用短效的 token。** 速查表建議用暫時、短效的 token，少用長效的個人存取權杖[^7]。
- [ ] **不要把收到的 token 原樣轉給下游服務。** MCP 授權規格明確禁止這種「token passthrough」，原因包括繞過安全控制，以及稽核紀錄看起來像來自別的身分[^8]。
- [ ] **小心 confused deputy（被誤導的代理人）問題。** 伺服器用自己（通常很大）的權限做事，而不是請求者的權限，就會有這個風險[^6]。MCP 官方文件說明，連到第三方 API 的代理型伺服器必須實作逐一用戶端的同意機制[^9]。

## 檢查清單 D：金鑰與機密

這一節是通用的好習慣，不是某一份文件的引述：

- [ ] 金鑰、密碼、token 不寫進程式碼，也不放進公開的 repo，包含範例檔和提交紀錄。
- [ ] 範例檔只放假的佔位值，真實值放在所用平台提供的機密設定。具體做法請查該平台的官方文件。
- [ ] 不在聊天、截圖或文件裡貼出真實金鑰與完整網址。第 03 章的截圖就因為含有帳號與網址，所以沒有放進 repo。
- [ ] 一旦懷疑外洩，先到發行金鑰的服務撤銷並重新產生，再清理公開紀錄。光刪除檔案不夠，歷史紀錄裡還在。

## 檢查清單 E：多個連接器同時使用

OWASP 的速查表指出，模型的上下文裡會看到所有已連接伺服器的工具描述，這是理解跨伺服器攻擊的關鍵[^6]。速查表也說明，MCP 帶來的風險結合了提示注入、供應鏈攻擊和 confused deputy 問題[^10]。

白話說：不要同時接一大堆你不了解的連接器。每多一個，Claude 就多讀一份不受你控制的文字。

- [ ] 只啟用這次工作需要的連接器。
- [ ] 不用的連接器就移除。

## 出事或不用了：怎麼收回權限

| 情況 | 做法 |
|------|------|
| 想停止讓 Claude 使用某個連接器 | 官方說明可以在 Claude 的設定中斷連線，或到第三方服務的安全設定撤銷權限[^11] |
| 想完全移除自訂連接器 | 依官方說明到連接器設定頁移除[^12] |
| 是自己部署的測試伺服器 | 到部署平台刪除該服務，避免留著一個沒人管理的公開入口（第 03 章已提醒） |
| 是 n8n | 依 n8n 官方文件，到 Settings > Instance-level MCP 撤銷已連接的用戶端（見第 04 章） |
| 懷疑金鑰外洩 | 撤銷並重新產生金鑰，見清單 D |

> 連接器設定的選單名稱會隨 Claude 的版本與平台（手機、網頁、電腦）而不同。官方說明頁寫的路徑是 Customize > Connectors[^12]，和第 03 章作者在手機 App 看到的不一樣，請以你畫面上的為準。

## 本章重點

1. 連接器不只是讀資料，也能在服務裡動作，每個都是授權。
2. 只連信任的伺服器，看過權限和批准請求，不需要的寫入權限就拒絕。
3. 自己架的伺服器：無驗證只放無害工具，要碰資料就加驗證、最小權限、短效 token。
4. 金鑰不進程式碼、不進 repo、不貼在聊天裡。
5. 少接不了解的連接器，不用就移除。

## 尚未涵蓋

- 實際設定 OAuth 的步驟（需要實作與驗證）
- 各平台機密設定的具體操作
- 企業環境（Team、Enterprise）的管理員設定

## 參考來源

[^1]: Claude 說明中心，What are connectors，https://support.claude.com/en/articles/11175166-what-are-connectors
[^2]: Claude 說明中心，About custom connectors，https://support.claude.com/en/articles/11175166-about-custom-connectors
[^3]: Claude 說明中心，How to connect remote MCP integrations to Claude，https://support.claude.com/en/articles/11175166-how-to-connect-remote-mcp-integrations-to-claude
[^4]: Claude 說明中心，Custom connectors，https://support.claude.com/en/articles/11175166-custom-connectors
[^5]: Claude 說明中心，About custom connectors using remote MCP（Security and privacy considerations），https://support.claude.com/en/articles/11175166-about-custom-connectors-using-remote-mcp
[^6]: OWASP，MCP Security Cheat Sheet，https://cheatsheetseries.owasp.org/cheatsheets/MCP%5FSecurity%5FCheat%5FSheet.html
[^7]: OWASP，MCP Security Cheat Sheet，https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet
[^8]: MCP 官方文件，Security Best Practices（2024-11-05 版），https://modelcontextprotocol.io/docs/2024-11-05/tutorials/security/security_best_practices
[^9]: MCP 官方文件，Security Best Practices，https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices
[^10]: OWASP，MCP Security Cheat Sheet（Introduction），https://cheatsheetseries.owasp.org/cheatsheets/MCP%5FSecurity%5FCheat%5FSheet.html
[^11]: Claude 說明中心，Get started with custom connectors using remote MCP，https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-MCP
[^12]: Claude 說明中心，Get started with custom connectors using remote MCP（Remove custom connectors），https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp.md
