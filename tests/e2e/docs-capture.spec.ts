import { test, expect } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { HyperionClient } from '../../src/adapters/client';
import { setAppearance, connectionInventory } from './connection-fixtures';
import { chooseFromAppMenu } from './app-menu';

// Opt-in capture uses the existing isolated :4318 test service. Never Desktop,
// :4317, real providers, real configuration files or a user's workflow.
test.skip(!process.env.HYPERION_DOCS_CAPTURE, 'Opt-in documentation capture');
for (const locale of ['es', 'en'] as const) {
  test(`capture genuine guide UI with synthetic data (${locale})`, async ({
    page,
  }) => {
    const en = locale === 'en';
    const client = new HyperionClient({
      url: 'http://127.0.0.1:4318',
      token: JSON.parse(readFileSync('.hyperion-e2e/credentials.json', 'utf8'))
        .agentToken,
    });
    const pick = (es: string, english: string) => (en ? english : es);
    const title = pick(
      'Guía de bienvenida · ejemplo',
      'Welcome guide · example',
    );
    const question = pick('¿Para quién es la guía?', 'Who is the guide for?');
    const run = await client.create({
      title,
      request: pick(
        'Prepara una guía de bienvenida para el proyecto de ejemplo.',
        'Prepare a welcome guide for the example project.',
      ),
      steps: [
        {
          id: 'audience',
          title: pick('Elegir el público', 'Choose the audience'),
          kind: 'manual',
          interaction: {
            question,
            context: pick(
              'El público define el vocabulario y los ejemplos.',
              'The audience determines the wording and examples.',
            ),
            next: pick(
              'El agente preparará un borrador con tu elección.',
              'The agent will prepare a draft using your choice.',
            ),
          },
          outputs: [
            {
              name: 'audience',
              type: 'string',
              required: true,
              form: {
                label: pick('Público', 'Audience'),
                options: [
                  { value: 'team', label: pick('Equipo nuevo', 'New team') },
                  { value: 'users', label: pick('Usuarios', 'Users') },
                ],
              },
            },
          ],
        },
        {
          id: 'draft',
          title: pick('Preparar el borrador', 'Prepare the draft'),
          kind: 'agent',
          dependencies: ['audience'],
          inputs: [
            {
              name: 'audience',
              type: 'string',
              required: true,
              source: { stepId: 'audience', output: 'audience' },
            },
          ],
        },
        {
          id: 'review',
          title: pick('Revisar la guía', 'Review the guide'),
          kind: 'approval',
          dependencies: ['draft'],
        },
      ],
    });
    await setAppearance(page, 'light', locale);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.route('**/api/connections', (route) =>
      route.fulfill({ json: connectionInventory }),
    );
    const output = 'docs/site/public/guide-shots';
    mkdirSync(output, { recursive: true });
    const receipts: { file: string; sha256: string; scene: string }[] = [];
    const capture = async (scene: string, selector?: string) => {
      await page.evaluate(() => document.fonts.ready);
      const file = `${scene}-${locale}.png`;
      const image = selector
        ? await page
            .locator(selector)
            .screenshot({ path: `${output}/${file}`, animations: 'disabled' })
        : await page.screenshot({
            path: `${output}/${file}`,
            animations: 'disabled',
          });
      receipts.push({
        file,
        sha256: createHash('sha256').update(image).digest('hex'),
        scene,
      });
    };
    await page.goto(`/?run=${run.id}`);
    await expect(
      page.getByRole('heading', { name: title, exact: true }),
    ).toBeVisible();
    await expect(page.locator('.canvas-next')).toContainText(
      pick('Tu turno', 'Your turn'),
    );
    await capture('overview');
    await page
      .getByRole('button', {
        name: `${pick('Ver paso:', 'View step:')} ${pick('Elegir el público', 'Choose the audience')}`,
        exact: true,
      })
      .click();
    await expect(page.getByTestId('resultado-stage')).toContainText(question);
    await capture('decision');
    await page
      .getByRole('combobox', { name: pick('Público', 'Audience'), exact: true })
      .selectOption('team');
    await page
      .getByRole('button', {
        name: pick('Guardar elección', 'Save choice'),
        exact: true,
      })
      .click();
    await page.keyboard.press('Escape');
    await expect(page.locator('.canvas-next')).toContainText(
      pick('Continuar desde el chat', 'Continue from chat'),
    );
    await capture('resume');
    // The Connections component is real; inventory is explicitly a fixture.
    // No /api/connections/setup request is made and no client is configured.
    await chooseFromAppMenu(page, pick('Conexiones', 'Connections'));
    await expect(page.locator('.connections-popup')).toBeVisible();
    await expect(page.locator('[data-client-id="cursor"]')).toContainText(
      pick('Configurada localmente', 'Configured locally'),
    );
    await expect(
      page.locator('[data-client-id="claude-desktop"]'),
    ).toContainText(pick('Sin configurar', 'Not configured'));
    await capture('connections', '.connections-popup');
    writeFileSync(
      `${output}/capture-${locale}.json`,
      JSON.stringify(
        {
          schema: 1,
          fixture: 'tests/e2e/docs-capture.spec.ts',
          surface:
            'browser UI, synthetic workflow and connection inventory; no live agent',
          locale,
          viewport: { width: 1280, height: 800 },
          theme: 'light',
          reducedMotion: true,
          receipts,
        },
        null,
        2,
      ) + '\n',
    );
  });
}
