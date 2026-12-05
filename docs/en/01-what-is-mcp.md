# Chapter 01: What Is MCP? The One-Page Version

[繁體中文版](../01-what-is-mcp.md) | **English**

> This is an English translation of the Traditional Chinese original, translated by Claude. If the two differ, the Chinese version is authoritative.
>
> Status: draft. This chapter is conceptual only and contains no code. Hands-on work starts in Chapter 02.

## In one sentence

MCP (Model Context Protocol) is a standard that defines how AI applications connect to external tools and data. With a shared standard, a tool only needs to be built once and can be used by different AI applications, instead of every application writing its own custom integration.

The protocol was introduced by Anthropic in November 2024 [^1].

## Why it exists

An AI model on its own only handles text. It cannot directly look up your subscription ledger, read your database, or operate your automation workflows. Before MCP, every application that wanted to connect to an external service had to write its own custom integration, which was hard to maintain and hard to extend [^1].

MCP standardizes this: external services expose their features in a common format, and AI applications call them in the same common format.

## The three roles

MCP's architecture has three roles [^2]:

| Role | Plain-language description | Example |
|------|----------------------------|---------|
| Host | The AI application the user actually uses. It manages connections, permissions, and the user's authorization decisions | An AI application such as Claude |
| Client | Created by the Host. Each Client connects to exactly one Server | A connection component inside the application |
| Server | The side that provides tools and data. It can run locally or remotely | A subscription-ledger connector you built yourself |

The relationship: one Host can create several Clients at the same time, and each Client connects to one Server [^2].

```text
Host (AI application)
 ├─ Client 1 ──→ Server A (for example: files)
 ├─ Client 2 ──→ Server B (for example: a database)
 └─ Client 3 ──→ Server C (for example: an external service API)
```

## What a Server can provide

A Server offers content through three basic features: resources, tools, and prompts [^3].

- **Resources:** data that can be read, such as a document or a record.
- **Tools:** actions that can be performed, such as "add a subscription".
- **Prompts:** pre-written prompt templates.

Beginners most often meet "tools". When you ask Claude to look up or add data, it is usually calling a tool provided by some Server.

## Security boundaries

MCP builds security into the architecture:

- The Host controls each Client's connection permissions and handles the user's authorization [^2].
- Servers are isolated from each other. A Server cannot see the whole conversation, and it cannot see into other Servers [^2].

This means that every connector you attach to an AI hands over part of your permissions. You need to decide which tools to expose and which data they may read or write. Chapter 05 covers this topic in detail.

## What it uses underneath

Messages are built on JSON-RPC [^4]. Beginners do not need to understand the details yet. It is simply a general-purpose message format with a clear specification.

## Note: the specification changes

The official MCP specification has several versions, and the descriptions differ between them. For example, an earlier version describes connections as stateful sessions, while a newer draft emphasizes that each request carries its own version and capability information [^5]. When reading or implementing, follow the specification version you actually use, and check back with the official documentation.

## Key takeaways

1. MCP is the standard for AI applications to connect to external tools and data.
2. Three roles: Host, Client, and Server. Client and Server are one-to-one.
3. A Server provides three kinds of features: resources, tools, and prompts.
4. Every connector is a grant of authority, so permissions need managing.

## Next chapter

Chapter 02 gets hands-on: build a minimal MCP server with Cloudflare Workers.

## Sources

[^1]: OpenCV, "The Rise of the Model Context Protocol (MCP)", https://opencv.org/?p=31268
[^2]: MCP official specification, Architecture, https://modelcontextprotocol.io/specification/latest/architecture
[^3]: MCP official specification (2025-03-26 version), Architecture, https://modelcontextprotocol.io/specification/2025-03-26/architecture/index.md
[^4]: MCP official documentation, Architecture (legacy concepts page), https://modelcontextprotocol.io/legacy/concepts/architecture
[^5]: Comparison of the Architecture pages of the MCP specification 2025-03-26 and draft versions: https://modelcontextprotocol.io/specification/2025-03-26/architecture/index.md , https://modelcontextprotocol.io/specification/draft/architecture
