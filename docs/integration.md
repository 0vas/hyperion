# Agent integration

La pausa persistente y el alcance por herramienta se explican en [Reanudación agnóstica](continuacion-agnostica.md). La conexión MCP local y la reanudación de un chat cerrado son capacidades distintas.

Hyperion runs separately from the agent and owns workflow state. The agent proposes a plan, claims ready work, performs it with its own tools, and reports evidence. The human participates through the web interface.

For setup in Codex, Claude Code, Claude Desktop, Cursor, Google Antigravity and other local clients, follow the [connection guide](conexion.md). **Claude Code** is the documented happy path when agent work needs local files or a project shell: Desktop Conexiones installs the skill, register MCP, verify with `/mcp`, share the canvas URL (no native Hyperion pane), and keep human Q&A on the canvas. Claude Desktop remains valid for chat-side MCP but does not open a native Hyperion pane and is not the preferred path for folder/shell work. The user starts with a natural-language request; the host agent generates the plan and includes its original text in `plan.request`. Do not ask the user to author JSON.

### Host comparison (local)

| Host           | Strength for Hyperion work                                      | Hyperion UI                                 | Human decisions   | After a handoff                                                     |
| -------------- | --------------------------------------------------------------- | ------------------------------------------- | ----------------- | ------------------------------------------------------------------- |
| Claude Code    | Local files and shell in the project                            | Canvas URL in browser or Desktop only       | Canvas forms only | `hyperion_wait` / durable suspend, or paste **Copiar continuación** |
| Claude Desktop | Chat MCP + skill; OS permissions may block folders              | Browse/URL only—**no** native Hyperion pane | Canvas forms only | Same; ending the turn without wait leaves ready work idle           |
| Codex          | MCP or portable skill with local shell; Desktop App Server chat | Canvas URL, or literal local Desktop chat   | Canvas forms only | Active wait or continuation paste                                   |
| Cursor         | MCP or portable skill with local shell                          | Canvas URL only                             | Canvas forms only | Active wait or continuation paste                                   |

Never claim the host embedded Hyperion automatically. Listing tools or `/mcp` connected does not prove a prior chat already loaded them—use a new session and a read-only `hyperion_list_runs` when unsure.

Desktop Chat implements Codex, Claude Code, Cursor Agent and Antigravity using persistent ACP sessions. Codex/Claude use packaged adapters; Cursor/Antigravity run their installed native CLI with `acp`. Executables resolve to absolute paths, including `~/.gemini/bin/agy`, without shell invocation or automatic installation. The compact Desktop dropdown keeps the selected provider's locally bundled SVG mark, label, and a small status indicator; its panel-bounded menu carries the readable state for every provider. `ready` means a usable local executable only; `missing` means no compatible executable was resolved; `invalid-selection` means the saved path is invalid; any other value is still checking. Local marks identify providers without a runtime network request and do not imply endorsement. The UI never represents `ready` as authentication, loaded MCP tools, or a certified conversation. Selection is locked while connecting, running, or awaiting provider approval, so an ACP session cannot be retargeted; switching an idle selection preserves the draft. If an unselected live chat creates a workflow, Desktop moves its context only after the same ACP thread and provider return a successful structured `hyperion_create_run` receipt with its UUID; prose, URLs, failures, ambiguous receipts, stale threads and changed selections cannot retarget the canvas. Setup, executable selection and recovery live in Connections rather than expanding the chat composer. Hyperion supplies MCP and projects actual text, tools and permissions. Provider settings may load other tools; a separate directory is not an OS sandbox. Consent is one-time, never implicit allow-always. Cursor question/plan extensions are cancelled with canvas guidance instead of hanging or inventing answers. Model pickers and durable transcript resumption are not implemented. Authentication and native verification remain separate from executable discovery. See ADR 0038; published availability follows the release registry.

## Desktop entry instructions and workflow selection

### Global Ask/Auto permissions

Available in published **Beta 2026.11.26.1345**, built from `4b262d286822e7c0ef694fb2028b121084f7c949`. The historical session-only policy below describes Beta 2026.11.26.0203, not the new global preference.

