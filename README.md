# Hyperion

<p align="center"><img src="docs/site/public/brand/hyperion-titan.png" alt="Hyperion — solar titan icon" width="104" height="104" /></p>

[![License: MIT](https://img.shields.io/badge/License-MIT-755922?labelColor=273139)](LICENSE)
[![Documentation build](https://img.shields.io/github/actions/workflow/status/0vas/hyperion/pages.yml?branch=main&label=Docs&labelColor=273139)](https://github.com/0vas/hyperion/actions/workflows/pages.yml)
[![GitHub repository](https://img.shields.io/badge/GitHub-0vas%2Fhyperion-755922?logo=github&logoColor=white&labelColor=273139)](https://github.com/0vas/hyperion)

[Reanudación agnóstica: contrato y alcance por herramienta](docs/continuacion-agnostica.md). El núcleo 0.5 guarda pausas y solicitudes de continuación; los conectores nativos para reactivar chats todavía deben integrarse.

**Human-guided workflows for any AI tool.** Turn a conversation into a visible plan: see what your agent is doing, supply information, review evidence, and decide when it can continue.

Hyperion is an independent, MIT-licensed module. It can accompany Codex or another compatible agent through HTTP, a CLI, or MCP. It has no dependency on Olimpo and does not require an AI API key.

> **v0.4 — local cooperative preview.** One trusted user and one external coordinator per execution. Hyperion manages workflow state; your agent performs the actual work. Multi-agent dispatch, hosted multi-user operation, and automatic conversation wakeups are future work.

![Hyperion landscape canvas with interactive workflow nodes](docs/images/workflow.png)

**[Español](https://0vas.github.io/hyperion/) · [English](https://0vas.github.io/hyperion/en/)** — setup, daily use, integrations and architecture.

**[Interactive architecture · Archify](https://0vas.github.io/hyperion/en/referencia/arquitectura.html)** · [Formal ArchiMate models](docs/architecture/README.md).

## Start in your conversation

Say **“Usa Hyperion para [tu actividad]”** to a connected agent. It starts Hyperion, creates jobs and executable steps from the request, and shares the canvas. Choose between the job overview and detailed steps; focus or follow the active task. Human decisions show a concrete question, context and next action. Appearance and navigation preferences live in **Ajustes**. Switch vertical/horizontal from the direction button. SVG BPMN gateways, animated execution, waiting pulses, decision checklists and visible retries make the process readable.

For daily use, follow the [Spanish user manual](docs/manual-uso.md). The installation instructions below are for setting up a new environment; the user does not run them for each activity.

## Connect once, then just ask

The simplest path is **Hyperion Desktop**; it includes its runtime:

1. Install the macOS `.dmg` or Windows `.exe` and open Hyperion. On macOS, move it to Applications before connecting.
2. In the first-launch assistant, choose **Codex**, **Cursor**, **Claude Desktop**, **Claude Code**, or **Antigravity** (0.5.1-preview.1+). You can connect another application later from **Hyperion → Conectar con mi IA**.
3. Restart your AI application, open a new chat, and say **“Usa Hyperion para preparar una guía breve de bienvenida a mi proyecto.”**

No terminal, Node installation, API key or hand-written configuration is needed for this Desktop path. Codex, Cursor, Claude Desktop and Antigravity receive a local MCP connection; Claude Desktop and Claude Code also receive the portable skill under `~/.claude/skills/hyperion`. Hyperion preserves other connections and backs up existing configuration before changing it. A conflicting Hyperion entry is reported without overwriting it.

Google Antigravity is supported by the Desktop connection assistant and `setup antigravity` in `main`. [Setup and version availability](docs/conexion.md#antigravity): 0.5.1-preview.1 installers include this option; users of 0.4.0 need a manual upgrade. Configuration and MCP contract tests pass; a real Antigravity conversation and native resume connector remain unverified.

The request is enough: the agent asks for missing context, constructs the workflow and shares its canvas. You can request **split** or **desktop** in the chat; both show the same run. After a human handoff, ask the chat to continue. Hyperion does not wake an idle conversation automatically.

**Direct downloads:** [macOS · Apple Silicon · 2026.12.10.0435](https://github.com/0vas/hyperion/releases/download/v2026.12.10.0435/Hyperion-2026.12.10.0435-mac-arm64.dmg) · [Windows · x64 · 2026.12.10.0435](https://github.com/0vas/hyperion/releases/download/v2026.12.10.0435/Hyperion-2026.12.10.0435-win-x64.exe).

This Beta gives the public Landscape a clearer visual story: chat begins with the real request, Hyperion makes the route visible, the person decides on the canvas, and the same workflow can resume with its recorded context. The illustrations are static; decision semantics are unchanged.

The published macOS and Windows installers are **2026.12.10.0435 UTC · Beta**. Their Desktop chat bubble works beside the canvas with **Codex, Claude Code, Cursor Agent and Antigravity** through ACP. Every actual Chat request receives instructions to use a Hyperion workflow: without a selected workflow, the harness is instructed to create one with the original text in `plan.request` before a substantive response; with one selected, it is instructed to read current state and continue eligible work or propose an explicit revision. These are best-effort instructions, not a guarantee of model compliance or an execution gate. Codex/Claude use packaged adapters; Cursor/Antigravity use their installed native ACP CLI. A provider-reported failed create receipt is shown as verified only after an authenticated Hyperion readback matches its exact workflow ID, title, request, lineage, and active ACP context; model prose or a UUID alone never proves success, and reconciliation never retries creation. Published asset sizes and SHA-256 digests are available with the release. Authenticated Claude chat remains unverified. See the [release notes](https://github.com/0vas/hyperion/releases/tag/v2026.12.10.0435), [ADR 0038](docs/decisions/0038-desktop-local-multiharness.md), and [ADR 0039](docs/decisions/0039-beta-release-channel.md) for evidence and limits. The macOS installer is signed with Developer ID and notarized by Apple. Windows remains unsigned. This is a manual bridge for **2026.12.07.2144**: its updater cannot install this bundle because its strict five-minute signature timeout expires first. Download and install this DMG once without deleting `~/Library/Application Support/Hyperion`; later builds allow fifteen minutes, show **Verifying signature and integrity…**, and remain fail-closed. This Beta also includes the visual Start anchor for simple graphs, reviewed Desktop continuation drafts, and provider marks with neutral contrast surfaces; availability remains only the readable status. The continuation textarea now keeps entered text, placeholder, hover, focus, and disabled states legible over its light surface in either theme. Human workflow decisions stay on the canvas; durable transcript recovery is not claimed. A pending ACP permission can still exceed the 180-second orphan lease.

The Desktop local-AI choice is a compact dropdown: its trigger keeps the selected provider's locally bundled SVG mark, name, and a small availability indicator; the menu carries the readable state for every provider. The marks identify providers without a runtime network request and do not imply endorsement. **Available locally** means only that Desktop resolved a usable absolute executable; it never means signed in, MCP tools loaded, or a certified conversation. The selection cannot change while connecting, in a turn, or awaiting a provider permission; changing it while idle keeps the draft and replaces only the idle ACP session.

**[Download Hyperion Desktop — Beta](https://github.com/0vas/hyperion/releases/tag/v2026.12.10.0435)** · macOS Apple Silicon and Windows x64. The macOS installer is Developer ID signed and Apple-notarized; Windows has no publisher signature. Hyperion 2026.12.07.2144 must install this bridge manually once; its updater cannot reach it before the old five-minute signature limit.

A stable channel release remains pending. New Desktop builds target **macOS Apple Silicon (arm64)** and **Windows x64** only. Both native jobs in the [Desktop installers workflow](https://github.com/0vas/hyperion/actions/workflows/desktop.yml) must pass before their tested installers can be published. Intel Mac builds are no longer produced; historical release assets remain available. Source versions may be newer than the published installers linked above. Protocol tests do not replace native conversation testing in every AI client.

[Setup and troubleshooting](docs/conexion.md) · [User manual](docs/manual-uso.md) · [Desktop build details](desktop/README.md)

### Alternative for an agent with local shell access

From a prepared checkout, `npm run hyperion -- install` installs the portable skill. Reload skills or open a new agent session. A compiled archive can also be installed with `npm install --global ./hyperion-workflows-2026.10.12-build.398.tgz`, followed by `hyperion install`; this alternative needs Node.js 22.13+. The archive is built with `npm pack` and is not published to npm.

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

Each agent step can expose generated files and links in **Artifacts**, with authenticated downloads and inert previews (HTML/SVG in a sandboxed `iframe` with Preview/Source; not malware scanning). The **2026.11.20.1708 UTC · Preview** includes the Desktop-only local chat bubble for Codex, Claude Code, Cursor Agent and Antigravity through ACP. Its first real message receives Hyperion operating boundaries; the canvas remains the exclusive place for human controls. A completed-run draft can be opened in that local composer, but the human still reviews and presses Send; it never auto-sends, wakes a closed chat or creates a child workflow on its own. It does not provide arbitrary shell access, automatic resume, durable transcript recovery, Gemini/ChatGPT support, or authenticated-Claude certification. See [the usage guide](docs/manual-uso.md) and [integration examples](docs/integration.md).
