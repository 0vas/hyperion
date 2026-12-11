import { test, expect } from '@playwright/test';
import { appMenuTrigger, openAppMenu } from './app-menu';
import { mockConnectionHome } from './connection-fixtures';

for (const locale of ['es', 'en'] as const) {
  test(`theme toggle persists and keeps the narrow Desktop header usable (${locale})`, async ({
    page,
  }) => {
    await mockConnectionHome(page);
    await page.addInitScript(
      ({ locale }) => {
        if (sessionStorage.getItem('theme-toggle-initialized')) return;
        localStorage.setItem(
          'hyperion.preferences.v1',
          JSON.stringify({ theme: 'light', reduceMotion: true }),
        );
        localStorage.setItem('hyperion.language.v1', locale);
        sessionStorage.setItem('theme-toggle-initialized', 'true');
      },
      { locale },
    );
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto('/');

    const toggle = page.getByRole('button', {
      name: locale === 'es' ? 'Usar tema oscuro' : 'Use dark theme',
    });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect((await toggle.boundingBox())!.width).toBeGreaterThanOrEqual(40);
    expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(40);
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.connection-dot')).toBeInViewport({ ratio: 1 });
    const [toggleBox, menuBox] = await Promise.all([
      toggle.boundingBox(),
      appMenuTrigger(page).boundingBox(),
    ]);
    expect(toggleBox!.x + toggleBox!.width).toBeLessThanOrEqual(menuBox!.x);

    await toggle.focus();
    await page.keyboard.press('Space');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const lightToggle = page.getByRole('button', {
      name: locale === 'es' ? 'Usar tema claro' : 'Use light theme',
    });
    await expect(lightToggle).toHaveAttribute('aria-pressed', 'true');
    await expect(lightToggle).toBeFocused();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            JSON.parse(localStorage.getItem('hyperion.preferences.v1')!).theme,
        ),
      )
      .toBe('dark');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(lightToggle).toBeVisible();

    const menu = appMenuTrigger(page);
    await expect(menu).toBeInViewport({ ratio: 1 });
    await openAppMenu(page);
  });
}

test('theme toggle starts from the system appearance when no preference exists', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.removeItem('hyperion.preferences.v1'),
  );
  await page.emulateMedia({ colorScheme: 'dark' });
  await mockConnectionHome(page);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(
    page.getByRole('button', { name: 'Usar tema claro' }),
  ).toBeVisible();
});
