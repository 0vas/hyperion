# Guide screenshots / Capturas de las guías

These PNGs are screenshots of the real browser UI, rendered with Playwright.
They are not generated illustrations, Desktop screenshots or evidence of a live
provider session. All workflow text and answers are synthetic. Connections uses
the explicit `connectionInventory` fixture, not this computer's configuration.

Las capturas muestran la interfaz web real con un flujo y un inventario de
conexiones sintéticos. No certifican sesiones de IA, instalaciones o ejecución
de trabajo real. ES/EN are captured separately, including workflow example copy.
The light UI is intentionally kept inside a neutral frame in both docs themes.

## Reproduce

From the repository root, with the existing dependencies and Playwright browser:

```sh
npm run build
HYPERION_DOCS_CAPTURE=1 npx playwright test tests/e2e/docs-capture.spec.ts
```

The existing harness starts its own server on `127.0.0.1:4318` and resets only
`.hyperion-e2e`. It refuses to reuse another server. Never point it at `4317`,
the installed app, or a real data directory. It does not launch Electron or a
provider. The test creates a three-step example and saves a synthetic answer
through the real form. Connection inventory is intercepted before navigation;
no connection setup is performed.

Outputs are eight PNGs (overview, decision, saved-answer handoff, connections in
ES/EN) and two receipts with SHA-256, viewport, language and fixture source.
Screenshots use Chromium at 1280 × 800, light theme and reduced motion. The
Connections image is cropped to the real dialog; other captures are viewports.
Review every regenerated image before committing. Dynamic run IDs and timestamps
may differ in the application, so byte-for-byte reproduction is not promised.

Application baseline for this capture: `09371426991a3611b6a20c157637ceab357aee83`
(2026.12.12.0424 source). This identifies the capture baseline, not a published
release or the source revision of this documentation-only integration. These
browser scenes do not demonstrate the separate Desktop chat-layout hotfix;
that change and its installer are not included here. Re-running the recipe uses
the current checkout, so retain this baseline when reviewing the existing PNGs.

## Check the documentation

```sh
npm --prefix docs/site test
```

`visual-guides.spec.mjs` checks all four guides in ES/EN, light/dark, desktop and
narrow layouts, reduced motion, image loading, keyboard disclosures, legacy deep
links and WCAG checks (including text contrast). It saves layout evidence under
`test-results/docs`; do not ship traces, credentials or test databases.
