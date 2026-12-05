# Chapter 03: Add an MCP Connector to Claude

[繁體中文版](../03-add-to-claude.md) | **English**

> This is an English translation of the Traditional Chinese original, translated by Claude. If the two differ, the Chinese version is authoritative.

> **Verification status: phone-app flow tested**
>
> | Item | Status |
> |------|--------|
> | Add a custom connector in the Claude phone app | Tested (by the author, 2026-12-05) |
> | In a new conversation, ask Claude to call `get_time` and `greet` | Tested, returned the expected results |
> | Screens and menus in the web and desktop versions | **Not tested.** They may differ from the phone app |
> | The screens and permission prompts after adding the connector | Not yet recorded step by step |
>
> This chapter comes from the author's actual walkthrough and screenshots. The screenshots contain an account and a URL, so they are not placed in the repo. Screens are described in text only.

## Goal of this chapter

Add the MCP server you deployed in Chapter 02 to Claude as a custom connector, and confirm that Claude can call your tools.

## Before you start

- You have finished Chapter 02 and have the deployed URL
- A Claude account that can use custom connectors (plan and permission limits follow Claude's official documentation and were not verified here)

## Step 1: Prepare your connector URL

The URL format is your Worker URL followed by `/mcp`:

```text
https://<your Worker name>.<your account subdomain>.workers.dev/mcp
```

The `/mcp` path matches the Cloudflare official guide [^1]. Claude's form screen also uses `https://mcp.example.com/mcp` as its example, which shows that this field expects the HTTPS address where the server accepts MCP requests.

> Reminder: this URL is effectively the entrance. The example in Chapter 02 has no login protection, so anyone who knows the URL can call it. Do not paste your real URL anywhere public.

## Step 2: Add a custom connector in Claude

According to the author's actual walkthrough in the phone app, the path is:

**Settings → Connectors → Add custom connector** (translated from the author's Chinese-language app; your menu names may differ)

> The path on Claude's official help page is Customize > Connectors, then choose Add custom connector [^2]. Menu names differ by Claude version and platform (phone, web, desktop), so go by what you see on your screen.

The screen is an "Add custom connector" form with two fields:

| Field | Description | What the author entered |
|-------|-------------|-------------------------|
| Name | The name shown in the connector list. Anything easy to recognize | `mcp test` |
| URL | The HTTPS address where the server accepts MCP requests | The URL you prepared in Step 1 |

Below the form there is a notice. In essence: only use connectors provided by developers you trust. Anthropic cannot control which tools a developer provides, cannot verify that those tools work as expected, and cannot verify whether they will change later.

This notice matters for this chapter. This time you wrote and deployed the server yourself, so you know which tools it has. But if you later add a connector someone else built, first check who made it, which tools it has, and what it can read and write. Chapter 05 turns this into a checklist.

After filling in the form, tap **Continue** at the bottom of the screen.

> The screens after tapping Continue were not recorded step by step by the author at the time. To be added.

## Step 3: Open a new conversation and test the tools

Open a new conversation and enter the two lines below, one test per tool:

```text
Please use the get_time tool to tell me the current time
```

```text
Please use the greet tool to greet me, my name is Finrod
```

(The Chinese original uses Chinese prompts. Whichever language you use, name the tool explicitly.)

The author's actual results:

- `get_time` returned the Taipei time, in a format like `2026/12/5 上午9:36:45` (上午 means AM)
- `greet` returned `你好，Finrod！` ("Hello, Finrod!")

If both succeed, the whole path works:

```text
Claude (Host) → connector (Client) → your Worker (Server) → tool → result
```

This is the Host, Client, and Server architecture from Chapter 01, and now you have walked through it for real.

## What has not been verified

These are parts we deliberately do not guess at. They will be added after they are tested:

- Menu locations and screens in the web and desktop versions
- Whether Claude asks you to confirm when a tool is called, and what the confirmation screen looks like
- The error message Claude shows when the URL is wrong or the server does not respond
- How to disable or delete the connector

## When you no longer need it

This example server is public. When you finish testing and no longer need it, you can delete the Worker in the Cloudflare dashboard, or at least remove the connector in Claude first, so you do not leave an unmanaged public entrance behind.

## Key takeaways

1. The connector URL is the Worker URL plus `/mcp`.
2. Path: Settings → Connectors → Add custom connector. Enter a name and the URL, then tap Continue.
3. Ask Claude to call the tools in a new conversation to confirm the path works end to end.
4. Only add connectors you trust and whose tools you understand.

## Next chapter

Chapter 04 lets Claude build an automation workflow in n8n through the n8n connector.

## Sources

[^1]: Cloudflare official documentation, Build a Remote MCP server, https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/
[^2]: Claude Help Center, Get started with custom connectors using remote MCP, https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp.md
