# Chapter 04: Let Claude Build an Automation Workflow Through the n8n Connector

[繁體中文版](../04-claude-builds-n8n-workflow.md) | **English**

> This is an English translation of the Traditional Chinese original, translated by Claude. If the two differ, the Chinese version is authoritative.

> **Verification status: core flow tested**
>
> | Item | Status |
> |------|--------|
> | Claude, through n8n's MCP connector, creates a workflow in the author's n8n | Tested (2026-12-05) |
> | Run the workflow manually and read back the execution result | Tested, the result was correct |
> | The steps to enable MCP access in n8n and add n8n to Claude | **The author had already set these up before, and this chapter did not redo them.** The content follows the official n8n documentation and has not been tested step by step |
>
> This chapter contains no real URLs, workflow IDs, accounts, or credentials. The example workflow runs only inside n8n and connects to no external service.

## First, what this chapter is about

n8n is a tool for building automation workflows. n8n has a built-in MCP server, so AI applications can connect to your n8n. According to the official documentation, once connected you can do two kinds of things: run existing workflows, and create or edit workflows (this needs n8n 2.13.0 or later) [^1].

This chapter demonstrates the second kind: **you describe what you want in one sentence, Claude builds the workflow in your n8n through the connector, and then runs it once to check.** This is the architecture from Chapter 01 in action: Claude is the Host, and n8n is the Server that provides the tools.

> Note: this is different from Chapters 02 and 03. In those chapters you built an MCP server yourself. This chapter uses the MCP server built into n8n, so you do not write any code.

## Before you start

- An n8n instance whose version supports creating workflows (the official documentation says 2.13.0 or later) [^1]. The conditions for enabling it may differ between the cloud and self-hosted versions, so follow the official documentation
- Enable MCP access in n8n: according to the official documentation, go to **Settings > Instance-level MCP** and enable it. This needs instance owner or admin permissions [^2]
- Add n8n's server URL to Claude as a connector. When you connect, you are redirected to n8n to authorize [^2]. The URL ends in `/mcp-server/http` [^1]

The author had already set up these three things before writing this chapter and did not redo them, so for the details, follow the official documentation and what you see on screen.

## Example: a small workflow that works only inside n8n

For safety, we picked a workflow with no external effects at all:

```text
Manual start → Compose greeting message
```

- "Manual start": it runs only when you press it, never on a schedule
- "Compose greeting message": produces a line of text and the Taipei time
- No Telegram, no AI, no credentials needed
- After creation, it stays **inactive**

## What actually happened

The author asked Claude to build this workflow in n8n. Claude first gave a prototype description, and only started after the author confirmed. Below is the order in which Claude actually called the connector's tools, which is the complete process of "building a workflow":

| Order | What was done | Why |
|-------|---------------|-----|
| 1 | Read n8n's usage preferences | It reported that this instance had no saved preferences, so there were no extra rules to apply |
| 2 | Read the workflow-writing SDK reference | The official guidance requires reading it before building, rather than writing syntax from memory |
| 3 | Read the best practices for "data transformation" | The recommended structure is "input → transform → output", with a reminder about the "keep only set fields" behavior of the Edit Fields node |
| 4 | Searched for the nodes needed (manual trigger, Edit Fields) | To get the correct node names and versions |
| 5 | Fetched the parameter types of those two nodes | To avoid guessing parameter names |
| 6 | Validated the "Compose greeting message" node configuration on its own | To catch errors before assembling the whole workflow |
| 7 | Validated the code of the whole workflow | Passed, 2 nodes in total |
| 8 | Created the workflow | It landed in the author's personal project, with no folder specified |
| 9 | Ran it once manually | Using "manual" mode, not a production run |
| 10 | Read back the execution result | The status was success |

No errors occurred this time, so there is no troubleshooting record. If a validation failure happens later, we will add it.

### The workflow code

What Claude wrote is code for n8n's Workflow SDK. It is not ordinary JavaScript but a restricted subset. It is not executed at build time and is only used to describe the workflow graph [^3]:

