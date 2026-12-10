# Use the canvas

## Chat beside the canvas

The Hyperion Desktop bubble opens a nonmodal side panel beside the workflow without replacing it with another screen. You can also request a new workflow from Home. Closing the panel with its button or Escape does not stop the turn; use **Stop** to request that. Opening Connections, Settings, or another global dialog closes the panel so controls never overlap; the draft is retained. Context selection does not change automatically when navigating the canvas and cannot retarget an active turn or pending permission. The compact local-AI picker keeps the selected provider's local SVG mark and name; its menu shows whether each executable is usable, missing, or needs setup. That state does not certify authentication. All four harnesses receive shared Hyperion entry instructions and updated selection context; opening the bubble alone does not create work. Changing the selection starts another provider session; restoring a visible transcript does not restore its native memory. The coordinator agent can create, execute, record evidence, recover tasks and propose revisions; it checks external effects before repeating work. A revision pauses the workflow until the person reviews and resumes it. Forms and approvals remain on the canvas; the bubble is not available in the web version. This feature ships in Beta `2026.11.26.0203`; see the [integration guide](./integraciones.md#desktop-side-chat) for session, permission and validation limits.

While Connections, Settings, Help, or a confirmation is open, chat hides and returns only if the person had it open; its draft and local session remain intact. After a decision is saved, an active `hyperion_wait` from the same coordinator receives it in its own turn, without another prompt. Without a wait, Desktop automatically sends a continuation only to an already-live, matching, idle, approval-free local session; otherwise use **Copy continuation**. The answer remains pending until later real evidence.

In published Beta 2026.11.26.0203, tool calls are grouped under **Activity**, collapsed by default and expandable with the keyboard. Updates with the same call ID share one row; events without an ID stay separate. A verified final success shows a green textual check; a real final failure shows a red textual cross, with its evidence available when expanded. Only an explicit prior call-ID relation can mark a failure as recovered: matching labels are not merged. Agent replies retain their content, and failures or unconfirmed results stay visible outside the disclosure. **Turn in progress** only means the provider has an open turn: it does not certify execution or success of a canvas task. **Waiting for permission** identifies a pending authorization, and resolved permission history stays collapsed. This presentation ships in that Beta; older installers may not include it.

The chat carries the goal, short progress and continuation when needed. Scope, paths and decisions live in canvas forms—not in a parallel chat questionnaire.

In that build, **Provider permissions** offers **Ask** (the default) or **Auto Hyperion (this session)** once connected. Auto allows only verified coordination calls, once per call; it does not grant shell, file access, unknown tools, or canvas decisions, and provider policy still applies. Requests outside its scope remain visible. Open **Permission scope** to review the limit. Returning to Ask revokes Auto and cancels pending requests; stopping, failure, disconnection, or a context/provider change also resets the mode. It is not persisted across sessions, and older Desktop bridges without support do not show the selector. Auto does not itself prevent a canvas task from being abandoned for lack of progress.

### Global Ask/Auto: Beta 2026.11.26.1345

Provider questions, plan-mode changes and sandbox permission grants still require intervention. Hyperion respects the restrictions the provider exposes, but cannot certify internal policies the provider does not disclose.

Open the control to see both options and their explanations. Use the arrow keys or Home/End to move, Enter/Space to choose, and Escape to close and return focus to the control. Tab or an outside click also closes the menu.

Beta 2026.11.26.1345 places the provider picker and a shield-marked **Ask / Auto** control together in the composer toolbar. You can choose the mode before connecting or while offline. **Ask** is the default; **Auto** allows verified, delegable tool requests once, including Codex/Claude file, shell and MCP tools. It is not unrestricted permission: explicit provider ask/denial rules, OS permissions and human canvas decisions still apply. Requests without verifiable evidence—including as-yet unverified Cursor/Antigravity request shapes—remain manual. This does not certify authenticated native conversations.

The mode is saved for all of Desktop, not for one workflow or provider. It persists across stopping, errors, disconnects, context/provider changes and restarting Desktop. Missing or invalid preferences fall back to Ask; the old session-only Auto does not automatically migrate to this broader Auto. A failed save preserves the previous mode. Pending permissions are not saved or transferred: their tokens are cancelled at session/turn boundaries. Switching back to Ask cancels pending requests; it cannot undo actions already authorized. Auto never installs a permanent permission rule in the provider.

