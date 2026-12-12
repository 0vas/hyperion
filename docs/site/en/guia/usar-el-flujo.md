# Use the canvas

<GuideStart kind="canvas" />

## Reference, setup and troubleshooting

Open only the topic you need. Version-specific behavior and setup limits are kept here.

<details class="guide-reference">
<summary>Chat beside the canvas</summary>

## Chat beside the canvas

Desktop Chat stays beside the workflow. You can ask for a new workflow from Home or work on the selected run. Opening the bubble or connecting a provider does not send a request.

- Human forms, approvals and irreversible confirmations remain on the canvas.
- Closing Chat preserves the draft and does not stop a turn. **Stop** requests interruption.
- Menu, Connections and other global dialogs close Chat so one layer receives input.
- Change the AI only between turns. **Available locally** is not authentication.

### Global Ask/Auto: Beta 2026.11.26.1345

**Ask** requests provider permissions. **Auto** can allow verified, delegable tool requests during the session; it is not unlimited permission. Human workflow decisions, system permissions and the provider's own restrictions still apply. Unverified requests require a human response.

Neither a tool receipt nor a running turn proves that a workflow step finished. [Continuation cases](./reanudacion.md#intended-experience) · [Permission scope and version reference](https://github.com/0vas/hyperion/blob/main/docs/decisions/0040-global-desktop-permission-mode.md).

</details>

<details class="guide-reference">
<summary>Find your next task</summary>

## Find your next task

Select a task in the top navigation and use **Enfocar tarea** (Focus task). **Seguir actividad** (Follow activity) keeps active work in view. Settings offer vertical or horizontal layouts and light or dark themes. For a quick appearance change, use the **sun/moon** button next to **Menu** at the upper right: it switches immediately between light and dark and remembers your choice when Desktop reopens. Without a saved choice, Hyperion starts with the system theme. This control changes only the view; it does not alter the workflow, drafts, or responses.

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

</details>

<details class="guide-reference">
<summary>Answer what is needed</summary>

## Answer what is needed

1. Select the task marked **Your turn**. **Result** shows its question, context and next action.
2. Fill in the declared fields and save your choice. Known choices use selectors; required data controls readiness. No decision is approved by default.
3. Review the saved evidence. **I/O**, **Logs** and **Artifacts** reveal details without replacing the workflow.

On wide windows Result sits beside the canvas; below 960px it becomes a bottom sheet. Escape or empty canvas closes it without answering and restores focus to the node.

To correct a saved typed answer in an active workflow, use **Correct answer**, give a reason and review any irreversible effects. History is preserved; Hyperion does not undo external actions.

Logs are public summaries sent by the agent, not an automatic recording of all tools or private reasoning. An animation does not prove execution. [Human decisions and correction contract](https://github.com/0vas/hyperion/blob/main/docs/process-contract.md).

</details>

<details class="guide-reference">
<summary>Resume work</summary>

## Resume work

**Waiting for agent** means work is eligible, not executing. Saving a human answer does not run tools.

- An active `hyperion_wait` receives the change in its existing turn; do not send a second prompt.
- Without a wait or durable handoff, Desktop can send one continuation to a matching live, idle ACP session with no pending permission.
- A registered durable continuation is delivered by its installed worker/connector, not by MCP alone.
- Otherwise use **Copy continuation**. Do not duplicate an uncertain delivery.

[Conditions and next actions for all four cases](./reanudacion.md#intended-experience). **Send** requires a valid configured connector; copying, delivery and execution are different states. Native connectors for closed provider sessions remain pending.

</details>

<details class="guide-reference">
<summary>Retry</summary>

## Retry

Use **Reintentar** (Retry) on a ready or failed AI task—including after an automatic abandonment for no progress (~180s with no active wait). For a stuck running task, use **Recuperar tarea** (Recover task) and confirm. Responses and logs remain intact. An actively waiting agent receives the recovery event. External tools are not cancelled; the agent must check what happened before repeating an action. Results from an older attempt are rejected.

</details>

<details class="guide-reference">
<summary>Change the plan</summary>

## Change the plan

Ask in the chat: “From this phase, add a review.” The agent can revise future work with a reason. Hyperion preserves completed work and pauses the revised plan for your review. History must not be rewritten.

</details>

<details class="guide-reference">
<summary>Gateways</summary>

## Gateways

- **Exclusive (×):** selects one path.
- **Inclusive (○):** enables one or more matching paths.
- **Parallel (+):** enables branches and waits for their join.

Multiple ready tasks do not guarantee concurrent execution; that depends on the agent.

</details>

<details class="guide-reference">
<summary>Runtime versions</summary>

## Runtime versions

The 0.4.1 runtime added active-agent presence and event delivery. The 0.4.2 skill added bounded guided waiting and validation of detected free-text choice lists. Core 0.5 adds durable continuation infrastructure; native resume connectors remain pending. These changes are not in the 0.4.0 preview installer. [Read about pause and resume](./reanudacion.md).

</details>

<details class="guide-reference">
<summary>Open step artifacts</summary>

## Open step artifacts

Open **Artifacts** inside **Result** to see the files and links registered by the agent. Earlier attempts remain labeled; Hyperion does not scan your disk or publish files automatically.

- At ≥900px, supported files also appear as compact type bubbles beside their producing step. Hover or focus exposes the full filename.
- Select a bubble to open its preview; **Expand** uses the in-Hyperion surface and **Back** returns. Moving a bubble does not change process state.
- Below 900px, use Result. Office files download; there is no Office WYSIWYG preview.
- **Hide artifacts / Show artifacts** affects visibility, not stored files.

HTML/SVG previews use an empty iframe sandbox: no JavaScript or network. **Preview / Source** is available; supported sibling CSS can be included, but browser parity and malware scanning are not promised. Uploaded files are limited to **10 MiB**. Downloads are authenticated.

[Artifact contract and formats](https://github.com/0vas/hyperion/blob/main/docs/protocol.md) · [Security boundaries](https://github.com/0vas/hyperion/blob/main/SECURITY.md).

</details>

<details class="guide-reference">
<summary>Continue after the end</summary>

## Continue after the end

Say in the same chat: “Now translate this guide into English.” The agent creates another linked run, and the graph shows **Previous end → new beginning**. Select a run card to navigate between them. The completed run keeps its decisions, files and history.

**Continue from here**, at the end of the graph, helps you draft that request. In Desktop, **Continue in chat** opens local chat with the request and parent workflow already prepared; review it and press **Send** yourself. It does not deliver automatically or alter the completed workflow: the agent creates the linked run after receiving it. **Copy request for chat** remains available in Desktop and is the web path (copy ≠ delivery). MCP alone cannot wake a closed chat. Use plan revision for changes to unfinished work, or retry for a failed task.

::: info Availability
The **2026.11.20.1708 UTC · Preview** installers include the Desktop local chat for Codex, Claude Code, Cursor Agent and Antigravity, a complex inert HTML artifact for exercising isolated preview rendering, compact typed artifact bubbles with complete accessible names without splitting or truncating filenames, gateway evidence with human routes and destinations (sandboxed HTML/SVG preview), the **Jobs** switch, the standard frame, and linked runs. [Download the new version](primeros-pasos.md) if you are using an older one.
:::

</details>

<details class="guide-reference">
<summary>Move and arrange nodes</summary>

## Move and arrange nodes

The canvas opens at a readable scale. For a long workflow, use **Overview** to fit the entire graph or **Focus current step** to inspect a task. **Completed** means that step has finished; open its package icon to inspect artifacts.

Drag the dotted grip above a card or symbol. With a keyboard, focus the node, press Enter and use the arrow keys. **Arrange flow** restores the automatic layout for the current view.

::: tip Your arrangement, the same process
Positions are saved in this browser per workflow, orientation and steps/jobs view, including when agent activity arrives. They do not change dependencies or history, and do not sync across devices.
:::

Available in **2026.11.20.1708 UTC · Preview** installers. [Download](primeros-pasos.md).

> In published preview 2026.11.20.1708, the **Chat** bubble keeps the composer visible beside the canvas and connects the local provider when sending the first message. The selector offers Codex, Claude Code, Cursor Agent and Antigravity through ACP. You can switch providers when no turn is active, including after a failure; your draft is preserved.

Executable selection and reconnection live under **Connection options**. Authentication failures appear as actionable notices, separate from agent replies. Enter sends; Shift+Enter adds a line. The first message provides Hyperion collaboration rules and every turn carries the current selection; the agent reads fresh state rather than assuming it. The canvas retains decisions, approvals and corrections.

Transcript recovery after closing Desktop and Gemini/ChatGPT compatibility are not promised. Both installers passed native tests; authenticated Claude chat remains unverified. See the [preview notes and limitations](https://github.com/0vas/hyperion/releases/tag/v2026.11.20.1708).

</details>

## Explore without connecting an agent

These interactive illustrations are simulations, separate from the real screenshots above. They do not execute a workflow.

<GuideLens kind="canvas" />