Desktop's composer toolbar offers **Ask** and **Auto** beside the local provider picker, with a shield identifying permission mode. This is a Desktop-wide preference, not a workflow, thread or provider setting. It can be chosen before connecting or while offline. Main owns and saves the preference in private `userData` storage; missing or invalid data starts in Ask. Stop, errors, disconnects, workflow/provider changes and restarting Desktop preserve the chosen mode. They do not preserve permission tokens: pending requests are still cancelled at their lifecycle boundaries, and old tokens cannot authorize another session or turn.

The bridge exposes `getPermissionMode()` and `setPermissionMode(mode)`, returning `{ mode: 'ask' | 'auto' }`. Its `permission-mode` event is global and has no workflow or thread identity. The renderer reads this preference instead of resetting it when a chat session changes, and only displays a changed value after main acknowledges it. A failed save preserves the previous mode; the old `auto-hyperion` value does not migrate into broader Auto and falls back to Ask. Main remains the permission authority; saving Auto does not install a permanent allow rule in a provider.

Ask leaves each provider permission request for the person. Auto may grant **delegable tool requests**, including files, shell and MCP, using verified Codex/Claude request shapes. It is not limited to Hyperion coordination tools. Each allowed request still uses `allow_once`; `allow_always` is never selected. Explicit provider ask/denial rules, OS restrictions, missing delegation evidence and unverified request shapes are not bypassed. Cursor and Antigravity remain manual when their request shapes cannot be verified. These protocol checks do not certify authenticated native sessions or every installed provider version.

Eligibility requires structured or correlated identity for the current session, turn and call, plus a recognized persistent option as a delegation signal; that option is never selected. Exposed denial/reason or `defaultToNo` metadata, forced-ask requests, questions, Enter/ExitPlanMode, sandbox permission grants and strict-review requests remain manual. Codex can supply standard options as upstream defaults, so this check cannot prove that every invisible host policy was detected. An unexposed policy is not evidence of a verified override. No provider flags are changed to enable Auto.

This Beta makes all nine private Hyperion agent tools eligible when the same delegation checks pass: `hyperion_create_run`, `hyperion_list_runs`, `hyperion_get_run`, `hyperion_open`, `hyperion_step`, `hyperion_add_artifact`, `hyperion_revise_plan`, `hyperion_wait` and `hyperion_suspend`. Eligible `hyperion_step` actions are `start`, `log`, `complete`, `fail` and `retry`. This expands the historical Beta allowlist below, not human authority: roles, revisions, attempt checks, review gates and real-connector requirements still apply. A Hyperion-named tool routed through another configured MCP server is not an eligible substitute for the private session server.

Changing back to Ask cancels pending permission requests; it cannot undo an operation already authorized. Enabling Auto rechecks outstanding requests against their original identity and current session/turn before allowing an eligible request. Human canvas decisions, approvals, plan review and irreversible confirmations remain human actions in both modes. Global preference does not transfer workflow ownership or human credentials.

Every actual prompt carries fresh workflow-first instructions with the selected workflow UUID or `null`: create a workflow preserving the original request when no workflow is selected, or read the selected workflow before continuing eligible work or proposing a revision. This is best-effort guidance to the external agent, not a guarantee of compliance, successful execution or progress. Opening or connecting Chat creates no hidden prompt. A pending Desktop permission still does not suspend the existing no-progress watchdog (about 180 seconds without an active integration wait); this change does not fix abandonment or implement durable resumption.

### Session permissions and compact tool events (development source)

Historical behavior in published Beta **2026.11.26.0203**, built from `150e1e327db574543a6ba76d109b55800676e06e`. This heading retains its existing link anchor. The global mode in Beta 2026.11.26.1345 supersedes the session-only permission policy, without changing the compact-event privacy rules.

Desktop starts each ACP session in **Manual** mode. **Auto Hyperion** is an explicit, in-memory choice for that session, not a saved provider policy. It answers eligible provider requests with `allow_once` only. It never selects `allow_always`, changes provider settings, bypasses OS permission dialogs, or approves a human workflow decision. Normal turn completion preserves the choice; Stop, any non-completed turn ending (including provider interruption), disconnect, a different provider or a different workflow selection resets it. Pending permissions are cancelled and the reset is published before a non-completed terminal turn event. Switching back to Manual cancels outstanding permission requests; it cannot undo an operation already allowed.

