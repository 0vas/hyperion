# Connect your AI

<GuideStart kind="connect" />

## Reference, setup and troubleshooting

Open only the topic you need. Version-specific behavior and setup limits are kept here.

<details class="guide-reference">
<summary>Recommended setup</summary>

## Recommended setup

Open **Menu → Connections**, select your tool, then restart that client and open a new chat.

| Tool           | Required connection                             |
| -------------- | ----------------------------------------------- |
| Codex / Cursor | Local MCP                                       |
| Claude Desktop | Local MCP and portable skill                    |
| Claude Code    | Skill + separate MCP registration; check `/mcp` |
| Antigravity    | Local MCP; Desktop 0.5.1-preview.1 or later     |

Configuration conflicts require your confirmation. A file on disk does not prove that tools loaded or authentication succeeded.

### Desktop side chat

The Desktop bubble is a local ACP conversation, not a human approval form. Opening it does not create work. A real request without a selected run creates a recorded workflow first; a selected run must be read before continuing eligible work. Human decisions stay on the canvas. A provider permission is not workflow approval.

After a human answer, an active wait owns its turn. Otherwise only a matching, live, idle session without pending permission can receive one deduplicated continuation. A durable continuation takes priority. [Four continuation cases](./reanudacion.md#intended-experience).

#### Choosing local AI

**Available locally** means an executable was found, not that the provider is signed in. Change providers only between turns; the draft is preserved. Menu and global dialogs close the chat layer without approving anything. **Stop** requests interruption; closing the panel does not stop work.

Closed-session recovery and durable transcript recovery are not promised. Protocol tests do not certify real authenticated conversations for every provider. [Desktop scope and version history](https://github.com/0vas/hyperion/blob/main/docs/decisions/0038-desktop-local-multiharness.md).

</details>

<details class="guide-reference">
<summary>Claude Code (happy path for local files)</summary>

## Claude Code (happy path for local files)

When the activity reads or writes disk or uses the project terminal, use **Claude Code** with Hyperion:

1. In Desktop: **Hyperion → Conectar con mi IA → Claude Code** (installs the skill under `~/.claude/skills/hyperion`).
2. Register Hyperion’s MCP server in Code (`setup claude` from source, or `claude mcp add` with paths from **Connections → Diagnostics → Adapter files**). Desktop does not auto-register MCP for Code.
3. New chat in the project → run **`/mcp`** and confirm `hyperion`.
4. Ask “Use Hyperion to…”. Open the canvas URL in a **browser** or Desktop—Code has **no** native Hyperion pane.
5. Decisions and forms only on the canvas. If the chat ended without a registered durable connector, use **Copy continuation**. [Check the continuation case](./reanudacion.md#intended-experience).

| Versus…        | Honest difference                                                        |
| -------------- | ------------------------------------------------------------------------ |
| Claude Desktop | Better for chat MCP; weaker path for folders/shell; also no native pane. |
| Codex / Cursor | Also local via MCP or skill; Code shines in project/terminal context.    |

[Technical detail](https://github.com/0vas/hyperion/blob/main/docs/conexion.md#claude-code-camino-feliz-archivos-y-shell-locales).

</details>

<details class="guide-reference">
<summary>Review local configuration</summary>

## Review local configuration

1. Open **Menu → Connections**. **Local service · Connected** means the service responds, not that your chat loaded tools.
2. Expand your tool's row. Distinguish configured, conflict, missing and unverified; do not treat them as authentication.
3. After setup, restart that client and open a new chat. Ask for `hyperion_list_runs`; a successful read verifies the actual connection.

**Diagnostics** shows adapter paths and safe status. Do not share credentials, tokens or session references. Hyperion preserves other applications' configuration; use **Replace…** only after reviewing a conflict.

For missing tools, alternate ports or installation-specific paths, use the [technical connection guide](https://github.com/0vas/hyperion/blob/main/docs/conexion.md). Readable files alone do not identify a Windows client failure.

</details>

<details class="guide-reference">
<summary>Review a conflict</summary>

## Review a conflict

**Menu → Connections → app → Resolve conflict…** compares a limited preview. URLs show only scheme, host and port; credentials, paths, queries and fragments are removed. Private environment values are omitted. Arguments are shown only while they follow supported formats; from the first unsupported or ambiguous item, the remaining tail becomes `••••`. The amber cue compares visible values, including permitted environment values.

This preview is not a universal secret detector: executable names, local paths, hosts and client IDs are treated as public metadata. Do not put credentials in them or share configuration files without reviewing them. **Replace connection** still requires confirmation, creates a backup and preserves other MCP servers. This fix ships in Preview `2026.11.20.1708`. [Exact policy and limits](https://github.com/0vas/hyperion/blob/main/SECURITY.md#connection-conflict-previews).

**Cancel**, **Escape**, or clicking outside the confirmation returns to the resolver and focuses **Replace connection**, without writing changes. Closing the resolver returns focus to its originating app control; **Back to canvas** or Escape from Connections returns to its opener. Only the top dialog receives keyboard and pointer input. While saving, the confirmation cannot be dismissed or submitted again. On failure, you can read the error, retry, or cancel; on success, both dialogs close and the list updates. This navigation ships in Preview `2026.11.20.1708`.

</details>

<details class="guide-reference">
<summary>If Hyperion is not recognized</summary>

## If Hyperion is not recognized

If another Hyperion instance rejects this installation’s credentials at the requested address, the MCP launcher uses the alternate local port selected during startup. It does not change the saved client configuration or stop the other instance. This correction ships in Preview `2026.11.20.1708`. Verify a read-only call such as `hyperion_list_runs`: an existing configuration or a visible tool list does not establish that calls work in that chat.

1. Check that you selected the right tool in the assistant.
2. If setup is new, restart it and open a **new** chat (do not regenerate an old non-Hyperion thread). If you already did that and tools are still absent, inspect the actual Hyperion server status and configuration in the client.
3. In Claude Desktop, expand Loaded tools and confirm `hyperion_*` entries (for example `hyperion_create_run`). In Claude Code, run `/mcp` and confirm `hyperion`.
4. Ask “Use Hyperion to…” with a concrete goal.
5. Check the assistant or MCP server error if it still fails.

Claude Desktop does not require Claude Code; the packaged Desktop connection also needs no separate system Node installation. Connecting Claude Desktop also refreshes the skill under `~/.claude/skills/hyperion`. After a canvas decision, the agent must keep `hyperion_wait` in the same turn; without that wait or a registered durable connector, the chat does not resume by itself. `hyperion_open` in split mode only returns the browser URL—it does not open a Hyperion pane inside Claude. Readable adapter files do not identify the cause of missing tools on Windows. Actual client evidence is still needed.

Do not share credentials or tokens when reporting an issue.

</details>

<details class="guide-reference">
<summary>If saving an answer does not resume work</summary>

## If saving an answer does not resume work

Your answer is saved; saving it does not execute agent work. Check the [four continuation cases](./reanudacion.md#intended-experience): active wait, matching live Desktop session, installed durable connector, or manual continuation.

Do not duplicate an active or uncertain delivery. If there is no safe delivery path, use **Copy continuation** and paste it into your connected chat. MCP alone cannot wake a closed chat.

After a completed run, **Continue in chat** prepares a new request; you review and send it. It does not automatically create a child workflow.

</details>

<details class="guide-reference">
<summary>Antigravity</summary>

## Antigravity

In Desktop 0.5.1-preview.1 or later, open **Hyperion → Conectar con mi IA → Antigravity**. The assistant adds `mcpServers.hyperion` to Antigravity’s documented global configuration, preserves other servers and backs up the original file. The bundled runtime starts Hyperion when the client loads MCP.

Restart Antigravity or reload its MCP servers. Check that Hyperion tools appear and ask: **“Use Hyperion to prepare a welcome guide for my project.”**

::: warning Required version
The button is included from **0.5.1-preview.1**. If you still have **0.4.0-preview.1**, install the new version; the [technical connection guide](https://github.com/0vas/hyperion/blob/main/docs/conexion.md#antigravity) also offers `setup antigravity` for source installations. The new assistant does not require editing JSON.
:::

::: info Verified scope
Tests cover configuration, backups, conflicts and the MCP protocol with an Antigravity identity. A conversation in Google’s application remains unverified. The connector that automatically wakes a finished chat is still pending.
:::

[Antigravity MCP documentation](https://antigravity.google/docs/mcp).

</details>

<details class="guide-reference">
<summary>Other applications</summary>

## Other applications

Compatible clients can use MCP, the CLI or the local API. They must supply an agent that plans and executes; Hyperion does not include an AI model. Hermes can use a manually configured MCP stdio connection.

**ChatGPT Desktop** cannot use the local stdio MCP on this computer. An authenticated remote integration remains pending and is not included. ChatGPT **Work mode** is not a Hyperion requirement: for local work use Cursor, Codex, Claude Desktop or Claude Code from **Menu → Connections**.

The current edition connects applications on the same computer. Do not expose the local service as a remote server.

Integrator references: [technical setup](https://github.com/0vas/hyperion/blob/main/docs/conexion.md), [protocol](https://github.com/0vas/hyperion/blob/main/docs/protocol.md), [process contract](https://github.com/0vas/hyperion/blob/main/docs/process-contract.md).

</details>