Every actual message reinforces that the agent should attempt the work through Hyperion: create a workflow from Home, or read and continue the selected workflow. These are best-effort instructions, not a guarantee of compliance or success. Opening Chat starts no work. A pending permission also does not suspend abandonment after about 180 seconds without progress or an active integration wait; that limitation remains unresolved.

::: tip Available since Beta 2026.11.26.1345
The persistent global selector ships in Beta **2026.11.26.1345**. Beta **2026.11.26.0203** retains the session-only mode described above; its installers were not replaced.
:::

<GuideLens kind="canvas" />

## Find your next task

Select a task in the top navigation and use **Enfocar tarea** (Focus task). **Seguir actividad** (Follow activity) keeps active work in view. Settings offer vertical or horizontal layouts and light or dark themes. Expand jobs to see their steps.

| Signal         | Meaning                                                                       |
| -------------- | ----------------------------------------------------------------------------- |
| Green start    | Process entry; in a simple dependency graph it is a visual anchor, not a step |
| Yellow gateway | Splits or joins paths                                                         |
| Red end        | Process closure; not necessarily an error                                     |
| Green task     | Completed                                                                     |
| Blue task      | Ready for the agent or running; read its status                               |
| Amber task     | Needs your input                                                              |
| Red task       | Failure or rejection                                                          |
| Gray path      | Pending or skipped, depending on its stroke                                   |

Paths reflect recorded progress. Animation does not prove that an agent is connected. Motion respects your system's reduced-motion preference.

## Answer what is needed

Published Beta **2026.12.10.0435** adds the green visual **Start** anchor before first tasks in simple dependencies. In Desktop, **Continue from here** opens local chat with the request and parent workflow prepared for review; it neither sends it nor creates a run. If a provider reports a creation as failed but includes a UUID, Desktop shows it as verified only after Hyperion confirms the same UUID, title, request, lineage, and ACP context; provider prose or a UUID alone do not prove success and creation is not retried. Its textarea now keeps entered text, placeholder, hover, focus, and disabled states legible in light and dark themes without changing that logic. Provider marks keep a readable base in light and dark themes; only the status dot and text express availability. It is also a one-time manual bridge from 2026.12.07.2144: that app cannot validate this bundle within its five-minute update limit. Once installed, later strict macOS checks can wait up to fifteen minutes and visibly name the verification phase. The Result decision card keeps less nested padding, a panel-sized heading and long options that stack when space is limited. Content and actions remain reachable by scrolling, including at native Electron 200% zoom. Which confirmations you must answer does not change.

Forms should ask a concrete question using dropdowns, Yes/No, numbers or text. No choice is approved by default. Expand help only when needed.

Selecting a step opens **Result** beside the canvas (≥960px: canvas ~60% / pane ~38%, 320–480px). Below 960px, a bottom sheet with **Back to canvas**. It prefers registered evidence: artifact, else typed outputs, else a public log summary; if nothing is registered yet, it says so without inventing progress. When the step is waiting for you, the form appears first. For a **gateway**, it resolves recorded routes to step titles: type and operation, activated routes, routes not taken when the snapshot distinguishes them, and a recorded output only when its value is safe for the summary; unavailable destinations and decisions without evidence are explicit. Keys and technical data remain available in **I/O** and **Logs**, never in the summary. **Details**, **I/O**, **Logs** and step **Activity** stay secondary in the same pane (run-level Activity remains in the menu). Escape or an empty canvas closes Result and returns focus to the node. Connections and Settings remain modal dialogs.

If you already saved a typed manual step and the run is still active, open the step in **Result** and use **Corregir respuesta** (Correct answer). Edit the values, enter the **Motivo de la corrección** (Reason for the correction), and save. When completed agent work or artifacts exist, confirm the irreversible-effects list: Hyperion does not undo external actions. An empty list skips that dialog. Do not use chat to confirm for you; correction is canvas-only with your human session.