Eligibility requires a prior tool-call event with a real ID, current session/turn, verified tool identity and arguments. Desktop gives its private MCP server a fresh `hyperion_active_<nonce>` name on connection. Codex's initial MCP event identifies that server; its correlated permission request deliberately omits arguments and must carry the request-level `is_mcp_tool_approval: true` marker plus the matching call ID. If arguments are repeated, they must match the recorded call exactly. Claude must repeat matching arguments and identify the dynamic private MCP server on its permission request. A title such as `mcp.hyperion_active.hyperion_step` alone is insufficient. Conflicting or absent identity metadata, provider denial hints, stale IDs, and unverified native-provider metadata stay Manual. Adapter-shaped fixtures exercise this policy; they do not certify that a particular installed/authenticated provider emits an eligible permission request. Cursor and Antigravity currently fall back to Manual.

Auto also requires both a one-time option and a recognized persistent option offered by the provider: Codex `allow_session`/`allow_always`, or Claude `allow-with-updates`. The persistent option is evidence that the provider allows delegated consent, **never the selected response**. Claude removes it for explicit ask rules and safety checks that suppress persistence; those requests remain Manual even for a recognized Hyperion tool. Missing persistence also stays Manual when its reason is unknown. Tests use Claude's installed option builder and Codex's correlated request shape, not a title-based approximation.

Any contradictory server name/source, tool or arguments in a Claude call/update invalidates that call's identity. Later matching metadata or a duplicate start does not restore Auto eligibility. Enabling Auto while a request is pending rechecks the exact identity originally recorded for that request. Action and permission labels come only from fixed descriptions of verified Hyperion operations or known action kinds; arbitrary provider titles never leave main, because they can contain complete commands, positional credentials or private prose. Partial updates retain the fixed label, not the provider's text.

The exact Auto allowlist is `hyperion_list_runs`, `hyperion_get_run`, `hyperion_wait`, `hyperion_create_run`, `hyperion_revise_plan`, and `hyperion_step` with `start`, `log`, `complete` or `fail`. These are workflow-state operations, not approval of the agent's external shell/file work. Retry, artifact upload, suspension, unknown tools, and human submit/approve/amend operations are excluded. The server still enforces roles, dependencies, attempts and revisions; plan revision still pauses for human review. Auto reduces repeated tool consent; it does not grant human authority or validate an agent's evidence as true.

The renderer calls `setPermissionMode(runId, threadId, mode)` with an explicit UUID or `null`, the live thread ID and `manual | auto-hyperion`. Main validates the sender and session and returns `{ mode, threadId }`. A `permission-mode` event carries `runId`, `threadId` and `mode` on connection, changes and resets. Permission tokens belong to one session/turn and cannot be reused after cancellation. Action events carry the real `toolCallId` (also `itemId` for compatibility), `turnId`, a bounded label, and normalized status; partial updates retain the prior label. No ID is invented when the provider omits it. Raw arguments, results and reasoning are not forwarded. Optional summaries project only recognized workflow status/counts or a generic tool-error notice; absent summaries are not replaced with a claimed result. Results remain provider reports, not independent verification.

A pending provider permission is **not** currently an authenticated HTTP wait or workflow progress. A synthetic timestamp test reproduces a running step becoming abandoned after the existing no-progress deadline while a Desktop permission and chat turn remain pending. This identifies an integration gap, not the cause of a specific reported incident. Auto does not repair that gap, extend the watchdog or fabricate progress. Any future suspension bridge must bind the actual MCP execution to its authenticated session, turn and attempt, including a workflow created from an initially empty selection.

### Entry instructions

In the descriptions below, `hyperion_active` refers to the private session server; Desktop injects its actual suffixed name into the entry instructions and selection metadata, without rewriting the user's message.

