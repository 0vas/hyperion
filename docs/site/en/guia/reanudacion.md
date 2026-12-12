# Pause and resume

<GuideStart kind="resume" />

## Reference, setup and troubleshooting

Open only the topic you need. Version-specific behavior and setup limits are kept here.

<details class="guide-reference">
<summary>Intended experience</summary>

## Intended experience

**Saving a human answer is not execution.** It makes data available; the agent must still start eligible tasks and record real results.

| Situation                             | What happens / what you do                                                                                                                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Active wait**                       | A matching `hyperion_wait` receives the saved change in the existing turn. Do not send a second prompt.                                                                                                |
| **Live Desktop session, no wait**     | Only a matching, idle ACP session with no pending permission can receive one deduplicated continuation. No new chat is created; a durable handoff takes priority.                                      |
| **Installed durable connector**       | The coordinator must have registered a suspension with a real session and idempotent delivery. An installed worker picks up the saved request. Merely configuring MCP does not provide this connector. |
| **Ended chat, no safe delivery path** | Use **Copy continuation** and paste it into the connected chat. Your answer is already saved. Do not duplicate an active or uncertain delivery.                                                        |

For a durable handoff, the canvas distinguishes **Resumption pending**, **Connector resuming** and **Request delivered to agent**. Delivery confirms acceptance, not execution. If delivery is uncertain, reconcile before retrying; do not infer failure from silence.

The generic durable queue and worker exist; provider-specific native resume connectors are not shipped or certified by their names. The live Desktop ACP case is separate from restoring a closed provider session.

**Paused workflow?** Review the reason or plan change before choosing Resume. It enables eligible work; it neither creates an agent nor cancels external tools.

</details>

<details class="guide-reference">
<summary>Requirements by tool</summary>

## Requirements by tool

| Tool           | Current status                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Codex          | Local MCP/skill available. App Server resume connector pending.                                                                                   |
| ChatGPT        | Requires authenticated remote integration and events; pending. Cannot use your local stdio MCP directly. Work mode is not a Hyperion requirement. |
| Claude Desktop | Local MCP available. Same-chat wakeup unverified.                                                                                                 |
| Claude Code    | MCP/skill available. Agent SDK session connector pending.                                                                                         |
| Cursor         | MCP/skill available. CLI session connector pending.                                                                                               |
| Hermes Agent   | Configurable stdio MCP. Persisted-session connector pending.                                                                                      |
| Antigravity    | MCP and Desktop setup from 0.5.1-preview.1. Not validated in the real client; resume connector pending.                                           |

**Continue from chat** means work is ready without an active wait; it neither confirms nor rules out delivery. Before copying, check whether local chat already received a continuation or the canvas shows a durable handoff. Do not duplicate an in-flight request. Retry does not create an agent or open a chat.

Outside the live Desktop ACP case, execution without a connector uses cooperative waiting while the host keeps its tool call open. A guided call waits at most ten minutes, then reports disconnection once. Repeatedly renewing it does not create background execution. MCP support alone does not wake a closed chat.

Harness identity does not change workflow rules. Session references, permissions and duplicate-turn prevention belong to the connector.

[Explore the architecture](../referencia/arquitectura.md) · [Contract, official sources and protocol tests](https://github.com/0vas/hyperion/blob/main/docs/continuacion-agnostica.md)

</details>

## Explore without connecting an agent

These interactive illustrations are simulations, separate from the real screenshots above. They do not execute a workflow.

<GuideLens kind="resume" />