```ts
import { workflow, node, trigger, expr } from '@n8n/workflow-sdk';

const startTrigger = trigger({
  type: 'n8n-nodes-base.manualTrigger',
  version: 1,
  config: { name: '手動開始' },
  output: [{}]
});

const composeGreeting = node({
  type: 'n8n-nodes-base.set',
  version: 3.5,
  config: {
    name: '組合問候訊息',
    parameters: {
      mode: 'manual',
      includeOtherFields: false,
      assignments: {
        assignments: [
          { id: 'greeting-text', name: 'message', value: '這是 Claude 透過 n8n 連接器建立的範例流程。', type: 'string' },
          { id: 'greeting-time', name: 'taipeiTime', value: expr('{{ $now.setZone("Asia/Taipei").toFormat("yyyy-MM-dd HH:mm:ss") }}'), type: 'string' }
        ]
      }
    }
  },
  output: [{ message: '這是 Claude 透過 n8n 連接器建立的範例流程。', taipeiTime: '2026-12-05 09:00:00' }]
});

export default workflow('guide-manual-greeting', '[指南範例] 手動問候')
  .add(startTrigger)
  .to(composeGreeting);
```

(The node names and the message text are in Traditional Chinese, because that is the version that was actually created and tested. In English: "手動開始" is "Manual start", "組合問候訊息" is "Compose greeting message", the message means "This is an example workflow created by Claude through the n8n connector.", and "[指南範例] 手動問候" is "[Guide example] Manual greeting".)

You do not need to understand every line. There are only three things to notice:

- `trigger(...)` is the starting point, and `node(...)` makes every other node. Each has a name.
- `.add(...).to(...)` connects nodes. The order is the order of the workflow.
- What is inside `expr('{{ ... }}')` is calculated only when the workflow runs. Here it is used to get the Taipei time.

### The execution result

After the manual run, the "Compose greeting message" node output two fields:

- `message`: the greeting text described above
- `taipeiTime`: the Taipei time at the moment of execution, for example `2026-12-05 09:49:10`

## What you can say to Claude

```text
Please create a workflow in my n8n named "[Guide example] Manual greeting".
After a manual trigger, produce a greeting message and the current Taipei time.
Do not connect to any external service, and do not activate it after creating it.
Before you start, tell me how you plan to do it.
```

The last sentence matters most: **look at the plan first, then agree to let it proceed.**

## Safety: this connector can change your n8n

This connector is different from the example in Chapter 02: it has **write access**. Being able to build workflows means being able to build workflows that call APIs, send messages, and write data. Please keep in mind:

1. **Read the plan before you agree.** Ask Claude to explain what it will do before it acts.
2. **Keep what it builds inactive.** Before activating anything, open the workflow and check each node yourself.
3. **Do not let it touch important existing workflows.** This time it created a brand-new workflow and did not modify or delete any existing one.
4. **Mind the permission scope.** According to the official documentation, existing workflows must be made available to MCP one by one before the connector can see them, so the whole instance is not exposed [^1].
5. **Revoke it when you do not need it.** The official documentation explains that you can revoke connected clients in Settings > Instance-level MCP [^2].
6. **Evaluate company or production environments separately.** Do not apply this directly to an environment with real customer or internal data.

## Key takeaways

1. n8n has a built-in MCP server, and Claude can use it to build and run workflows.
2. The pattern is: describe what you need, read the plan, agree, Claude builds, test manually.
3. Building a workflow follows a fixed sequence: read the reference, look up nodes, validate, create, test.
4. This connector has write access, so read the plan first, keep what it builds inactive, and check it yourself.

## Next chapter

Chapter 05 turns these safety ideas into a checklist for connector permissions and secrets.

## Sources

[^1]: n8n official documentation, Accessing n8n MCP server, https://docs.n8n.io/advanced-ai/accessing-n8n-mcp-server/
[^2]: n8n official documentation, Connect to n8n MCP server, https://docs.n8n.io/connect/connect-to-n8n-mcp-server.md
[^3]: n8n Workflow SDK reference, retrieved through the `get_workflow_sdk_reference` tool of the n8n MCP connector (2026-12-05)