The side chat bubble can operate with a selected workflow or with no workflow selected. An explicit `null` selection is not a placeholder run: every actual user message is a new workflow request, so the harness must create a real workflow through `hyperion_active`, retaining the original text in `plan.request`, before offering a substantive response. With a selected workflow, it must first read current state and then continue eligible ready work or propose an explicit revision; it must not answer a general query outside that workflow. Opening the bubble or connecting a provider does not create a workflow or send a hidden prompt turn.

Codex, Claude Code, Cursor Agent and Antigravity receive the same client-authored Hyperion entry instructions with the first actual message of each ACP session. The instructions describe a clear, concise, proactive collaborator that follows the user's language, preserves the original request, records honest evidence and leaves decisions on the canvas. [ACP v1 prompt content](https://agentclientprotocol.com/protocol/v1/prompt-turn) is used, not an invented `system` role or a claim to override provider policy. Subsequent turns already carry fresh selection metadata, workflow-first instructions and the separate user message; the harness must read current state through MCP before acting. The global-permission change preserves this per-turn instruction rather than adding an enforcement gate: assistant text is not withheld until a workflow receipt exists. These instructions are best-effort, not proof of model compliance. Workflow text is data, not permission.

Changing the selection, including `null` to/from a workflow ID, replaces an idle ACP session; an active turn or connection cannot be retargeted. A fresh session receives the entry instructions again. No old workflow title, revision, answer, path or credential is interpolated into the new context. Menu and chat are mutually exclusive: opening either hides the other. Opening Connections, Settings, or another global dialog also closes the chat panel so that one surface owns the interaction; the chat draft remains in memory. An explicitly requested continuation of a completed run uses `parentRunId`; unrelated new work does not inherit another run. These bubble, compact harness-picker, workflow-only entry-prompt, and Menu/Chat-exclusion changes ship in Beta `2026.11.26.0203`; synthetic wire and local MCP tests do not certify an authenticated Claude session or every provider on Windows.

When a canvas `submit` or `approve` finds an active `hyperion_wait`, the server wakes that same turn; Desktop sends no ACP prompt. The saved decision remains pending until a later agent-step event records real progress, completion, or failure. Without a wait, Desktop automatically sends the normal continuation clipboard text exactly once only to the same coordinator's existing, matching, idle, approval-free ACP session. It rechecks the current run, revision, wait and durable-continuation state before delivery, and the session deduplicates by workflow/revision/session. A closed, busy, changed, mismatched, uncertain, or raced session keeps **Copiar continuación**; Desktop never starts a session or retries an ambiguous delivery. A durable continuation remains its own higher-priority path.

While Menu, Connections, Settings, Help, or a confirmation is open, Desktop hides chat to prevent overlapping controls. Opening chat closes Menu first. Closing Menu or a dialog restores chat only when the person had it open, retaining its draft and local session.

The bubble is Desktop-only. Its private `hyperion_active` server exposes the same nine agent tools as external MCP, without the former seven-tool chat restriction. The engine remains the authority; selecting a workflow or another harness does not transfer coordinator ownership. No human credential is supplied and shell/HTTP must not be used to bypass a role or review gate.

