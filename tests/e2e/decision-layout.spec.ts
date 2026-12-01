import { test, expect, type Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { HyperionClient } from '../../src/adapters/client';
import { setAppearance } from './connection-fixtures';

async function expectContainedChoices(form: Locator) {
  const geometry = await form.evaluate((element) => {
    const box = (node: Element) => {
      const { left, right, top, bottom, width } = node.getBoundingClientRect();
      return { left, right, top, bottom, width };
    };
    return {
      form: box(element),
      panel: box(element.closest('.resultado-stage')!),
      choices: [...element.querySelectorAll('.decision-choices label')].map(
        (label) => ({
          label: box(label),
          icon: box(label.querySelector('svg')!),
          text: box(label.querySelector('span')!),
        }),
      ),
      overflow: element.scrollWidth > element.clientWidth,
      titleSize: parseFloat(
        getComputedStyle(element.querySelector('.action-title')!).fontSize,
      ),
    };
  });
  expect(geometry.overflow, 'Decision must not scroll horizontally').toBe(
    false,
  );
  expect(
    geometry.titleSize,
    'The title must remain readable',
  ).toBeGreaterThanOrEqual(17);
  for (const { label, icon, text } of geometry.choices) {
    for (const child of [icon, text]) {
      expect(
        child.left,
        'Choice content must stay inside its label',
      ).toBeGreaterThanOrEqual(label.left + 1);
      expect(
        child.right,
        'Choice content must stay inside its label',
      ).toBeLessThanOrEqual(label.right - 1);
      expect(child.top).toBeGreaterThanOrEqual(label.top + 1);
      expect(child.bottom).toBeLessThanOrEqual(label.bottom - 1);
    }
    expect(
      icon.width,
      'Choice icon must not shrink into the text',
    ).toBeGreaterThanOrEqual(16);
    expect(icon.right + 6).toBeLessThanOrEqual(text.left);
    expect(label.left).toBeGreaterThanOrEqual(geometry.form.left);
    expect(label.right).toBeLessThanOrEqual(geometry.form.right);
  }
  if (geometry.panel.width <= 400) {
    expect(
      geometry.choices[1]!.label.top,
      'Narrow panels must stack long choices, including on desktop',
    ).toBeGreaterThanOrEqual(geometry.choices[0]!.label.bottom + 6);
  }
}

for (const locale of ['es', 'en'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    for (const layout of [
      '320',
      '390',
      'desktop',
      'desktop-chat',
      'zoom',
    ] as const) {
      test(`decision panel ${locale} ${theme} ${layout}`, async ({
        browser,
      }, testInfo) => {
        const width =
          layout === '320'
            ? 320
            : layout === '390'
              ? 390
              : layout === 'zoom'
                ? 780
                : layout === 'desktop-chat'
                  ? 1200
                  : 1440;
        const agent = new HyperionClient({
          url: 'http://127.0.0.1:4318',
          token: JSON.parse(
            readFileSync('.hyperion-e2e/credentials.json', 'utf8'),
          ).agentToken,
        });
        const title =
          locale === 'es'
            ? 'Confirmar versión actual'
            : 'Confirm current version';
        const yes = locale === 'es' ? 'Sí, continuar' : 'Yes, continue';
        const no =
          locale === 'es'
            ? 'No, revisaré el release manualmente'
            : 'No, I will review the release manually';
        const question =
          locale === 'es'
            ? 'No se detectó una actualización más reciente. ¿Deseas continuar con esta versión?'
            : 'No newer update was detected. Do you want to continue with this version?';
        const notes =
          locale === 'es'
            ? 'Notas para revisar esta versión antes de continuar'
            : 'Notes for reviewing this version before continuing';
        const run = await agent.create({
          title: 'Synthetic release layout — no publication',
          steps: [
            {
              id: 'review',
              title,
              kind: 'manual',
              interaction: {
                question,
                context:
                  locale === 'es'
                    ? 'La comprobación comparó la instalación local con la publicación actual del canal.'
                    : 'The check compared the local installation with the current channel release.',
                next: 'The synthetic workflow records your answer.',
              },
              outputs: [
                {
                  name: 'confirmed',
                  type: 'boolean',
                  required: true,
                  description: title,
                  form: { trueLabel: yes, falseLabel: no },
                },
                { name: 'notes', type: 'string', description: notes },
              ],
            },
          ],
        });
        const context = await browser.newContext({
          viewport: { width, height: 1000 },
          userAgent: 'Hyperion synthetic Electron/44.0',
        });
        const page = await context.newPage();
        try {
          await setAppearance(page, theme, locale);
          await page.addInitScript(
            ({ locale }) => {
              Object.defineProperty(window, 'hyperionDesktop', {
                value: {
                  getLanguage: async () => ({ preference: locale, locale }),
                  onLanguageChanged: () => () => {},
                  liveChat: {
                    harnesses: async () => ({
                      selected: 'codex',
                      harnesses: [
                        { id: 'codex', label: 'Codex', status: 'ready' },
                      ],
                    }),
                    onEvent: () => () => {},
                  },
                },
              });
            },
            { locale },
          );
          await page.goto(`/?run=${run.id}`);
          if (layout === 'desktop-chat')
            await page.getByTestId('chat-bubble').click();
          await page
            .getByRole('button', {
              name: `${locale === 'es' ? 'Ver paso' : 'View step'}: ${title}`,
              exact: true,
            })
            .click();
          const panel = page.getByTestId('resultado-stage');
          const form = panel.locator('.human-action');
          await expect(form).toBeVisible();
          if (layout === 'desktop-chat')
            expect((await panel.boundingBox())!.width).toBe(320);
          if (layout === 'zoom')
            await page.addStyleTag({ content: 'html { zoom: 2; }' });
          await page.screenshot({
            path: testInfo.outputPath('decision-before-selection.png'),
          });
          await expectContainedChoices(form);
          const save = form.getByRole('button', {
            name: locale === 'es' ? 'Guardar elección' : 'Save choice',
            exact: true,
          });
          await expect(save).toBeDisabled();
          // Resultado initially focuses Close. Traverse the real tab order in both
          // directions; do not jump focus to the hidden radio input.
          const close = panel.getByRole('button', {
            name: locale === 'es' ? 'Cerrar resultado' : 'Close result',
            exact: true,
          });
          const optional = form.locator('.optional-fields summary');
          const noteField = form.getByLabel(notes, { exact: true });
          await expect(close).toBeFocused();
          await page.keyboard.press('Tab');
          await expect(
            form.getByRole('radio', { name: yes, exact: true }),
          ).toBeFocused();
          expect(
            await form
              .locator('.decision-choices label')
              .first()
              .evaluate((label) => getComputedStyle(label).outlineStyle),
          ).not.toBe('none');
          await page.keyboard.press('Space');
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('Tab');
          await expect(optional).toBeFocused();
          await page.keyboard.press('Enter');
          await page.keyboard.press('Tab');
          await expect(noteField).toBeFocused();
          await page.keyboard.type('Keyboard draft');
          await page.keyboard.press('Tab');
          await expect(save).toBeFocused();
          expect(
            await save.evaluate((button) => button.matches(':focus-visible')),
          ).toBe(true);
          await page.keyboard.press('Shift+Tab');
          await expect(noteField).toBeFocused();
          await page.keyboard.press('Shift+Tab');
          await expect(optional).toBeFocused();
          await page.keyboard.press('Enter');
          await page.keyboard.press('Shift+Tab');
          await expect(
            form.getByRole('radio', { name: no, exact: true }),
          ).toBeFocused();
          await page.keyboard.press('Shift+Tab');
          await expect(close).toBeFocused();
          // Real pointer interaction on the whole visible choice, not hidden-input check().
          await form
            .locator('.decision-choices label')
            .filter({ hasText: no })
            .click();
          await expect(
            form.getByRole('radio', { name: no, exact: true }),
          ).toBeChecked();
          await form.locator('.optional-fields summary').click();
          await form
            .getByLabel(notes, { exact: true })
            .fill('Synthetic draft: preserve the negative decision.');
          await form.locator('.optional-fields summary').click();
          await form.locator('.optional-fields summary').click();
          await expect(form.getByLabel(notes, { exact: true })).toHaveValue(
            'Synthetic draft: preserve the negative decision.',
          );
          // Native radio keyboard semantics remain available after pointer selection.
          await form.getByRole('radio', { name: no, exact: true }).focus();
          await page.keyboard.press('ArrowLeft');
          await expect(
            form.getByRole('radio', { name: yes, exact: true }),
          ).toBeChecked();
          await page.keyboard.press('ArrowRight');
          await expect(
            form.getByRole('radio', { name: no, exact: true }),
          ).toBeChecked();
          await page.keyboard.press('Tab');
          await expect(form.locator('.optional-fields summary')).toBeFocused();
          await page.keyboard.press('Enter');
          await expect(form.getByLabel(notes, { exact: true })).toBeHidden();
          await page.keyboard.press('Enter');
          const footer = panel.locator('.resultado-secondary');
          for (const button of await footer.getByRole('button').all())
            await button.click();
          await expect(form.getByLabel(notes, { exact: true })).toHaveValue(
            'Synthetic draft: preserve the negative decision.',
          );
          await footer.getByRole('button').first().click();
          await panel
            .getByRole('button', {
              name: locale === 'es' ? 'Cerrar resultado' : 'Close result',
              exact: true,
            })
            .click();
          await expect(panel).toHaveCount(0);
          if (width < 900) {
            await page.getByTestId('chat-bubble').click();
            await expect(page.locator('.live-chat-page')).toBeVisible();
            await page.keyboard.press('Escape');
            await expect(page.locator('.live-chat-page')).toBeHidden();
          }
          await page
            .getByRole('button', {
              name: `${locale === 'es' ? 'Ver paso' : 'View step'}: ${title}`,
              exact: true,
            })
            .click();
          await expect(
            form.getByRole('radio', { name: no, exact: true }),
          ).toBeChecked();
          await form.locator('.optional-fields summary').click();
          await expect(form.getByLabel(notes, { exact: true })).toHaveValue(
            'Synthetic draft: preserve the negative decision.',
          );
          const accessibility = await new AxeBuilder({ page })
            .include('.resultado-stage')
            .analyze();
          expect(accessibility.violations).toEqual([]);
          await save.scrollIntoViewIfNeeded();
          const buttonBox = (await save.boundingBox())!;
          const footerBox = (await footer.boundingBox())!;
          expect(
            buttonBox.y + buttonBox.height,
            'Save must be reachable above the footer',
          ).toBeLessThanOrEqual(footerBox.y);
          await page.screenshot({
            path: testInfo.outputPath('decision-with-draft.png'),
          });
          if (theme === 'dark') {
            await save.focus();
            await page.keyboard.press('Enter');
          } else {
            await save.click();
          }
          await expect(form).toHaveCount(0);
          const saved = await agent.get(run.id);
          expect(saved.steps[0]!.outputValues).toMatchObject({
            confirmed: false,
            notes: 'Synthetic draft: preserve the negative decision.',
          });
          await expect(panel).toHaveCount(0);
        } finally {
          await context.close();
        }
      });
    }
  }
}
