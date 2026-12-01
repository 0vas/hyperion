// Native 200% Chromium zoom, isolated workflow/profile, no provider connection.
// Run after npm run build: node --test tests/desktop-decision-layout-native.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { _electron, expect } from '@playwright/test';
import axe from 'axe-core';
import { closeDesktop, phase } from './helpers/desktop-test-lifecycle.mjs';

test(
  'decision controls remain reachable at native 200% zoom',
  { timeout: 60000 },
  async () => {
    const home = mkdtempSync(join(tmpdir(), 'hyperion-decision-native-'));
    const directory = join(home, 'data');
    const profile = join(home, 'profile');
    mkdirSync(directory);
    mkdirSync(profile);
    writeFileSync(
      join(directory, 'desktop-onboarding.json'),
      JSON.stringify({ completed: true }),
    );
    const reservation = createServer();
    await new Promise((resolve) => reservation.listen(0, '127.0.0.1', resolve));
    const port = reservation.address().port;
    await new Promise((resolve) => reservation.close(resolve));
    const url = `http://127.0.0.1:${port}`;
    const env = {
      ...process.env,
      HYPERION_HOME: home,
      HYPERION_DATA_DIR: directory,
      HYPERION_PORT: String(port),
      HYPERION_URL: url,
      HYPERION_DISABLE_UPDATE_CHECK: '1',
    };
    delete env.ELECTRON_OVERRIDE_DIST_PATH;
    const service = spawn(process.execPath, ['dist/server/main.js'], {
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let app;
    try {
      await phase(
        'isolated service ready',
        () =>
          new Promise((resolve, reject) => {
            service.once('error', reject);
            service.stdout.once('data', resolve);
          }),
      );
      assert.equal((await fetch(`${url}/api/health`)).ok, true);
      const headers = {
        authorization: `Bearer ${JSON.parse(readFileSync(join(directory, 'credentials.json'), 'utf8')).agentToken}`,
        'content-type': 'application/json',
      };
      app = await _electron.launch({
        args: [
          'desktop/main.mjs',
          `--user-data-dir=${profile}`,
          `--hyperion-url=${url}`,
          `--hyperion-directory=${directory}`,
        ],
        env,
        timeout: 15000,
      });
      const page = await app.firstWindow();
      await page.getByTestId('chat-bubble').waitFor();
      const capture = async (name) => {
        const png = await app.evaluate(async ({ BrowserWindow }) =>
          (await BrowserWindow.getAllWindows()[0].capturePage())
            .toPNG()
            .toString('base64'),
        );
        writeFileSync(join(home, name), Buffer.from(png, 'base64'));
      };
      for (const locale of ['es', 'en']) {
        const title =
          locale === 'es'
            ? 'Confirmar versión actual'
            : 'Confirm current version';
        const question =
          locale === 'es'
            ? 'No se detectó una actualización más reciente. ¿Deseas continuar con esta versión?'
            : 'No newer update was detected. Do you want to continue with this version?';
        const context =
          locale === 'es'
            ? 'La comprobación comparó la instalación local con la publicación actual del canal.'
            : 'The check compared the local installation with the current channel release.';
        const yes = locale === 'es' ? 'Sí, continuar' : 'Yes, continue';
        const no =
          locale === 'es'
            ? 'No, revisaré el release manualmente'
            : 'No, I will review the release manually';
        const response = await fetch(`${url}/api/runs`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            commandId: crypto.randomUUID(),
            plan: {
              title: 'Synthetic zoom fixture — no publication',
              steps: [
                {
                  id: 'review',
                  title,
                  kind: 'manual',
                  interaction: {
                    question,
                    context,
                    next: 'Only this synthetic answer is recorded.',
                  },
                  outputs: [
                    {
                      name: 'confirmed',
                      type: 'boolean',
                      required: true,
                      form: { trueLabel: yes, falseLabel: no },
                    },
                    { name: 'notes', type: 'string', description: 'Notes' },
                  ],
                },
              ],
            },
          }),
        });
        assert.equal(response.status, 201);
        const run = await response.json();
        await page.evaluate(
          (locale) => window.hyperionDesktop.setLanguage(locale),
          locale,
        );
        for (const theme of ['light', 'dark']) {
          await page.evaluate(
            (theme) =>
              localStorage.setItem(
                'hyperion.preferences.v1',
                JSON.stringify({ theme, reduceMotion: true }),
              ),
            theme,
          );
          for (const cssWidth of [320, 390]) {
            const zoom = await app.evaluate(({ BrowserWindow }, width) => {
              const window = BrowserWindow.getAllWindows()[0];
              window.setMinimumSize(0, 0);
              window.setContentSize(width * 2, 1400);
              window.webContents.setZoomFactor(2);
              return window.webContents.getZoomFactor();
            }, cssWidth);
            assert.equal(
              zoom,
              2,
              'Use real webContents zoom, not CSS zoom or deviceScaleFactor',
            );
            await page.goto(`${url}/?run=${run.id}`);
            await expect
              .poll(() => page.evaluate(() => window.innerWidth))
              .toBe(cssWidth);
            await page
              .getByRole('button', {
                name: `${locale === 'es' ? 'Ver paso' : 'View step'}: ${title}`,
                exact: true,
              })
              .click();
            const panel = page.getByTestId('resultado-stage');
            const form = panel.locator('.human-action');
            const close = panel.getByRole('button', {
              name: locale === 'es' ? 'Cerrar resultado' : 'Close result',
              exact: true,
            });
            await expect(close).toBeFocused();
            await capture(
              `decision-${locale}-${theme}-${cssWidth}-native-200-top.png`,
            );
            await page.keyboard.press('Tab');
            await expect(
              form.getByRole('radio', { name: yes, exact: true }),
            ).toBeFocused();
            await page.keyboard.press('Space');
            await page.keyboard.press('ArrowRight');
            await expect(
              form.getByRole('radio', { name: no, exact: true }),
            ).toBeChecked();
            await page.keyboard.press('Tab');
            await expect(
              form.locator('.optional-fields summary'),
            ).toBeFocused();
            await page.keyboard.press('Enter');
            await page.keyboard.press('Tab');
            await expect(
              form.getByLabel('Notes', { exact: true }),
            ).toBeFocused();
            await page.keyboard.type('Synthetic native zoom draft');
            await page.keyboard.press('Tab');
            const save = form.getByRole('button', {
              name: locale === 'es' ? 'Guardar elección' : 'Save choice',
              exact: true,
            });
            await expect(save).toBeFocused();
            const geometry = await form.evaluate((element) => {
              const rect = (node) => {
                const { left, right, top, bottom } =
                  node.getBoundingClientRect();
                return { left, right, top, bottom };
              };
              return [
                ...element.querySelectorAll('.decision-choices label'),
              ].map((label) => ({
                label: rect(label),
                icon: rect(label.querySelector('svg')),
                text: rect(label.querySelector('span')),
              }));
            });
            assert.ok(geometry[1].label.top >= geometry[0].label.bottom + 6);
            for (const { label, icon, text } of geometry) {
              assert.ok(icon.left >= label.left && text.right <= label.right);
              assert.ok(icon.right + 6 <= text.left);
            }
            for (const button of await panel
              .locator('.resultado-secondary button')
              .all())
              await button.click();
            await panel.locator('.resultado-secondary button').first().click();
            await save.scrollIntoViewIfNeeded();
            const saveBox = await save.boundingBox();
            const footerBox = await panel
              .locator('.resultado-secondary')
              .boundingBox();
            assert.ok(
              saveBox.y >= 0 && saveBox.y + saveBox.height <= footerBox.y,
            );
            assert.ok(
              footerBox.y + footerBox.height <=
                (await page.evaluate(() => innerHeight)),
            );
            // Electron cannot create the helper tab used by AxeBuilder. Run the
            // same engine in the existing renderer, scoped to the Result panel.
            await page.evaluate(axe.source);
            assert.deepEqual(
              await page.evaluate(
                async () =>
                  (
                    await window.axe.run(
                      document.querySelector('.resultado-stage'),
                    )
                  ).violations,
              ),
              [],
            );
            await capture(
              `decision-${locale}-${theme}-${cssWidth}-native-200.png`,
            );
            await close.click();
            await expect(panel).toHaveCount(0);
          }
        }
        const untouched = await (
          await fetch(`${url}/api/runs/${run.id}`, { headers })
        ).json();
        assert.equal(
          untouched.steps[0].status,
          'waiting',
          'Native test must not submit any decision',
        );
      }
      console.log(
        `Native 200% zoom evidence (isolated profile retained): ${home}`,
      );
    } finally {
      try {
        await closeDesktop(app);
      } finally {
        if (service.exitCode === null && service.signalCode === null) {
          const exited = once(service, 'exit');
          service.kill('SIGTERM');
          await phase('owned service exit', () => exited, { timeoutMs: 3000 });
        }
      }
    }
  },
);