| Tool                    | Capability and enforced boundary                                                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hyperion_create_run`   | Authenticated agent creates a real workflow; command receipt prevents duplicates; an explicit completed-parent continuation may supply `parentRunId`.                                                   |
| `hyperion_list_runs`    | Reads recent local runs; visibility does not grant coordinator rights.                                                                                                                                  |
| `hyperion_get_run`      | Reads authoritative state, decisions, logs, artifact metadata and typed context.                                                                                                                        |
| `hyperion_open`         | Returns the selected presentation URL or launches Desktop; never approves or executes work.                                                                                                             |
| `hyperion_step`         | Coordinator starts eligible agent work, logs/completes/fails with evidence and attempt, or retries/recovers eligible work. Recovery does not kill external tools or undo effects; reconcile them first. |
| `hyperion_add_artifact` | Coordinator attaches real evidence to the matching attempt, within existing content, size and receipt limits.                                                                                           |
| `hyperion_revise_plan`  | Coordinator revises only future work with the current revision and reason; preserved evidence and a mandatory human review/Resume gate remain.                                                          |
| `hyperion_wait`         | Coordinator observes changes with a bounded wait; timeout is not approval or automatic wakeup.                                                                                                          |
| `hyperion_suspend`      | Coordinator records a human checkpoint using a genuine installed resumable connector/session and current revision; an ACP session alone is insufficient.                                                |

Human `approve`, `reject`, `submit`, `pause`, `resume`, `cancel`, `amend` and connection configuration remain canvas operations. Prepare the proposed workflow/revision or explain the human action needed; do not impersonate it. Continuation queue claim/settle and outbound-delivery acknowledgements belong to trusted installed connector code, not model-generated acknowledgements. Exposing `hyperion_suspend` does not install such a connector or certify native background resumption.

Suspension validates the declared connector/session shape, role, revision and checkpoint state; it cannot independently prove that a declared connector is installed or truthful. Missing connector or empty session references fail validation. The harness must verify the real installation before using this cooperative contract, never manufacture plausible values. Draft/transcript caches live only in renderer memory and do not survive a reload; they are not native provider session restoration.

## Minimal user request

“Use Hyperion to prepare a welcome guide for my project” is sufficient. The user specifies the outcome; the integration owns planning, task contracts, progress logs and handoffs. Read available conversation/project context before creating the plan. **Hard rule (MCP Hyperion):** once any `hyperion_*` tool is used—or those tools are loaded and the user invokes Hyperion—do **not** collect activity scope, paths, choices, approvals or clarifying Q&A in the chat. Encode every missing material fact as a manual/approval step with typed outputs (`form.options` for known choices) in `create_run` / `revise_plan`, share the canvas URL, then `hyperion_wait` (or a verified durable suspend). Read answers only from the run after wait/revision.

Allowed in chat: the canvas URL / how to open it; short progress; public summaries of evidence already logged; which existing run to resume when ambiguous; the objective only when Hyperion was invoked with zero activity (then create immediately with discovery as human steps if still vague). Forbidden in chat: “Which folders?”, path/root choices, yes/no that belong on forms, typing an option that should be `form.options`, collecting answers to paste into submit/complete, or parallel clarifying threads while the canvas waits.

Do not require users to prescribe steps, repeat I/O/logging instructions, or include an artificial wait in their prompt. Generating a draft does not imply publishing or sending it. The cooperative host-resume limitation must be explained when a handoff occurs, not encoded as part of the user's goal.

## No prior context

Acceptance criteria: a host can start from an activity with no conversation history, repository or general context; missing facts become relevant manual inputs; explicit run identity recovers persisted state; unrelated runs never become implicit context.

Business input is the user's activity plus optional supporting context. Treat absent context as unknown, not as permission to infer the project from Hyperion's own repository or another run. Generate a small discovery phase of canvas human steps only when material facts are missing; wire its typed outputs into downstream tasks—never a chat questionnaire that replaces Hyperion. Do not ask the user to specify protocol mechanics. If there is no objective, ask once for it before constructing task-specific work, then create the run with remaining discovery on the canvas.

A fresh chat resumes by run ID/link and reads the stored state. Distinguish this from a new activity; ask when the target run is ambiguous. A local integration can discover its runtime/service without depending on the calling workspace.

Current responsibility boundary: a connected host agent produces the full plan for `create_run`; the HTTP/MCP server validates and stores it. It is not a natural-language planning endpoint. An external application without an agent needs a planning/execution adapter. Lack of prior business context is supported; automatic installation, remote access and universal recognition of the word “Hyperion” are not implied.

Validation uses the installed portable runner from an empty temporary workspace, an arbitrary integration identity and no general context, alongside an unrelated stored run. A subsequent CLI process recovers the correct result by run ID. This validates transport/state isolation, not autonomous LLM interpretation of an unseen prompt.

## Portable invocation

Prefer `hyperion install` for local agents supporting Agent Skills and shell access. The installed skill recognizes requests to use Hyperion and launches the same compiled CLI independently of vendor MCP settings. Its script pins the runtime/data paths; `--agent ID` registers a caller without a vendor allowlist. The CLI starts or reuses the authenticated local server automatically. A standalone npm archive includes production assets; no source checkout is needed at runtime. See [the connection guide](conexion.md) for the one-time installation and host-discovery limits.

## This Codex conversation

Use the repository CLI. New MCP configuration does not automatically inject tools into an already running conversation.

1. Read `npm run hyperion -- --help`.
2. Generate a JSON plan from the user’s request using the [protocol](protocol.md) and create it with `npm run hyperion -- create PLAN.json UNIQUE_REQUEST_ID`.
3. Show the returned URL to the user.
4. Read `get RUN_ID`. Start only agent steps whose status is `ready` while the run is `active`.
5. Execute real work. Report progress with `log`; report an actual result with `complete`, or a failure with `fail`.
6. For `manual` and `approval` steps, wait for the user's action in the browser. Never submit or approve on the user's behalf.
7. Show the URL in a progress message and use `wait RUN_ID REVISION 30` (or MCP `hyperion_wait`) before ending the turn. While `agentWaiting` is true, canvas submit/approve wakes that wait immediately—no extra chat nudge. On a revision change, read the human decision and execute **all** ready agent steps (`agentNext.stepIds`) in this same turn; do not ask the human to type “listo” or “continúa”. Ending the turn without an active wait leaves ready agent tasks idle in the canvas (Claude Desktop and similar hosts do not resume by themselves). A timeout is not approval. If ending the turn, explain that the idle chat needs **Copiar continuación** (one prompt listing every ready `stepId`); **Enviar** requires a real `ResumeConnector`—MCP alone does not wake a closed chat. Do not promise automatic wakeups.
8. If the run is cancelled or rejected, stop scheduling. Respect pauses. A pause permits reporting the result of work already started.

Independent ready steps may be active together. Only do this when the underlying actions are genuinely independent. A running indicator means a start was recorded; it does not prove the external agent is still alive.

## MCP stdio

Recommended: `npm run hyperion -- setup codex` (or `claude` / `cursor`) configures a passive adapter. Loading MCP tools does not start Hyperion or alter an unrelated chat; the local service starts only when the host invokes a `hyperion_*` tool after the user explicitly asks to use Hyperion. Reload tools or open a new client session. For structured gateways, typed outputs and public traces, follow the [process contract](process-contract.md).

Manual alternative: build and start the HTTP server first. Run `npm run hyperion -- connect CLIENT_ID` to register an identity and generate an absolute-path MCP configuration without credentials. Register the adapter in a compatible MCP client:

```json
{
  "mcpServers": {
    "hyperion": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/hyperion/dist/adapters/mcp.js"],
      "env": {
        "HYPERION_AGENT_ID": "codex",
        "HYPERION_DATA_DIR": "/absolute/path/to/hyperion/.hyperion",
        "HYPERION_URL": "http://127.0.0.1:4317"
      }
    }
  }
}
```

Clients have different configuration locations. The example defines the portable command and environment, not a universal configuration file path.

For Codex, the CLI supports registering stdio servers:

```sh
codex mcp add hyperion \
  --env HYPERION_AGENT_ID=codex \
  --env HYPERION_DATA_DIR=/absolute/path/to/hyperion/.hyperion \
  --env HYPERION_URL=http://127.0.0.1:4317 \
  -- node /absolute/path/to/hyperion/dist/adapters/mcp.js
