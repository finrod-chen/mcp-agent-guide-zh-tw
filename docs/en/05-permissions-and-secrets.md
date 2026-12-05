# Chapter 05: Connector Permissions and Secrets Safety: A Beginner's Checklist

[繁體中文版](../05-permissions-and-secrets.md) | **English**

> This is an English translation of the Traditional Chinese original, translated by Claude. If the two differ, the Chinese version is authoritative.

> **Nature of this chapter: compiled material**
>
> This chapter has no tested hands-on steps. Its content is compiled from Claude's official help pages, the official MCP security documentation, and the OWASP MCP security cheat sheet, and is checked against what we actually ran into in the first four chapters. This checklist is a basic starter check. **It is not a security audit, and it has not been reviewed by a security expert.** For important data or company environments, consult a professional separately.

## First, a mental model

A connector is not just "letting Claude read data". According to Claude's official help, a custom connector lets Claude access those services **and take actions in them** [^1].

So every connector you add hands over part of your permissions. The questions to ask: what can this connector read, what can it change, and how do I take it back when something goes wrong.

## Looking back at the first four chapters: risks we already met

| Chapter | What we did | The matching risk |
|---------|-------------|-------------------|
| 02 | Deployed an MCP server with no authentication | Anyone who knows the URL can call it, so it only contains harmless tools |
| 03 | Added our own server to Claude | The connector URL is effectively the entrance. Before adding someone else's connector, confirm it is trustworthy |
| 04 | Let Claude build workflows through n8n | This connector has write access and can build workflows that act on the outside world |

## Checklist A: Before adding a connector (for users)

- [ ] **I trust this server's provider.** Claude's official guidance is to connect only remote MCP servers you trust and whose interaction with Claude you understand [^2]. Claude's add form carries a similar notice: Anthropic cannot control which tools developers provide and cannot verify that they work as expected.
- [ ] **I know which tools it has.** Work out which ones can read, which can write, and which can delete before connecting.
- [ ] **I looked at the permissions on the authorization screen.** The official advice is to read the permissions a server requests during authorization, narrow them where possible, and decline the unnecessary ones [^3].
- [ ] **Does this connector really need write access?** If you only want to read data, do not connect a connector that can write.
- [ ] **I know the connection comes from Anthropic's cloud.** According to the official help, Claude connects to your server from Anthropic's cloud infrastructure, not from your computer, so the server must be reachable from the public internet [^4]. This is also why a server with no authentication is effectively open to the whole world.

## Checklist B: While using it (for users)

- [ ] **Before a tool is called, I read Claude's approval request.** The official reminder is to read approval requests carefully and know which tools you are authorizing [^5].
- [ ] **When using the Research feature with a custom connector, I disabled the tools that write.** This is the official recommendation in its security considerations [^5].
- [ ] **Before asking Claude to act, I ask it to explain its plan.** The approach from Chapter 04: read the plan before you agree, keep what it builds inactive, and turn it on only after checking it yourself.
- [ ] **I watch the volume of requests Claude sends at once.** The official reminder is to be mindful of the effect of large numbers of requests on the connector [^5].

## Checklist C: When running your own server (for developers)

- [ ] **A server with no authentication only contains harmless tools.** The example in Chapter 02 is designed this way. To touch real data, add authentication. Claude's custom connector settings offer optional OAuth client ID and client secret fields [^1].
- [ ] **Least privilege.** OWASP's MCP security cheat sheet lists least privilege as its first best practice [^6]. A server should not be able to do more than its purpose really needs.
- [ ] **Enforce read-only at the data source.** The cheat sheet recommends a read-only database role or a read-only API token, rather than relying only on filtering the queries the model sends, and it gives an example where a read-only mode that depended on inspecting queries was bypassed [^7].
- [ ] **Prefer short-lived tokens.** The cheat sheet recommends temporary, short-lived tokens over long-lived personal access tokens [^7].
- [ ] **Do not pass a received token straight through to downstream services.** The MCP authorization specification explicitly forbids this "token passthrough". Reasons include bypassing security controls and audit logs that look as if they come from another identity [^8].
- [ ] **Watch out for the confused deputy problem.** The risk appears when a server acts with its own (usually broad) permissions instead of the requester's [^6]. The official MCP documentation explains that a proxy-style server connecting to third-party APIs must implement per-client consent [^9].