**I/O** shows inputs and outputs. **Logs** contains public summaries, actions and observations sent by the agent—including heartbeats during long host work. A host timeout or permission denial should leave the step **Failed**, not endless **In progress**. Logs are not an automatic recording of every tool or private reasoning.

## Resume work

**Espera al agente** (Waiting for the agent) means that the task is ready but has not started. Saving an answer does not itself execute actions in another application.

During an active integration wait (`hyperion_wait` / “Agent connected”) that matches the coordinator, run, and prior revision, confirming on the canvas resumes that wait in the same turn—the agent must execute **all** ready agent steps without asking you to type “ready” in chat. No second ACP prompt is sent, and the answer stays pending until a real step event. Without a wait, Desktop automatically sends one continuation only to the same coordinator's already-live, matching, idle, approval-free local ACP session. Before delivery it rechecks the run, revision, wait and durable-continuation state; the session deduplicates by workflow, revision and session. If that session is absent, ended, restarted, busy, mismatched, uncertain, or races, it offers **Copy continuation**: one prompt with the run ID and every ready `stepId`; paste it in the connected chat. **Send** requires a real resume connector; delivery ≠ step execution. MCP alone does not wake the chat. In Desktop 2026.11.26.0203 Beta, the **Chat** bubble opens local ACP beside the canvas for Codex, Claude Code, Cursor Agent or Antigravity. Its compact dropdown uses locally bundled provider SVG marks and keeps the menu inside the panel while showing each harness's safe local state. Missing executables or authentication lead to **Connections**, not to configuration inside the composer. **Menu** and Chat are mutually exclusive: opening either hides the other; Connections, Settings, help, or a confirmation also hide Chat without losing its draft. This path does not replace the canvas for approvals, corrections, or irreversible confirmation.

Check for a paused run, another unanswered question or a reported error before retrying. A step still **En curso** (running) with no active wait after a permission denial usually needs **Recuperar tarea** (Recover task) or Copiar continuación once access is granted. Do not approve the same decision again to bypass a block.

## Retry

Use **Reintentar** (Retry) on a ready or failed AI task—including after an automatic abandonment for no progress (~180s with no active wait). For a stuck running task, use **Recuperar tarea** (Recover task) and confirm. Responses and logs remain intact. An actively waiting agent receives the recovery event. External tools are not cancelled; the agent must check what happened before repeating an action. Results from an older attempt are rejected.

## Change the plan

Ask in the chat: “From this phase, add a review.” The agent can revise future work with a reason. Hyperion preserves completed work and pauses the revised plan for your review. History must not be rewritten.

## Gateways

- **Exclusive (×):** selects one path.
- **Inclusive (○):** enables one or more matching paths.
- **Parallel (+):** enables branches and waits for their join.

Multiple ready tasks do not guarantee concurrent execution; that depends on the agent.

## Runtime versions

The 0.4.1 runtime added active-agent presence and event delivery. The 0.4.2 skill added bounded guided waiting and validation of detected free-text choice lists. Core 0.5 adds durable continuation infrastructure; native resume connectors remain pending. These changes are not in the 0.4.0 preview installer. [Read about pause and resume](./reanudacion.md).

## Open step artifacts

**Artifacts** (inside **Result**) lists files and links registered by the agent. The node's package icon opens Result focused on that list. Preview small text files and supported images, download files, or open a document link. Results from earlier attempts remain labeled.

On viewports ≥900px, a previewable artifact starts **collapsed in a semantic SVG bubble** next to its producer: web for HTML/SVG, note for Markdown/text, table for CSV/TSV, and a file icon for Office. The bubble shows that concise class, never a misleading fragment of the filename. Hover or focus exposes the exact unmodified filename through a tooltip and accessible label; the opened tile also shows it in full. Select the bubble to open its tile (inert preview). When several tiles appear in the same area, Hyperion distributes them in deterministic lanes so they do not overlap; a tile or bubble you moved keeps its position. Notes render as paper and CSV as a simple table. **Expand** gives the content the full available in-Hyperion surface and leaves only a floating **Back** control; the HTML/SVG sandbox remains inert. Remote URLs may use the system browser. DOCX/XLSX/PPTX and similar Office documents appear as an SVG bubble that downloads the file on click, with no Office WYSIWYG. Hiding a tile leaves a compact bubble that can restore the tile and move through its grip. Each bubble keeps its own visual connection to the producing step; moving it updates only that connection and does not change the workflow. The bottom toolbar shows **Jobs** to switch between phase summary and steps, plus **Hide artifacts** / **Show artifacts**. The same view choice remains in **Settings**. A click on the title selects the producer and opens Result. Below 900px those tiles hide and preview stays in Result. They are not process nodes and not a design editor. HTML/SVG preview sits in a matte stage around the iframe (page stays light; document CSS is not inverted).