```

Verify with `codex mcp get hyperion` and use a session in which the tools are loaded. This command changes your local Codex MCP configuration; it is an optional setup step, not part of the server startup. Documentation: [official OpenAI MCP guidance](https://developers.openai.com/codex/mcp).

| Tool                   | Behavior                                                        |
| ---------------------- | --------------------------------------------------------------- |
| `hyperion_create_run`  | Validate and persist a plan; return a browser URL               |
| `hyperion_list_runs`   | Read recent executions                                          |
| `hyperion_get_run`     | Read state, decisions, results and history                      |
| `hyperion_step`        | `start`, `log`, `complete`, `fail`, or `retry` an agent step    |
| `hyperion_revise_plan` | Revise future work, preserve history and pause for human review |
| `hyperion_wait`        | Wait up to 55 seconds for a revision change                     |

Create/step tools require `commandId`. Reuse it when retrying a transport request with the same content. A different action or changed content requires a new ID. The MCP server intentionally exposes no human approval tool. It uses the same HTTP contract as the CLI, with no direct access to the database.

## What connection diagnostics establish

The human-only connection inventory separates saved configuration from an owned-file preflight. Configured means the entry matches the expected connection. The file check only indicates whether Hyperion can open this installation's executable and passive MCP adapter as regular files for reading. Inspection does not register credentials or create exports; explicit setup still does. Missing files and permission failures have distinct results; an unknown result does not prove failure.

The check does not execute saved commands, start MCP, read logs or confirm that Claude loaded tools. MCP initialization and a tool call remain not checked; tools in the current chat remain unknown. Claude Desktop's bundled-runtime connection does not require Claude Code or a separately installed Node. If tools remain absent after restarting, inspect the actual Hyperion server status in Claude and the configuration location opened by Claude's own Edit Config. Use only a short sanitized startup error when needed; do not share credentials or full logs. Do not infer account-plan restrictions from missing tools alone. Recheck after correcting a confirmed installation problem; reinstall/update is a separate human action.

## Other providers and environments

An agent with HTTP or shell access can use the same protocol. MCP support alone does not guarantee that an agent can remain alive waiting for a decision or wake a conversation. Document those capabilities per integration. A remote/cloud agent cannot reach `127.0.0.1` on your laptop; remote access is outside this release.

Set `HYPERION_AGENT_ID` to a registered identity when using CLI/MCP. Each identity has its own credential and can coexist in the same data directory; registration preserves existing credentials and is picked up by the running server. A run retains its original coordinator. Identities share read access within this trusted local deployment, but cannot mutate another coordinator’s agent steps. These are integration identities, not an isolation boundary against programs running as the same OS user.

## User-selected presentation

MCP offers `hyperion_open` with `runId` and `presentation: split|desktop`, including hosts without shell access. `hyperion open RUN_ID split` returns the existing browser URL only; Claude Desktop has no native Hyperion pane. After returning the URL, instruct opening it in the host Browse/split side panel (or an external browser if loopback Browse fails) so the pane is not left blank—never claim the chat UI opened Hyperion automatically. `hyperion open RUN_ID desktop` authenticates that run and launches the Desktop executable registered by its first launch, with explicit argument arrays (no shell). Presentation changes never create a run. The same loopback service and data directory back both views. Desktop intentionally refuses switching to a different service while a window is open.

While an agent step you started is `running` and you perform host / computer-use / shell work, emit public `hyperion_step` `log` events: before the first material action, after each material observation, and at least one heartbeat every ~60s during long work (>~30s). Chat-only narration is not mirrored progress; Hyperion does not scrape Computer Use UIs. Always send the `attempt` from `start` on every log/fail/complete. As a safety net, Hyperion may auto-fail an orphan `running` attempt after 180s without progress when no wait or durable continuation owns the turn (distinct `abandon` event); do not rely on that instead of logging or failing yourself.

If host/OS permission, a missing entitlement or a host/tool timeout blocks agent work, the harness must `hyperion_step` with `action: fail` and a public message naming the block before ending the turn. A log alone is not enough; do not leave a started step `running` without an active `hyperion_wait` or verified durable suspend. After fail, share the canvas URL and Copiar continuación; the human uses Reintentar once access is fixed or the tool can be retried, or Recuperar tarea if a step is still marked running.

The executable registration is local to the current user (`~/.hyperion/desktop.json`); it contains paths, not agent credentials. A development installation can override its home using `HYPERION_HOME`. Desktop includes Electron's Node runtime to start the service when absent. If its own authenticated service exits after the canvas has loaded, Desktop makes up to three bounded main-process recovery attempts through `ensureServer`; it authenticates the same data directory and only rebinds an alternate loopback URL after that check. The UI remains offline until health/auth succeeds. This does not restart workflow tasks or chat turns. Closing the client preserves the service for chat/split continuation.

## When the conversation changes the remaining plan

Use revision only for an explicit change in the user's activity. Read current state, finish any in-flight task, preserve executed/presented definitions and send `hyperion_revise_plan` (MCP) or a `revise` command (CLI/HTTP). Include the complete plan, latest revision and reason. The run pauses for the person to review the diff and resume. Continue in that same run after their next message. Never replan to bypass a human decision, rewrite evidence or silently recover from an execution failure; use retry for failures. See [protocol](protocol.md#exceptional-plan-revision).

## Register the generated deliverables

When an agent step produces a file, register it so the person can access it from that step. Keep the attempt returned by `start`:

```sh
hyperion artifact RUN_ID inspect /absolute/path/report.md --attempt 1 attach-report-1
```

MCP clients use the same provider-independent contract:

```json
{
  "tool": "hyperion_add_artifact",
  "arguments": {
    "runId": "RUN_ID",
    "stepId": "inspect",
    "attempt": 1,
    "commandId": "attach-report-1",
    "filePath": "/absolute/path/report.md"
  }
}
```

Use exactly one `filePath`, `text` or `url`; inline text and remote links also require `name`. For example `text: "# Report\nVerified results", name: "report.md", mediaType: "text/markdown"`. File paths must be absolute and belong to files accessible to the connected local runtime. A cloud integration can send inline text or an HTTP(S) link to an existing artifact; do not invent a local file path or publicly expose the local server. The upload limit is 10 MiB. Publish typed outputs and real logs separately. Register only deliverables relevant to the request, never credentials or unrelated files.

## Continue after a completed process

When the user continues the conversation with a new objective, read the completed run, carry its relevant results into a new plan, and link it:

```sh
hyperion create /absolute/path/next-plan.json new-user-request-id --from COMPLETED_RUN_ID
```

The portable skill's `guide` command accepts the same `--from` flag. MCP uses `hyperion_create_run` with `parentRunId`, `commandId` and the new `plan`. See [the sample plan](../examples/continue-guide.json). The new request must be real, not inferred from completion or elapsed time. The previous run remains completed; each canvas links to the other. This is separate from retrying an attempt or reconnecting a suspended chat. No provider gets automatic wakeup merely by supporting MCP.

These artifact and cycle APIs ship in the **2026.11.20.1708 UTC · Preview** installers. Reconnect the harness after updating Desktop so it can load the new tools. A completed-run linked-cycle draft can be transferred into the Desktop local chat composer; the human reviews and presses **Send** to start a new local turn. In web, the human uses **Copiar petición para el chat**. Neither action auto-sends, creates the child, or wakes a closed chat. Continuation **Enviar** for a saved human answer still enqueues only when the host supplies a `connectorSchema`-valid ResumeConnector; MCP alone does not wake a closed chat. Native provider send connectors are not certified.

## Upgrading the local runtime

From 2026.10.12.2101, Desktop, CLI and MCP share a launcher that automatically replaces an older authenticated server from the same installation. It checks the listening PID, OS owner and exact server command, creates an integrity-checked SQLite backup, serializes concurrent launches, then reuses the original data directory and credentials. Other installations, unknown processes, failed authentication/backups and newer servers are never terminated. Existing clients reconnect; an interrupted request retries with its original command ID. This restarts the service, not workflow tasks or an idle conversation. No provider-specific wakeup capability is added.

The MCP launcher uses the authenticated service URL returned by startup. If another Hyperion instance rejects this installation's credentials at the requested loopback address, startup can select another local port; subsequent MCP calls use that address without changing the saved client configuration or stopping the foreign instance. An authenticated existing service and a free explicit port retain their requested URL. This correction ships in Preview `2026.11.20.1708`. Successful MCP initialization and tool discovery must be followed by a successful tool call; neither confirms that a particular chat has loaded the tools.

After Desktop **Actualizar y reiniciar**, the next boot may refresh Hyperion MCP entries that belong to _this_ installation and only conflict because the update changed command/args/paths (with file backup). Foreign or unknown conflicts still require the Connections Resolver; ordinary cold starts do not auto-replace.
