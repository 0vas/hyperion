# Your first workflow

<GuideStart kind="start" />

## Install Desktop

<Downloads />

[Download Hyperion Desktop Beta](https://github.com/0vas/hyperion/releases/tag/v2026.12.11.0814).

## Reference, setup and troubleshooting

Open only the topic you need. Version-specific behavior and setup limits are kept here.

<details class="guide-reference">
<summary>1. Open Hyperion</summary>

## 1. Open Hyperion

Choose the installer for your computer. On Apple Silicon Macs, open the DMG and move Hyperion to **Applications** before connecting your AI. On Windows, open the EXE. The signature, notarization, and ticket of the exact public asset must be verified before claiming Gatekeeper will approve it. Windows has no publisher signature.

### macOS blocks the app

If Finder reports error `-36` or macOS says the app is damaged, do not force it open: retain the DMG for diagnosis, compare its SHA-256 to the official manifest, and report the exact alert text. A different download or a CI log is not evidence for that file.

If you choose to retain an official historical, unnotarized copy and decide to trust it:

1. Move **Hyperion.app** to **Applications** and attempt to open it once.
2. Choose **Done** in the alert.
3. Open **System Settings → Privacy & Security**. Find Hyperion under Security and choose **Open Anyway**.
4. Confirm opening and authenticate if macOS requests it.

This exception applies to Hyperion. Do not disable Gatekeeper system-wide. If the button is absent, the Mac is managed, or the alert says the app is damaged or contains malware, do not force it open: consult [Apple’s official guide](https://support.apple.com/en-us/102445) and report the exact message.

</details>

<details class="guide-reference">
<summary>2. Connect your AI</summary>

## 2. Connect your AI

Choose **Codex**, **Cursor**, **Claude Desktop**, **Claude Code** or **Antigravity** in the first-launch assistant. You can reopen it from **Hyperion → Conectar con mi IA** (Connect my AI).

Restart your AI tool and open a new chat to load the integration. The basic Desktop path needs no Node.js or manual config edits. When the work uses **project files or a terminal**, the documented path is **Claude Code** (skill + MCP + `/mcp`); the canvas still opens in a browser or Desktop—Code does not embed a Hyperion pane. [Details](./integraciones.md#claude-code-happy-path-for-local-files).

</details>

<details class="guide-reference">
<summary>3. Ask for what you need</summary>

## 3. Ask for what you need

> Use Hyperion to prepare a welcome guide for my project.

::: tip Just describe your goal
You do not need to design the workflow or explain how to use Hyperion. The agent organizes the steps and asks for missing information **on the canvas**, not as a chat questionnaire.
:::

The agent shares a link to your workflow. A new chat can start with this request once the connection is installed.

You can ask for a desktop window or a canvas beside your chat. Split view availability depends on your AI tool; the browser link opens the same run.

</details>

<details class="guide-reference">
<summary>4. Take part in the canvas</summary>

## 4. Take part in the canvas

Open the task marked **Your turn**, answer and save. Known choices appear as dropdowns when the plan declares their options; open questions accept text. The canvas supports Spanish and English; choose your language in **Settings → Language** without translating workflow content.

If the agent is still waiting through the integration (“Agent connected”), confirming on the canvas continues in the same turn—it must run every ready agent step without asking you to type “ready” in chat. Without an active wait, check the [continuation cases](./reanudacion.md#intended-experience): live local session, durable connector or manual copy. Your answer is already saved; delivery is not execution.

</details>

<details class="guide-reference">
<summary>Check your first run</summary>

## Check your first run

- The workflow reflects your request and identifies each task's owner.
- Your responses appear in I/O and reach subsequent tasks.
- The draft and real progress are recorded in the workflow.
- You can review the result and request changes in the chat.

Preparing a guide does not authorize publishing it. The integration must respect the scope of your request.

[Use the canvas](./usar-el-flujo.md) · [Connection troubleshooting](./integraciones.md)

</details>

<details class="guide-reference">
<summary>Language, version and connections</summary>

## Language, version and connections

Hyperion includes **Spanish and English** in the canvas and Desktop menus and dialogs. Open **Settings → Language** and choose **Automatic (system)**, **Español** or **English**. Desktop also provides **Hyperion → Language**.

Automatic mode follows the system or browser language and falls back to English when unsupported. A manual selection persists when reopening the app. Desktop menus and the canvas share one preference; the browser stores its own choice separately.

CalVer appears in the **Connections** view and in **About** (macOS). The header shows the **local service** and a quiet entry to **Connections** (Codex, Cursor, Claude Desktop, Claude Code, Antigravity). “Connected” does not mean your AI app has already loaded tools; after setup, restart the client and open a new chat. Hyperion does not overwrite a different entry.

::: tip Your content keeps its language
Switching the interface does not translate task names, agent questions, answers, results or logs. It does not restart the workflow or discard an unsubmitted form. Original tool and service diagnostics retain their text for troubleshooting.
:::

Included in the **2026.11.20.1708 UTC · Preview** installer, together with step artifacts, linked runs, and the Desktop-only local chat for Codex, Claude Code, Cursor Agent and Antigravity.

</details>

<details class="guide-reference">
<summary>Update Desktop</summary>

## Update Desktop

1. Check the installed CalVer in **Menu** or **About Hyperion**. Source code and release notes do not prove that an older installer includes a change.
2. Read the [release notes and exact asset hashes](https://github.com/0vas/hyperion/releases/tag/v2026.12.11.0814). Keep your workflows and preferences when replacing an app.
3. If a download, signature check or launch fails, stop and retain the installer and exact error. Do not remove quarantine or disable Gatekeeper.

**Compatibility:** 0.4 and 0.5.1 need a manual migration to CalVer. The five-minute signature limit in 2026.12.07.2144 also needs a manual bridge; later builds allow fifteen minutes. A valid signature is not proof that every replacement or rollback path works.

Packaged Desktop can check for updates and request your consent. **Download installer…** is a separate manual path; do not treat an update failure as permission to replace files or retry blindly. Browser-only use does not install Desktop updates.

**Data and service recovery:** preserve the current app and local storage before maintenance. A port conflict must not stop another installation. For diagnostics, alternate ports, backups and version-specific behavior, use the [Desktop reference](https://github.com/0vas/hyperion/blob/main/desktop/README.md) and [connection guide](https://github.com/0vas/hyperion/blob/main/docs/conexion.md).

Public identity is UTC CalVer, with Preview/Beta/Stable channels. This documentation refresh does not publish a release or validate an update path.

</details>

::: details Try it from source
For developers who prefer a local checkout instead of Desktop. Requires Node.js 22.13 or newer.

```sh
git clone https://github.com/0vas/hyperion.git
cd hyperion
npm ci
npm run build
npm start
```

In a second terminal, connect your tool once:

```sh
npm run hyperion -- setup cursor
# Alternatives: setup codex / setup claude
```

Restart that AI tool and open a new chat. Loading the tools is passive: Hyperion does not start anything or intervene until you explicitly ask, for example, “Use Hyperion to…”. Then paste a request from above; the first `hyperion_*` tool call starts the service and returns the canvas. This runs the code in `main`, not the older preview installer.
:::

## Try it before installing

These interactive illustrations are simulations, separate from the real screenshots above. They do not execute a workflow.

<Quickstart />

<WorkflowDemo />

## Requests ready to try

Choose a case and copy the request to your connected tool. These are examples of goals, not guaranteed executions.

<UseCases />