The visible label is a type token that fits in full —for example HTML, CSV, XLSX, or PPTX—; the original filename is never shrunk or fragmented inside the bubble.

::: tip Deliverables within reach
For example, “Prepare guide” can contain `welcome.md`, an illustration and a shared document link. **I/O** retains its data, **Logs** explains the actions, and **Artifacts** provides access to the result.
:::

The agent must register the file; Hyperion does not scan your disk or publish documents automatically. HTML and SVG open in an `iframe` with empty `sandbox=""`: switch **Preview** and **Source**; under Preview you see the inert-preview caption (no JavaScript or network; layout may differ from a full browser). Sibling `text/css` sheets from the same step can be folded into that inert preview; this is not full-browser parity and not Office rendering. Uploaded files are limited to 10 MiB.

## Continue after the end

Say in the same chat: “Now translate this guide into English.” The agent creates another linked run, and the graph shows **Previous end → new beginning**. Select a run card to navigate between them. The completed run keeps its decisions, files and history.

**Continue from here**, at the end of the graph, helps you draft that request. In Desktop, **Continue in chat** opens local chat with the request and parent workflow already prepared; review it and press **Send** yourself. It does not deliver automatically or alter the completed workflow: the agent creates the linked run after receiving it. **Copy request for chat** remains available in Desktop and is the web path (copy ≠ delivery). MCP alone cannot wake a closed chat. Use plan revision for changes to unfinished work, or retry for a failed task.

::: info Availability
The **2026.11.20.1708 UTC · Preview** installers include the Desktop local chat for Codex, Claude Code, Cursor Agent and Antigravity, a complex inert HTML artifact for exercising isolated preview rendering, compact typed artifact bubbles with complete accessible names without splitting or truncating filenames, gateway evidence with human routes and destinations (sandboxed HTML/SVG preview), the **Jobs** switch, the standard frame, and linked runs. [Download the new version](primeros-pasos.md) if you are using an older one.
:::

## Move and arrange nodes

The canvas opens at a readable scale. For a long workflow, use **Overview** to fit the entire graph or **Focus current step** to inspect a task. **Completed** means that step has finished; open its package icon to inspect artifacts.

Drag the dotted grip above a card or symbol. With a keyboard, focus the node, press Enter and use the arrow keys. **Arrange flow** restores the automatic layout for the current view.

::: tip Your arrangement, the same process
Positions are saved in this browser per workflow, orientation and steps/jobs view, including when agent activity arrives. They do not change dependencies or history, and do not sync across devices.
:::

Available in **2026.11.20.1708 UTC · Preview** installers. [Download](primeros-pasos.md).

> In published preview 2026.11.20.1708, the **Chat** bubble keeps the composer visible beside the canvas and connects the local provider when sending the first message. The selector offers Codex, Claude Code, Cursor Agent and Antigravity through ACP. You can switch providers when no turn is active, including after a failure; your draft is preserved. Executable selection and reconnection live under **Connection options**. Authentication failures appear as actionable notices, separate from agent replies. Enter sends; Shift+Enter adds a line. The first message provides Hyperion collaboration rules and every turn carries the current selection; the agent reads fresh state rather than assuming it. The canvas retains decisions, approvals and corrections. Transcript recovery after closing Desktop and Gemini/ChatGPT compatibility are not promised. Both installers passed native tests; authenticated Claude chat remains unverified. See the [preview notes and limitations](https://github.com/0vas/hyperion/releases/tag/v2026.11.20.1708).
