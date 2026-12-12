# Hyperion

<p align="center"><img src="docs/site/public/brand/hyperion-titan.png" alt="Hyperion — solar titan icon" width="104" height="104" /></p>

[![License: MIT](https://img.shields.io/badge/License-MIT-755922?labelColor=273139)](LICENSE)
[![Documentation build](https://img.shields.io/github/actions/workflow/status/0vas/hyperion/pages.yml?branch=main&label=Docs&labelColor=273139)](https://github.com/0vas/hyperion/actions/workflows/pages.yml)
[![GitHub repository](https://img.shields.io/badge/GitHub-0vas%2Fhyperion-755922?logo=github&logoColor=white&labelColor=273139)](https://github.com/0vas/hyperion)

**Human-guided workflows for any AI tool.** Turn a conversation into a visible plan: see what your agent is doing, supply information, review evidence, and decide when it can continue.

Hyperion is an independent, MIT-licensed module. It can accompany Codex or another compatible agent through HTTP, a CLI, or MCP. It has no dependency on Olimpo and does not require an AI API key.

**[Download Hyperion Desktop — Beta](https://github.com/0vas/hyperion/releases/tag/v2026.12.11.0814)** · macOS Apple Silicon / Windows x64. [Installation help](docs/conexion.md).

> **Local cooperative workflows.** One trusted user and one external coordinator per execution. Hyperion manages workflow state; your agent performs the actual work. Multi-agent dispatch and hosted multi-user operation are future work. Durable continuation needs an installed connector; native provider resume connectors are not shipped.

![Real Hyperion browser canvas: Choose the audience is waiting for a human response. Synthetic example.](docs/site/public/guide-shots/overview-en.png)

_Real browser UI with synthetic data—not a connected AI session. [How these screenshots are captured](docs/site/public/guide-shots/README.md)._

**[Español](https://0vas.github.io/hyperion/) · [English](https://0vas.github.io/hyperion/en/)** — setup, daily use, integrations and architecture.

**[Interactive architecture · Archify](https://0vas.github.io/hyperion/en/referencia/arquitectura.html)** · [Formal ArchiMate models](docs/architecture/README.md).

## Start in your conversation

1. **Connect your AI tool once.** Check configuration, load its tools in a new chat, then verify a read-only call.
2. **Ask for a result.** “Use Hyperion to prepare a welcome guide for my project.” Open the canvas link.
3. **Decide on the canvas.** Answer **Your turn**, then inspect recorded results and artifacts.

| I want to…               | Visual guide                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| Start a workflow         | [First workflow](https://0vas.github.io/hyperion/en/guia/primeros-pasos.html)             |
| Read the map and answer  | [Use the canvas](https://0vas.github.io/hyperion/en/guia/usar-el-flujo.html)              |
| Connect my AI            | [Setup and connection checks](https://0vas.github.io/hyperion/en/guia/integraciones.html) |
| Continue after an answer | [Pause and resume](https://0vas.github.io/hyperion/en/guia/reanudacion.html)              |

**A saved answer is not proof of agent execution.** An active wait can receive it; if the chat ended without a registered durable connector, use **Copy continuation**. MCP alone does not wake a closed chat. [Capabilities and limits](docs/continuacion-agnostica.md).

Prefer a single reference? Read the [Spanish user manual](docs/manual-uso.md), with screenshots and expandable topics.

## Connect once, then just ask

The simplest path is **Hyperion Desktop**; it includes its runtime:

1. Install the macOS `.dmg` or Windows `.exe` and open Hyperion. On macOS, move it to Applications before connecting.
2. In the first-launch assistant, choose **Codex**, **Cursor**, **Claude Desktop**, **Claude Code**, or **Antigravity** (0.5.1-preview.1+). You can connect another application later from **Hyperion → Conectar con mi IA**.
3. Restart your AI application, open a new chat, and say **“Usa Hyperion para preparar una guía breve de bienvenida a mi proyecto.”**

**Direct installers · 2026.12.11.0814:** [macOS arm64](https://github.com/0vas/hyperion/releases/download/v2026.12.11.0814/Hyperion-2026.12.11.0814-mac-arm64.dmg) · [Windows x64](https://github.com/0vas/hyperion/releases/download/v2026.12.11.0814/Hyperion-2026.12.11.0814-win-x64.exe).

<details>
<summary>Setup: what each AI tool needs</summary>

Desktop includes its runtime. Codex, Cursor, Claude Desktop and Antigravity use local MCP. Claude Code also needs MCP registered separately from its skill; verify it with `/mcp`. Existing configurations are preserved; conflicts require your decision.

A configured client is not proof of authentication or loaded tools. Restart it, open a new chat and verify a read-only call. A real Antigravity conversation and native resume connectors remain unverified.

[Tool-specific setup](docs/conexion.md) · [Connection checks](https://0vas.github.io/hyperion/en/guia/integraciones.html)

</details>

<details>
<summary>Troubleshooting: connection, waiting or blocked launch</summary>

- **No tools:** check the selected client and its MCP error. Do not share credentials.
- **No progress after an answer:** distinguish an active wait, a matching live Desktop session and an installed durable connector. Otherwise use **Copy continuation**. Delivery is not execution; MCP alone cannot wake a closed chat.
- **macOS says damaged:** stop; retain the installer and exact alert. Do not remove quarantine or disable system security.

[Continuation cases](https://0vas.github.io/hyperion/en/guia/reanudacion.html) · [Installation troubleshooting](docs/conexion.md)

</details>

<details>
<summary>Versions, platforms and distribution limits</summary>

The linked release is **2026.12.11.0814 UTC · Beta**, not a promise that source changes are already installed. macOS is Developer ID signed and notarized; Windows is unsigned. Verify the exact asset's SHA-256 and release evidence. Current builds target Apple Silicon and Windows x64; historical Intel assets remain separate. Stable is pending.

**2026.12.07.2144 needs a manual bridge:** its five-minute signature timeout cannot validate the later bundle. Preserve your data. Later verification allows fifteen minutes; that alone does not certify every update path or provider conversation.

[Release notes, sizes and hashes](https://github.com/0vas/hyperion/releases/tag/v2026.12.11.0814) · [Desktop build and security reference](desktop/README.md) · [Provider scope](docs/decisions/0038-desktop-local-multiharness.md)

</details>

### Alternative for an agent with local shell access

From a prepared checkout, run `npm run hyperion -- install`, then reload skills or open a new session. This path needs Node.js 22.13+. [Portable skill and archive installation](docs/integration.md).

## Run from source

Requirements: Node.js **22.13+** (Node 24 LTS recommended) and npm. `node:sqlite` may emit an experimental warning on older supported Node versions.

```sh
npm ci
npm run build
npm start
```

Open **http://127.0.0.1:4317**. State and locally generated credentials live in `.hyperion/`, excluded from Git. The CLI and portable skill can also start the server on demand.

In another terminal, create a real workflow:

```sh
npm run hyperion -- create examples/codex-trial.json
```

Open the returned URL, submit your objective, and ask your agent to read the run and continue. The sample does not fabricate agent activity or run commands automatically.

## What works

- Directed acyclic plans with agent, manual, and approval steps.
- An executable BPMN-based profile: start/end and structured parallel, exclusive and inclusive gateways.
- Typed task inputs/outputs and public decision/action/observation traces, each available from node icons.
- Dependency gates, independent parallel steps, and explicit coordinator ownership.
- An edge-to-edge canvas with floating controls, task selection, focus and optional activity following. Manual navigation releases following; details, I/O and logs remain available in popups.
- Node popups for human input, approvals, step details and evidence; buttons for the original request and activity.
- Human input, approval/rejection, pause/resume, cancel, and retry after failure.
- Transactional SQLite persistence and command idempotency.
- Version checks that reject stale human decisions.
- A JSON HTTP API, CLI, and tested MCP stdio adapter.

The interface receives committed updates through SSE, with periodic reads as a fallback. An agent must cooperate with the protocol; Hyperion cannot stop arbitrary work performed outside it. Future work can be exceptionally revised with a reason and expected revision. Executed/presented work is preserved; revisions pause for human review. Terminal runs require a new run.

## Connect an agent

MCP is an optional alternative to the portable skill. After `npm ci`, configure your client with one command:

```sh
npm run hyperion -- setup codex  # or claude / cursor
```

Loading the adapter only exposes its tools; it does not start Hyperion or take over an unrelated chat. Hyperion starts locally on the first `hyperion_*` call, which the host should make only after the user explicitly asks to use Hyperion. Reload MCP tools or start a new client session. No hand-written connection JSON is required. [Setup and manual alternatives](docs/conexion.md).

The CLI works immediately from an existing Codex conversation with local shell access:

```sh
npm run hyperion -- list
npm run hyperion -- get RUN_ID
npm run hyperion -- start RUN_ID STEP_ID
# Perform the actual authorized work using your own tools.
npm run hyperion -- complete RUN_ID STEP_ID 'What was done and how it was verified'
```

Start with a natural-language request: “Use Hyperion to guide me through…”. The connected agent generates the plan and records the request; users do not need to write JSON.

Run `npm run hyperion -- connect codex` (or `claude`, `cursor`, or your client ID) to generate its MCP connection configuration. Follow the [manual in Spanish](docs/manual-uso.md) for each application, a complete request-driven test case, and troubleshooting. See the [agent integration contract](docs/integration.md) for exact tools and the human handoff protocol.

## Develop and verify

```sh
npm run dev       # API, watch mode
npm run dev:ui    # Vite UI, separate terminal
npm run check     # Types, unit/integration/MCP tests, build, formatting
npx playwright install chromium
npm run test:e2e  # Real browser interaction and accessibility checks
```

Tests use isolated storage. The browser suite runs a separate server on port 4318 and resets only `.hyperion-e2e/`.

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). CI runs on Node 22 and 24.

## Architecture

```text
src/domain/       Pure workflow model, validation, state transitions
src/server/       HTTP boundary, local sessions, transactional SQLite store
src/adapters/     HTTP client, CLI, MCP stdio server
src/client/       React UI and graph
```

[Architecture context and ArchiMate view](docs/architecture/README.md) · [First increment decision](docs/decisions/0001-functional-increment.md) · [Request-driven integrations](docs/decisions/0002-request-driven-integrations.md) · [Protocol](docs/protocol.md) · [Process and data contract](docs/process-contract.md) · [Functional test with Codex](docs/functional-test.md)

## Configuration

| Variable            | Default                           | Purpose                                                   |
| ------------------- | --------------------------------- | --------------------------------------------------------- |
| `HYPERION_PORT`     | `4317`                            | Local server port                                         |
| `HYPERION_DATA_DIR` | `.hyperion`                       | SQLite and credentials directory                          |
| `HYPERION_AGENT_ID` | `codex`                           | Registered CLI/MCP identity; also initial server identity |
| `HYPERION_URL`      | `http://127.0.0.1:4317`           | CLI/MCP target                                            |
| `HYPERION_TOKEN`    | Agent token from credentials file | Optional CLI/MCP credential override                      |

Use `127.0.0.1` in browser URLs, not `localhost`; Host and Origin are checked against the bound address. The local edition deliberately binds only to loopback. Do not expose it through a public tunnel or reverse proxy without adding a suitable authentication and authorization design.

## License

[MIT](LICENSE) — Copyright © 2026 Oscar Lobaton Salas.

## Interface languages

The canvas and Desktop support Spanish and English, automatically selected from the system/browser language. Change it in **Settings → Language** (or **Ajustes → Idioma**); Desktop also exposes **Hyperion → Language**. The preference persists, and switching preserves current workflow data and unsubmitted answers. User/agent content and original diagnostics are not translated. See the [language guide](https://0vas.github.io/hyperion/en/guia/primeros-pasos.html#app-language).

Included in the **2026.11.20.1708 UTC · Preview** installers.

### Deliverables and continued conversations

Each agent step can expose generated files and links in **Artifacts**, with authenticated downloads and inert previews (HTML/SVG in a sandboxed `iframe` with Preview/Source; not malware scanning). The **2026.11.20.1708 UTC · Preview** includes the Desktop-only local chat bubble for Codex, Claude Code, Cursor Agent and Antigravity through ACP. Its first real message receives Hyperion operating boundaries; the canvas remains the exclusive place for human controls. A completed-run draft can be opened in that local composer, but the human still reviews and presses Send; it never auto-sends, wakes a closed chat or creates a child workflow on its own. It does not provide arbitrary shell access, recovery of closed chats or durable transcripts, Gemini/ChatGPT support, or authenticated-Claude certification. A matching live, idle Desktop session can receive a bounded continuation after a human decision; that is not a native connector for a closed session. See [the usage guide](docs/manual-uso.md) and [integration examples](docs/integration.md).