## Checklist D: Keys and secrets

This section is general good practice, not a quotation from a particular document:

- [ ] Keys, passwords, and tokens do not go into code or into a public repo, including example files and commit history.
- [ ] Example files contain only fake placeholder values. Real values go into the secrets settings your platform provides. For the exact method, check that platform's official documentation.
- [ ] Do not paste real keys or full URLs into chats, screenshots, or documents. The screenshots in Chapter 03 are not in the repo for exactly this reason: they contain an account and a URL.
- [ ] If you suspect a leak, first revoke and regenerate the key at the service that issued it, then clean up public records. Deleting the file is not enough, because it is still in the history.

## Checklist E: Using several connectors at once

OWASP's cheat sheet points out that the model's context sees the tool descriptions from all connected servers, which is the key to understanding cross-server attacks [^6]. The cheat sheet also explains that the risks MCP brings combine prompt injection, supply-chain attacks, and the confused deputy problem [^10].

In plain words: do not connect a pile of connectors you do not understand. Each extra one means Claude reads one more piece of text that you do not control.

- [ ] Enable only the connectors this piece of work needs.
- [ ] Remove connectors you no longer use.

## When something goes wrong, or you no longer need it: taking permissions back

| Situation | What to do |
|-----------|------------|
| You want Claude to stop using a connector | The official help says you can disconnect it in Claude's settings, or revoke access in the third-party service's security settings [^11] |
| You want to remove a custom connector entirely | Remove it on the connector settings page, following the official help [^12] |
| It is a test server you deployed yourself | Delete the service on the deployment platform, so you do not leave an unmanaged public entrance (Chapter 03 already reminds you) |
| It is n8n | Following the n8n official documentation, revoke the connected clients in Settings > Instance-level MCP (see Chapter 04) |
| You suspect a key leaked | Revoke and regenerate the key. See Checklist D |

> Menu names for connector settings differ by Claude version and platform (phone, web, desktop). The path on the official help page is Customize > Connectors [^12], which differs from what the author saw in the phone app in Chapter 03. Go by what you see on your screen.

## Key takeaways

1. A connector does more than read data. It can act inside the service, and each one is a grant of authority.
2. Connect only servers you trust, read the permissions and approval requests, and decline write access you do not need.
3. For servers you run yourself: no authentication means harmless tools only. To touch data, add authentication, least privilege, and short-lived tokens.
4. Keys never go into code, into a repo, or into a chat.
5. Connect fewer connectors you do not understand, and remove the ones you do not use.

## Not yet covered

- The actual steps for setting up OAuth (these need implementation and testing)
- The concrete steps for secrets settings on each platform
- Administrator settings for company environments (Team, Enterprise)

## Sources

[^1]: Claude Help Center, What are connectors, https://support.claude.com/en/articles/11175166-what-are-connectors
[^2]: Claude Help Center, About custom connectors, https://support.claude.com/en/articles/11175166-about-custom-connectors
[^3]: Claude Help Center, How to connect remote MCP integrations to Claude, https://support.claude.com/en/articles/11175166-how-to-connect-remote-mcp-integrations-to-claude
[^4]: Claude Help Center, Custom connectors, https://support.claude.com/en/articles/11175166-custom-connectors
[^5]: Claude Help Center, About custom connectors using remote MCP (Security and privacy considerations), https://support.claude.com/en/articles/11175166-about-custom-connectors-using-remote-mcp
[^6]: OWASP, MCP Security Cheat Sheet, https://cheatsheetseries.owasp.org/cheatsheets/MCP%5FSecurity%5FCheat%5FSheet.html
[^7]: OWASP, MCP Security Cheat Sheet, https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet
[^8]: MCP official documentation, Security Best Practices (2024-11-05 version), https://modelcontextprotocol.io/docs/2024-11-05/tutorials/security/security_best_practices
[^9]: MCP official documentation, Security Best Practices, https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices
[^10]: OWASP, MCP Security Cheat Sheet (Introduction), https://cheatsheetseries.owasp.org/cheatsheets/MCP%5FSecurity%5FCheat%5FSheet.html
[^11]: Claude Help Center, Get started with custom connectors using remote MCP, https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-MCP
[^12]: Claude Help Center, Get started with custom connectors using remote MCP (Remove custom connectors), https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp.md
