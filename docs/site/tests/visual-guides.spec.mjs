import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

test('reference stays concise and the repository download remains visible', () => {
  const readme = readFileSync(
    new URL('../../../README.md', import.meta.url),
    'utf8',
  );
  const visible = readme.replace(/<details[\s\S]*?<\/details>/g, '');
  expect(visible).toMatch(
    /\[Download Hyperion Desktop[^\]]*\]\(https:\/\/github.com\/0vas\/hyperion\/releases\//,
  );
  for (const locale of ['', 'en/']) {
    for (const guide of guides) {
      const source = readFileSync(
        new URL(`../${locale}guia/${guide}.md`, import.meta.url),
        'utf8',
      );
      for (const detail of source.matchAll(
        /<details[^>]*>\s*<summary>(.*?)<\/summary>([\s\S]*?)<\/details>/g,
      )) {
        expect(
          detail[2].trim().split(/\s+/).length,
          `${locale}${guide}: ${detail[1]}`,
        ).toBeLessThanOrEqual(350);
      }
    }
  }
});
const guides = [
  'primeros-pasos',
  'usar-el-flujo',
  'integraciones',
  'reanudacion',
];
for (const locale of ['es', 'en']) {
  for (const guide of guides) {
    test(`visual guide ${guide} ${locale}: readable, accessible and illustrated`, async ({
      page,
    }) => {
      await page.goto(
        `/hyperion/${locale === 'en' ? 'en/' : ''}guia/${guide}.html`,
      );
      const start = page.locator('.guide-start');
      await expect(start.locator('.guide-route > li')).toHaveCount(3);
      await expect(start.locator('figure')).toHaveCount(1);
      await expect(start.locator('figcaption')).toContainText(
        locale === 'en' ? 'synthetic' : 'sintético',
      );
      expect((await start.innerText()).split(/\s+/).length).toBeLessThan(260);
      const img = start.locator('img');
      await expect(img).toHaveAttribute('alt', /.{30,}/);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 500))
        .toBe(true);
      const details = page.locator('.guide-reference').first();
      await expect(details).not.toHaveAttribute('open', '');
      await details.locator('summary').focus();
      await page.keyboard.press('Enter');
      await expect(details).toHaveAttribute('open', '');
      if (guide === 'reanudacion') {
        const rows = details.locator('tbody tr');
        await expect(rows).toHaveCount(4);
        await expect(rows.nth(0)).toContainText('hyperion_wait');
        await expect(rows.nth(1)).toContainText('ACP');
        await expect(rows.nth(2)).toContainText('worker');
        await expect(rows.nth(2)).toContainText(
          locale === 'en' ? 'idempotent' : 'idempotente',
        );
        await expect(rows.nth(3)).toContainText(
          locale === 'en' ? 'Copy continuation' : 'Copiar continuación',
        );
        await expect(details).toContainText(
          locale === 'en'
            ? 'acceptance, not execution'
            : 'aceptación, no ejecución',
        );
      }
      await page.keyboard.press('Space');
      await expect(details).not.toHaveAttribute('open', '');
      for (const width of [390, 1440])
        for (const theme of ['light', 'dark']) {
          await page.setViewportSize({ width, height: 960 });
          await page.emulateMedia({
            colorScheme: theme,
            reducedMotion: 'reduce',
          });
          await page.evaluate(
            (dark) => document.documentElement.classList.toggle('dark', dark),
            theme === 'dark',
          );
          await details.locator('summary').click();
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          ).toBe(true);
          expect(
            (
              await new AxeBuilder({ page })
                .include('.vp-doc')
                .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
                .analyze()
            ).violations,
          ).toEqual([]);
          expect(
            await start.evaluate(
              (el) => el.getAnimations({ subtree: true }).length,
            ),
          ).toBe(0);
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({
            path: `../../test-results/docs/guide-${guide}-${locale}-${width}-${theme}.png`,
          });
          await details.locator('summary').scrollIntoViewIfNeeded();
          await page.screenshot({
            path: `../../test-results/docs/guide-reference-${guide}-${locale}-${width}-${theme}.png`,
          });
          await details.locator('summary').click();
        }
      // Same-page and fresh deep links open the containing disclosure.
      const id = await details.locator('h2[id]').getAttribute('id');
      await page.evaluate((id) => {
        location.hash = id;
      }, id);
      await expect(details).toHaveAttribute('open', '');
      await expect(details.locator('h2')).toBeVisible();
      await page.reload();
      await expect(details).toHaveAttribute('open', '');
      await start.locator('.guide-shot a').focus();
      await expect(start.locator('.guide-shot a')).toBeFocused();
      if (guide === 'reanudacion') {
        const lens = page.locator('.guide-lens');
        await lens.locator('.guide-points button').last().click();
        await expect(lens.locator('.guide-annotation')).toContainText(
          locale === 'en'
            ? 'without a registered durable connector'
            : 'sin un conector durable registrado',
        );
      }
    });
  }
}
