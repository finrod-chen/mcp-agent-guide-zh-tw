[繁體中文](README.md) | **English**

# MCP and AI Agent Hands-On Guide (Traditional Chinese original, English translation)

A guide for readers who want to build AI agents hands-on. Using cases the author actually worked through, it explains what MCP is, how to build a minimal MCP server, how to use it with n8n and Claude, and which security issues to watch for.

> This English version is translated by Claude from the Traditional Chinese original and has not been reviewed by a native English speaker. The verification status of every chapter is identical to the original. If the two versions differ, the Chinese version is authoritative.

## Why this exists

Most tutorials on MCP (Model Context Protocol) are in English or Simplified Chinese. This project started as a hands-on, beginner-friendly resource in Traditional Chinese, and the English version makes it readable to a wider audience.

## Who it is for

- Beginners who want to understand what MCP is
- People who want to connect their own tools or data to Claude
- People who want to build automation workflows with n8n

## Contents

| Chapter | Topic | Status |
|---------|-------|--------|
| 01 | [What is MCP: the one-page version](docs/en/01-what-is-mcp.md) | Done (concept only) |
| 02 | [Build a minimal MCP server on Cloudflare Workers](docs/en/02-minimal-mcp-server.md) | Main flow verified (local test, deployment, connecting to Claude) |
| 03 | [Add an MCP connector to Claude](docs/en/03-add-to-claude.md) | Draft (phone-app flow tested) |
| 04 | [Let Claude build an automation workflow through the n8n connector](docs/en/04-claude-builds-n8n-workflow.md) | Draft (building and testing the workflow tested) |
| 05 | [Connector permissions and secrets safety: a beginner's checklist](docs/en/05-permissions-and-secrets.md) | Draft (compiled from official documentation, not reviewed by a security expert) |

### One-click deploy for the Chapter 02 example

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/finrod-chen/mcp-agent-guide-zh-tw/tree/main/examples/ch02-minimal-server)

This copies the example into your own GitHub account and deploys it to your Cloudflare. The deployed server has no login protection, so anyone with the URL can call it. Please read Chapter 02 first. The author deployed with this button and connected it to Claude successfully; step-by-step screens are not yet recorded.

Note: the tool descriptions and comments in the example code are in Traditional Chinese, because that is the version that was tested.

## Content principles

- Examples come from the author's own work, with personal and company information removed.
- No keys, passwords, or internal data are included.
- Every chapter opens with its verification status: which steps were actually carried out, and which are only compiled from official documentation. What is not verified is stated as not verified.

## How this project is made

This project is made by the author together with Claude. The author chooses the topic and scope, does the real deployment and hands-on work, and reviews and merges every pull request. Claude checks official documentation, drafts the chapters, tests what it can within its limits, and reports the results honestly. Every chapter was merged through a pull request, so the process is visible in the history.

## Known limitations and to-do

- Step-by-step screens for the one-click deploy button, and for finding the URL in the Cloudflare dashboard, are not yet recorded
- Chapter 03 was tested on the phone app only; the web and desktop versions are not verified
- Chapter 05 is compiled from official documentation and OWASP and has not been reviewed by a security expert
- The English version is a Claude translation without native-speaker review
- There is no feedback from outside users yet, and no usage statistics

## License

MIT License

## Feedback

Questions and suggestions are welcome through Issues.
