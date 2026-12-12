import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const publishedRelease = JSON.parse(
  readFileSync(new URL('../.vitepress/release.json', import.meta.url), 'utf8'),
);
const [releaseYear, releaseMonth, releaseDay, releaseMinute] =
  publishedRelease.version.split('.');
const releaseDatetime = `${releaseYear}-${releaseMonth}-${releaseDay}T${releaseMinute.slice(0, 2)}:${releaseMinute.slice(2)}:00Z`;

const pages = [
  '',
  'guia/primeros-pasos',
  'guia/usar-el-flujo',
  'guia/integraciones',
  'guia/reanudacion',
  'referencia/arquitectura',
  'referencia/limites',
  'contribuir',
  'despliegue',
];
/** EN birth-story slug differs from ES (`the-landscape` vs `el-paisaje`). */
const localePaths = [
  ...pages,
  ...pages.map((path) => `en/${path}`),
  'guia/el-paisaje',
  'en/guia/the-landscape',
];

async function openMobileNavigation(page, en = false) {
  const toggle = page.getByRole('banner').getByRole('button', {
    name: en ? 'Menu' : 'Navegación móvil',
    exact: true,
  });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#VPNavScreen')).toBeVisible();
}
test('all guides load under the Pages subpath with working internal links and no local service', async ({
  page,
  request,
}) => {
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(response.url());
  });
  page.on('request', (request) => {
    if (new URL(request.url()).port === '4317')
      failures.push('Documentation accessed the local application');
  });
  const links = new Set();
  const crossPageAnchors = new Set();
  for (const path of localePaths) {
    const response = await page.goto(
      `/hyperion/${path}${path && !path.endsWith('/') ? '.html' : ''}`,
    );
    expect(response.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    for (const href of await page
      .locator('a[href]')
      .evaluateAll((anchors) => anchors.map((a) => a.href))) {
      const url = new URL(href);
      if (url.origin !== 'http://127.0.0.1:4175') continue;
      expect(url.pathname).toMatch(/^\/hyperion\//);
      if (url.hash && url.pathname !== new URL(page.url()).pathname)
        crossPageAnchors.add(url.href);
      if (url.pathname === new URL(page.url()).pathname && url.hash)
        expect(
          await page
            .locator(
              `[id=${JSON.stringify(decodeURIComponent(url.hash.slice(1)))}]`,
            )
            .count(),
        ).toBeGreaterThan(0);
      url.hash = '';
      links.add(url.href);
    }
  }
  for (const href of links)
    expect((await request.get(href)).status(), href).toBe(200);
  const targetPages = new Map();
  for (const href of crossPageAnchors) {
    const url = new URL(href);
    const anchor = decodeURIComponent(url.hash.slice(1));
    url.hash = '';
    if (!targetPages.has(url.href))
      targetPages.set(url.href, await (await request.get(url.href)).text());
    expect(
      await page.evaluate(
        ({ html, anchor }) =>
          !!new DOMParser()
            .parseFromString(html, 'text/html')
            .getElementById(anchor),
        { html: targetPages.get(url.href), anchor },
      ),
      href,
    ).toBe(true);
  }
  expect(failures).toEqual([]);
});

for (const guide of [
  {
    locale: 'es',
    path: 'guia/el-paisaje',
    headings: [
      '1. En 2022, conversar fue la manera de conocer la IA.',
      '2. Con el tiempo, una consulta se convirtió en un encargo.',
      '3. Hyperion explora un lugar para el trabajo que continúa.',
      'Una interfaz para cuando el encargo continúa',
    ],
    approval: 'Mientras decides, la versión final espera.',
    limits: [
      'No es un sandbox del agente',
      'La evidencia contiene solo lo que se envía; no certifica que sea correcto.',
      'El silencio no es aprobación.',
      'MCP no despierta cualquier sesión de chat.',
    ],
    cta: 'Empieza con tu primer flujo',
  },
  {
    locale: 'en',
    path: 'en/guia/the-landscape',
    headings: [
      '1. In 2022, conversation was how we came to know AI.',
      '2. Over time, a question became an assignment.',
      '3. Hyperion explores a place for work that continues.',
      'An interface for when the assignment continues',
    ],
    approval: 'While you decide, the final version waits.',
    limits: [
      'It is not an agent sandbox',
      'Evidence contains only what is submitted; it does not certify correctness.',
      'Silence is not approval.',
      'MCP does not wake any arbitrary chat session.',
    ],
    cta: 'Start with your first workflow',
  },
]) {
  test(`landscape motivation, example and limits remain readable in ${guide.locale}`, async ({
    page,
  }) => {
    await page.goto(`/hyperion/${guide.path}.html`);
    const article = page.locator('.vp-doc');
    for (const heading of guide.headings) {
      await expect(
        article.getByRole('heading', { name: heading, level: 2 }),
      ).toHaveCount(1);
    }
    const story = article.locator('.landscape-story');
    await expect(story.locator('figure')).toHaveCount(3);
    await expect(story.locator('figcaption')).toHaveCount(3);
    await expect(story.locator('.ls-story-rail li')).toHaveCount(4);
    await expect(story.locator('.ls-story-rail li.is-current')).toHaveCount(1);
    await expect(story.locator('.ls-evolution > ol > li')).toHaveCount(3);
    await expect(
      story.locator('button, input, select, textarea, [role="button"]'),
    ).toHaveCount(0);
    await expect(story).toContainText(guide.approval);
    await expect(story.locator('.ls-chat-message')).toHaveCount(2);
    await expect(story.locator('.ls-chat-message').first()).toContainText('12');
    await expect(story.locator('.ls-chat-message').first()).toContainText('90');
    await expect(story.locator('.ls-chat-message.is-agent')).toContainText(
      'Hyperion',
    );
    await expect(story.locator('.ls-work-map li')).toHaveCount(3);
    await expect(story.locator('.ls-roles > li')).toHaveCount(3);
    await expect(story.locator('.ls-document')).toHaveCount(2);
    expect(
      await story.evaluate(
        (element) => element.getAnimations({ subtree: true }).length,
      ),
    ).toBe(0);
    const headingLevels = await article
      .locator('h1, h2, h3')
      .evaluateAll((headings) =>
        headings.map((heading) => Number(heading.tagName.slice(1))),
      );
    expect(headingLevels[0]).toBe(1);
    for (let index = 1; index < headingLevels.length; index++)
      expect(
        headingLevels[index] - headingLevels[index - 1],
      ).toBeLessThanOrEqual(1);
    expect((await article.innerText()).split(/\s+/).length).toBeLessThan(700);
    for (const limit of guide.limits)
      await expect(article).toContainText(limit);
    for (const destination of [
      'usar-el-flujo',
      'integraciones',
      'reanudacion',
      'limites',
    ]) {
      await expect(
        article.locator(`a[href$="/${destination}.html"]`),
      ).toHaveCount(1);
    }
    await expect(
      article.getByRole('link', { name: guide.cta, exact: true }),
    ).toHaveAttribute('href', /primeros-pasos/);

    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const theme of ['light', 'dark']) {
        await page.emulateMedia({
          colorScheme: theme,
          reducedMotion: 'reduce',
        });
        await page.evaluate((dark) => {
          document.documentElement.classList.toggle('dark', dark);
        }, theme === 'dark');
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBe(true);
        expect(
          (await new AxeBuilder({ page }).include('.vp-doc').analyze())
            .violations,
        ).toEqual([]);
        for (const scene of await story.locator('figure').all()) {
          const geometry = await scene.evaluate((figure) => {
            const bounds = figure.getBoundingClientRect();
            return {
              width: figure.clientWidth,
              scroll: figure.scrollWidth,
              overlaps: [
                ...figure.querySelectorAll(
                  '.ls-pair, .ls-roles, .ls-chapters, .ls-chat, .ls-work-map',
                ),
              ].some((group) => {
                const boxes = [...group.children].map((child) =>
                  child.getBoundingClientRect(),
                );
                return boxes.some((box, index) =>
                  boxes
                    .slice(index + 1)
                    .some(
                      (next) =>
                        box.left < next.right &&
                        box.right > next.left &&
                        box.top < next.bottom &&
                        box.bottom > next.top,
                    ),
                );
              }),
              contained: [
                ...figure.querySelectorAll('p, li, figcaption, h3'),
              ].every((el) => {
                const r = el.getBoundingClientRect();
                return r.left >= bounds.left - 1 && r.right <= bounds.right + 1;
              }),
            };
          });
          expect(geometry.scroll).toBeLessThanOrEqual(geometry.width);
          expect(geometry.contained).toBe(true);
          expect(geometry.overlaps).toBe(false);
        }
        for (const [index, scene] of (
          await story.locator('figure').all()
        ).entries()) {
          // Capture the document-space crop from scroll zero so the sticky
          // site navigation does not obscure the illustration in the evidence.
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({
            clip: await scene.boundingBox(),
            fullPage: true,
            path: `../../test-results/docs/landscape-${guide.locale}-${width}-${theme}-scene-${index + 1}.png`,
          });
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: `../../test-results/docs/landscape-${guide.locale}-${width}-${theme}.png`,
          fullPage: true,
        });
      }
    }
    const cta = article.getByRole('link', { name: guide.cta, exact: true });
    await cta.focus();
    await page.keyboard.press('Tab');
    await expect(article.locator('.landscape-cta-secondary')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(cta).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/guia\/primeros-pasos\.html$/);
  });
}

test('a new reader can find setup and search for retry', async ({ page }) => {
  await page.goto('/hyperion/');
  await page.getByRole('link', { name: 'Empezar', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('Tu primer flujo');
  await expect(
    page.getByRole('link', {
      name:
        publishedRelease.channel === 'beta'
          ? 'Descargar Hyperion Desktop Beta'
          : 'Descargar Hyperion Desktop',
      exact: true,
    }),
  ).toHaveAttribute(
    'href',
    `https://github.com/0vas/hyperion/releases/tag/v${publishedRelease.version}`,
  );
  await page.goto('/hyperion/en/guia/primeros-pasos.html');
  await expect(
    page.getByRole('link', {
      name: 'Download Hyperion Desktop Beta',
      exact: true,
    }),
  ).toHaveAttribute(
    'href',
    `https://github.com/0vas/hyperion/releases/tag/v${publishedRelease.version}`,
  );
  await page.getByRole('button', { name: /Search/ }).click();
  await page.locator('#localsearch-input').fill('Retry');
  await expect(page.locator('.VPLocalSearchBox a').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#localsearch-input')).not.toBeVisible();
});

test('mobile navigation and reading remain accessible in both themes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const theme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    for (const path of [
      '',
      'guia/primeros-pasos.html',
      'en/',
      'en/guia/primeros-pasos.html',
    ]) {
      await page.goto(`/hyperion/${path}`);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.screenshot({
        path: `../../test-results/docs/${theme}-${path.startsWith('en/') ? 'en-' : ''}${path.includes('primeros') ? 'guide' : 'home'}.png`,
        fullPage: true,
      });
    }
  }
  for (const en of [false, true]) {
    await page.goto(`/hyperion/${en ? 'en/' : ''}guia/primeros-pasos.html`);
    await openMobileNavigation(page, en);
    await page
      .getByRole('link', { name: en ? 'Guide' : 'Guía', exact: true })
      .click();
    await expect(page.locator('h1')).toContainText(
      en
        ? 'When AI stops answering and starts executing'
        : 'Cuando la IA deja de responder y empieza a ejecutar',
    );
    await expect(page.locator('#VPNavScreen')).not.toBeVisible();
  }
});

test('language switch preserves the page and English search stays in English', async ({
  page,
}) => {
  await page.goto('/hyperion/referencia/arquitectura.html');
  await page.getByRole('button', { name: /Cambiar idioma/ }).click();
  await page.getByRole('link', { name: 'English', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/referencia\/arquitectura.html/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Architecture');
  await page
    .getByRole('button', { name: /Search/ })
    .first()
    .click();
  await page.locator('#localsearch-input').fill('Retry');
  await expect(page.locator('.VPLocalSearchBox a').first()).toHaveAttribute(
    'href',
    /\/en\//,
  );
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Change language/ }).click();
  await page.getByRole('link', { name: 'Español', exact: true }).click();
  await expect(page).toHaveURL('/hyperion/referencia/arquitectura.html');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('branded pages offer direct installers and a working Archify viewer in both languages', async ({
  page,
}) => {
  for (const locale of ['', 'en/']) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`/hyperion/${locale}`);
    await page.screenshot({
      path: `../../test-results/docs/home-${locale ? 'en' : 'es'}-desktop.png`,
      fullPage: true,
    });
    await expect(
      page.getByRole('img', { name: /Hyperion.*solar/ }),
    ).toBeVisible();
    for (const [name, asset] of [
      ['macOS · Apple Silicon', 'mac-arm64.dmg'],
      ['Windows · x64', 'win-x64.exe'],
    ]) {
      await expect(
        page.getByRole('link', { name, exact: true }),
      ).toHaveAttribute(
        'href',
        `https://github.com/0vas/hyperion/releases/download/v${publishedRelease.version}/Hyperion-${publishedRelease.version}-${asset}`,
      );
    }
    await page.goto(`/hyperion/${locale}referencia/arquitectura.html`);
    await expect(
      page.frameLocator('iframe').locator('svg').first(),
    ).toBeVisible();
    await page.screenshot({
      path: `../../test-results/docs/architecture-${locale ? 'en' : 'es'}.png`,
      fullPage: true,
    });
    const fullViewer = page.getByRole('link', {
      name: locale ? 'Explore in Archify' : 'Explorar en Archify',
      exact: true,
    });
    await expect(fullViewer).toHaveAttribute('target', '_self');
    await Promise.all([
      page.waitForEvent(
        'request',
        (request) =>
          request.resourceType() === 'document' &&
          request.url().includes('/architecture/hyperion-'),
      ),
      fullViewer.click(),
    ]);
    await expect(page.locator('svg').first()).toBeVisible();
    await expect(page.locator('body')).toContainText('Hyperion');
  }
});

test('interactive quickstart teaches a human decision and review without a live agent', async ({
  page,
}) => {
  const requests = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/')) requests.push(request.url());
  });
  for (const en of [false, true]) {
    await page.goto(`/hyperion/${en ? 'en/' : ''}guia/primeros-pasos.html`);
    const demo = page.getByRole('region', {
      name: en ? 'Interactive example' : 'Ejemplo interactivo',
      exact: true,
    });
    await expect(demo).toContainText(en ? 'Simulation' : 'Simulación');
    await demo
      .getByRole('button', {
        name: en ? 'Create the plan' : 'Crear el plan',
        exact: true,
      })
      .click();
    await expect(
      demo.getByRole('button', {
        name: en ? 'Save answer' : 'Guardar respuesta',
        exact: true,
      }),
    ).toBeDisabled();
    await demo
      .getByLabel(
        en ? 'Who is the guide for?' : '¿A quién va dirigida la guía?',
        { exact: true },
      )
      .selectOption('team');
    await demo
      .getByRole('button', {
        name: en ? 'Save answer' : 'Guardar respuesta',
        exact: true,
      })
      .click();
    await expect(demo).toContainText(
      en ? 'Welcome to the team' : 'Bienvenido al equipo',
    );
    await demo
      .getByRole('button', {
        name: en ? 'Approve draft' : 'Aprobar borrador',
        exact: true,
      })
      .click();
    await expect(demo.getByRole('status')).toContainText(
      en ? 'Example completed' : 'Ejemplo completado',
    );
    await demo
      .getByRole('button', {
        name: en ? 'Restart example' : 'Reiniciar ejemplo',
        exact: true,
      })
      .click();
    await expect(
      demo.getByRole('button', {
        name: en ? 'Create the plan' : 'Crear el plan',
        exact: true,
      }),
    ).toBeVisible();
  }
  expect(requests).toEqual([]);
});

test('home motion can be paused and respects reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/hyperion/');
  const motion = page.locator('.home-motion .link-current').first();
  await expect(motion).toHaveCSS('animation-play-state', 'running');
  await page
    .getByRole('button', { name: 'Pausar animación', exact: true })
    .click();
  await expect(motion).toHaveCSS('animation-play-state', 'paused');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(motion).toHaveCSS('animation-name', 'none');
});

test('demo forms, evidence and review stay accessible in narrow layouts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const theme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    for (const en of [false, true]) {
      await page.goto(`/hyperion/${en ? 'en/' : ''}guia/primeros-pasos.html`);
      const demo = page.getByRole('region', {
        name: en ? 'Interactive example' : 'Ejemplo interactivo',
        exact: true,
      });
      await demo
        .getByRole('button', {
          name: en ? 'Create the plan' : 'Crear el plan',
          exact: true,
        })
        .click();
      await demo.getByRole('combobox').selectOption('users');
      await demo.getByRole('combobox').focus();
      await page.keyboard.press('Tab');
      await expect(
        demo.getByRole('button', {
          name: en ? 'Save answer' : 'Guardar respuesta',
          exact: true,
        }),
      ).toBeFocused();
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.keyboard.press('Enter');
      await demo.locator('summary').first().click();
      await expect(demo.locator('dd').first()).toHaveText(
        en ? 'new users' : 'nuevos usuarios',
      );
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze()
        ).violations,
      ).toEqual([]);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await demo.screenshot({
        path: `../../test-results/docs/demo-review-${theme}-${en ? 'en' : 'es'}.png`,
      });
    }
  }
});

test('the demo uses the Hyperion canvas and keeps SVG task states in sync', async ({
  page,
}) => {
  await page.goto('/hyperion/guia/primeros-pasos.html');
  const demo = page.getByRole('region', {
    name: 'Ejemplo interactivo',
    exact: true,
  });
  await expect(demo.locator('.product-canvas')).toBeVisible();
  await demo
    .getByRole('button', { name: 'Crear el plan', exact: true })
    .click();
  await expect(demo.locator('[data-task="audience"]').first()).toHaveAttribute(
    'data-state',
    'waiting',
  );
  await demo.getByRole('combobox').selectOption('team');
  await demo
    .getByRole('button', { name: 'Guardar respuesta', exact: true })
    .click();
  await expect(demo.locator('[data-task="draft"]').first()).toHaveAttribute(
    'data-state',
    'completed',
  );
  await expect(demo.locator('[data-task="review"]').first()).toHaveAttribute(
    'data-state',
    'waiting',
  );
  await demo
    .getByRole('button', { name: 'Aprobar borrador', exact: true })
    .click();
  await expect(demo.locator('[data-task="review"]').first()).toHaveAttribute(
    'data-state',
    'completed',
  );
});

test('quickstart offers specific use cases, copyable prompts and source commands', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  for (const en of [false, true]) {
    await page.goto(`/hyperion/${en ? 'en/' : ''}guia/primeros-pasos.html`);
    await page
      .getByRole('button', {
        name: en ? 'Code review' : 'Revisión de código',
        exact: true,
      })
      .click();
    await page
      .getByRole('button', {
        name: en ? 'Copy request' : 'Copiar petición',
        exact: true,
      })
      .click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      en ? 'Use Hyperion to review' : 'Usa Hyperion para revisar',
    );
    await page
      .getByText(en ? 'Try it from source' : 'Probar desde el código fuente', {
        exact: true,
      })
      .click();
    await expect(
      page.locator('pre').filter({ hasText: 'npm run build' }),
    ).toBeVisible();
  }
});

test('video landing uses a centered headline, wide product view and controllable media', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const en of [false, true]) {
    await page.goto(`/hyperion/${en ? 'en/' : ''}`);
    const hero = page.locator('.landscape-hero');
    await expect(hero.locator('.cinema-menu')).toHaveCount(0);
    await expect(hero.locator('.landscape-copy .landscape-motion')).toHaveCount(
      1,
    );
    const title = await hero.locator('h1').boundingBox();
    expect(Math.abs(title.x + title.width / 2 - 720)).toBeLessThan(5);
    expect(
      (await hero.locator('.landscape-product').boundingBox()).width,
    ).toBeGreaterThan(1000);
    const video = page.locator('.cinema-video').first();
    await expect(page.locator('.cinema-video')).toHaveCount(2);
    await expect(video).toHaveAttribute('src', /cloudfront.*mp4/);
    await expect(video).toHaveJSProperty('muted', true);
    await expect(video).toHaveJSProperty('loop', false);
    await hero
      .getByRole('button', {
        name: en ? 'Pause background' : 'Pausar fondo',
        exact: true,
      })
      .click();
    await expect(video).toHaveJSProperty('paused', true);
    await expect(
      hero.getByRole('button', {
        name: en ? 'Resume background' : 'Reanudar fondo',
      }),
    ).toHaveAttribute('aria-pressed', 'true');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(video).not.toHaveAttribute('src');
    await expect(hero.locator('.headline-active .headline-accent')).toHaveCSS(
      'animation-name',
      'none',
    );
    await expect(hero.locator('.headline-active')).toHaveText(
      en ? 'Your ideas.In motion.' : 'Tus ideas.En movimiento.',
    );
    await expect(hero.locator('.headline-active .headline-caret')).toHaveCount(
      0,
    );
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.screenshot({
      path: `../../test-results/docs/cinema-${en ? 'en' : 'es'}.png`,
    });
    await hero
      .getByRole('link', {
        name: en ? 'Try the canvas' : 'Probar el canvas',
        exact: true,
      })
      .click();
    await expect(
      page.getByRole('region', {
        name: en ? 'Interactive example' : 'Ejemplo interactivo',
        exact: true,
      }),
    ).toBeInViewport();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
});

test('birth story page and home teaser ship in both languages with static diagrams', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/hyperion/');
  await expect(page.locator('.landscape-hero')).toBeVisible();
  const teaser = page.locator('.landscape-teaser');
  await expect(teaser.getByRole('heading', { level: 2 })).toHaveText(
    'Del chat que responde al proceso que guías',
  );
  await expect(
    teaser.getByRole('link', { name: 'Leer el paisaje', exact: true }),
  ).toHaveAttribute('href', '/hyperion/guia/el-paisaje.html');
  await expect(teaser.locator('.landscape-compare.compact')).toBeVisible();
  await expect(teaser.locator('.scanner-scroll-track')).toHaveCount(0);
  const immersion = teaser.locator('.scanner-immersion');
  await expect(immersion).toHaveAttribute('data-scrub', 'page');
  await expect(immersion).toHaveAttribute('data-scrub-gate', 'viewport');
  await expect(immersion).toHaveAttribute('data-beam-dir', 'ltr');
  await expect(immersion).toHaveAttribute('data-scrub-reading', 'band');
  const stage = teaser.locator('.scanner-stage');
  await expect(stage).toBeVisible();
  await expect(stage).toHaveAttribute('data-scanner', 'distill');
  await expect(stage).toHaveAttribute('data-cards', '1');
  await expect(stage).toHaveAttribute('data-scrub', 'page');
  await expect(stage).toHaveAttribute('data-beam-dir', 'ltr');
  await expect(stage).toHaveAttribute('data-scrub-reading', 'band');
  const scrubGate = Number(await stage.getAttribute('data-scrub-gate'));
  const scrubEnd = Number(await stage.getAttribute('data-scrub-end'));
  expect(scrubGate).toBeGreaterThan(scrubEnd);
  // Slower dissolve needs a wider reading-height band than #95's ~0.08.
  expect(scrubGate - scrubEnd).toBeGreaterThanOrEqual(0.14);
  expect(scrubGate - scrubEnd).toBeLessThanOrEqual(0.22);
  expect(scrubEnd).toBeGreaterThanOrEqual(0.22);
  expect(scrubGate).toBeLessThanOrEqual(0.48);
  await expect(teaser.locator('.scanner-beam')).toBeVisible();
  await expect(teaser.locator('.scanner-badge')).toHaveCount(0);
  await expect(teaser.getByText('Estado visible')).toHaveCount(0);
  await expect(teaser.locator('.scanner-slot')).toHaveCount(1);
  await expect(teaser.locator('.scanner-slot.single')).toBeVisible();
  await expect(
    teaser.locator('.scanner-slot .chat-face.sim-chat'),
  ).toBeVisible();
  await expect(
    teaser.locator('.scanner-slot .flow-face.sim-canvas'),
  ).toBeAttached();
  await expect(teaser.locator('.sim-canvas')).toHaveAttribute(
    'data-canvas-compose',
    'dense',
  );
  await expect(teaser.locator('.sim-composer')).toBeVisible();
  await expect(teaser.locator('.sim-canvas-chrome')).toBeAttached();
  await expect(teaser.locator('.sim-canvas-lane li')).toHaveCount(5);
  await expect(teaser.locator('.sim-event.start')).toBeAttached();
  await expect(teaser.locator('.sim-event.end')).toBeAttached();
  await expect(teaser.locator('.sim-bpmn-event')).toHaveCount(2);
  await expect(teaser.locator('.sim-task-card')).toHaveCount(3);
  await expect(teaser.locator('.sim-ribbon')).toHaveCount(4);
  await expect(teaser.locator('.sim-evidence')).toBeAttached();
  // #96 scrub walls stay intact.
  await expect(stage).toHaveAttribute('data-scrub-gate', '0.42');
  await expect(stage).toHaveAttribute('data-scrub-end', '0.24');
  await expect(stage).toHaveAttribute('data-beam-dir', 'ltr');
  await expect(teaser.locator('.scanner-hint')).toContainText(/Scroll/i);
  await expect(teaser.locator('.sim-canvas-lane li').first()).toHaveCSS(
    'animation-name',
    'none',
  );
  await expect(teaser.getByText(/Distill|Kessler/i)).toHaveCount(0);
  const slot = teaser.locator('.scanner-slot.single');
  const before = await stage.getAttribute('data-scanned');
  await page.waitForTimeout(400);
  await expect
    .poll(async () => stage.getAttribute('data-scanned'))
    .toBe(before);
  await page.evaluate(() => {
    window.__hyperionScanner?.scrubBy(-220);
  });
  await expect
    .poll(async () => Number(await stage.getAttribute('data-scanned')))
    .toBeGreaterThan(Number(before || 0));
  const mid = await stage.getAttribute('data-scanned');
  const midBeam = await stage.getAttribute('data-beam-x');
  await expect
    .poll(async () => Number(await stage.getAttribute('data-beam-x')))
    .toBeGreaterThan(Number(before || 0));
  await page.evaluate(() => {
    window.__hyperionScanner?.scrubBy(440);
  });
  await expect
    .poll(async () => stage.getAttribute('data-scanned'))
    .not.toBe(mid);
  await expect
    .poll(async () => Number(await stage.getAttribute('data-beam-x')))
    .toBeLessThan(Number(midBeam || 9999));
  // Approaching: stage visible but above reading-height gate → scrub stays 0.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect
    .poll(async () =>
      page.locator('.scanner-stage').getAttribute('data-scrub-armed'),
    )
    .toBe('false');
  await expect
    .poll(async () => Number(await stage.getAttribute('data-scanned')))
    .toBe(0);
  await page.evaluate((gate) => {
    const stageNode = document.querySelector('.scanner-stage');
    if (!stageNode) return;
    const approachTop = window.innerHeight * (gate + 0.12);
    const y =
      window.scrollY + stageNode.getBoundingClientRect().top - approachTop;
    window.scrollTo(0, Math.max(0, y));
  }, scrubGate);
  await expect
    .poll(async () =>
      page.locator('.scanner-stage').getAttribute('data-scrub-armed'),
    )
    .toBe('false');
  await expect
    .poll(async () => Number(await stage.getAttribute('data-scanned')))
    .toBe(0);
  const atApproachBeam = await stage.getAttribute('data-beam-x');
  // Past reading-height gate: beam advances right while stage is still in band.
  await page.evaluate((gate) => {
    const stageNode = document.querySelector('.scanner-stage');
    if (!stageNode) return;
    const midTop = window.innerHeight * (gate - 0.02);
    const y = window.scrollY + stageNode.getBoundingClientRect().top - midTop;
    window.scrollTo(0, Math.max(0, y));
  }, scrubGate);
  await expect
    .poll(async () =>
      page.locator('.scanner-stage').getAttribute('data-scrub-armed'),
    )
    .toBe('true');
  await expect
    .poll(async () => Number(await stage.getAttribute('data-beam-x')))
    .toBeGreaterThan(Number(atApproachBeam || 0));
  await expect
    .poll(async () => Number(await stage.getAttribute('data-scanned')))
    .toBeGreaterThan(0);
  // End state via scrubBy: full Hyperion with beam on the right; card fixed.
  await page.evaluate(() => {
    window.__hyperionScanner?.scrubBy(-5000);
  });
  await expect
    .poll(async () => {
      const bx = Number(await stage.getAttribute('data-beam-x'));
      const scanned = Number(await stage.getAttribute('data-scanned'));
      return { bx, scanned, near: Math.abs(bx - scanned) <= 2 && bx > 100 };
    })
    .toMatchObject({ near: true });
  await expect(slot).toHaveCSS('transform', /matrix|translate/);
  // End-of-scrub via page scroll completes at reading height (not past it).
  await page.evaluate((end) => {
    const stageNode = document.querySelector('.scanner-stage');
    if (!stageNode) return;
    const endTop = window.innerHeight * end;
    const y = window.scrollY + stageNode.getBoundingClientRect().top - endTop;
    window.scrollTo(0, Math.max(0, y));
  }, scrubEnd);
  await expect
    .poll(async () => Number(await stage.getAttribute('data-scanned')))
    .toBeGreaterThan(100);
  const endFrame = await page.evaluate(() => {
    const stageNode = document.querySelector('.scanner-stage');
    if (!stageNode) return null;
    const rect = stageNode.getBoundingClientRect();
    return {
      top: rect.top,
      bottom: rect.bottom,
      vh: window.innerHeight,
      scanned: stageNode.getAttribute('data-scanned'),
      beamX: stageNode.getAttribute('data-beam-x'),
      gate: Number(stageNode.getAttribute('data-scrub-gate')),
      end: Number(stageNode.getAttribute('data-scrub-end')),
    };
  });
  expect(endFrame).not.toBeNull();
  expect(endFrame.top / endFrame.vh).toBeGreaterThanOrEqual(
    endFrame.end - 0.04,
  );
  expect(endFrame.top / endFrame.vh).toBeLessThanOrEqual(endFrame.gate + 0.02);
  expect(endFrame.bottom).toBeGreaterThan(endFrame.vh * 0.4);
  expect(Number(endFrame.beamX)).toBeGreaterThan(100);
  await teaser
    .getByRole('link', { name: 'Leer el paisaje', exact: true })
    .click();
  await expect(page.locator('h1')).toContainText(
    'Cuando la IA deja de responder y empieza a ejecutar',
  );
  await expect(
    page.getByText(
      'En 2022, cuando ChatGPT llegó al gran público, la IA entró en la vida cotidiana como consultora. Escribías una pregunta; llegaba una respuesta; seguía otra pregunta. El hilo crecía y, al final, parecía que habías pensado algo con alguien.',
      { exact: true },
    ),
  ).toBeVisible();
  await expect(page.locator('.landscape-compare')).toHaveCount(0);
  await expect(page.locator('.scanner-stage')).toHaveCount(0);
  await expect(page.getByText(/Distill|Kessler/i)).toHaveCount(0);
  await expect(page.locator('.landscape-story figure')).toHaveCount(3);
  await expect(
    page.getByRole('link', {
      name: 'Empieza con tu primer flujo',
      exact: true,
    }),
  ).toHaveAttribute('href', /primeros-pasos/);
  await expect(
    page
      .locator('.VPSidebar')
      .getByRole('link', { name: 'El paisaje', exact: true }),
  ).toBeVisible();
  await page.goto('/hyperion/en/');
  const enTeaser = page.locator('.landscape-teaser');
  await expect(
    enTeaser.getByRole('link', { name: 'Read the landscape', exact: true }),
  ).toHaveAttribute('href', '/hyperion/en/guia/the-landscape.html');
  await expect(enTeaser.locator('.scanner-stage')).toHaveAttribute(
    'data-cards',
    '1',
  );
  await expect(enTeaser.locator('.scanner-stage')).toHaveAttribute(
    'data-scrub',
    'page',
  );
  await expect(enTeaser.locator('.sim-chat')).toBeVisible();
  await expect(enTeaser.locator('.scanner-hint')).toContainText(/Scroll/i);
  await expect(enTeaser.locator('.sim-event.start')).toBeAttached();
  await expect(enTeaser.locator('.sim-task-card')).toHaveCount(3);
  await expect(enTeaser.locator('.scanner-badge')).toHaveCount(0);
  await expect(enTeaser.getByText('Visible state')).toHaveCount(0);
  await enTeaser
    .getByRole('link', { name: 'Read the landscape', exact: true })
    .click();
  await expect(page.locator('h1')).toContainText(
    'When AI stops answering and starts executing',
  );
  await expect(page.locator('.landscape-compare')).toHaveCount(0);
  await expect(page.locator('.scanner-stage')).toHaveCount(0);
  await expect(page.getByText(/Distill|Kessler/i)).toHaveCount(0);
  await expect(
    page.getByRole('heading', {
      name: '3. Hyperion explores a place for work that continues.',
    }),
  ).toBeVisible();
  await expect(page.locator('.landscape-story figure')).toHaveCount(3);
  await expect(
    page
      .locator('.VPSidebar')
      .getByRole('link', { name: 'The landscape', exact: true }),
  ).toBeVisible();
});

for (const { path, first, next, pause, resume } of [
  {
    path: '/hyperion/',
    first: ['Tus ideas.', 'En movimiento.'],
    next: ['De un chat.', 'A un plan.'],
    pause: 'Pausar fondo',
    resume: 'Reanudar fondo',
  },
  {
    path: '/hyperion/en/',
    first: ['Your ideas.', 'In motion.'],
    next: ['From a chat.', 'To a plan.'],
    pause: 'Pause background',
    resume: 'Resume background',
  },
]) {
  test(`hero headline records phrase transitions and freezes on pause or reduced motion: ${path}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.clock.install();
    await page.goto(path);
    const title = page.locator('#landscape-title');
    const active = title.locator('.headline-active');
    const live = page.locator('.headline-live');
    await expect(title).toBeVisible();
    await expect(active).toHaveText(first.join(''));
    await expect(title).toHaveAttribute('aria-label', first.join(' '));
    await expect(active).toHaveAttribute('aria-hidden', 'true');
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(live).toHaveText(first.join(' '));

    // The empty gap is only 400 ms. Capture DOM transitions and their geometry
    // together; polling the current text can miss the entire gap between samples.
    const observation = await title.evaluateHandle((heading) => {
      const text = heading.querySelector('.headline-active');
      const announcement =
        heading.parentElement.querySelector('.headline-live');
      const samples = [];
      const record = () => {
        samples.push({
          text: text.innerText.replace(/\s+/g, ''),
          height: heading.getBoundingClientRect().height,
          label: heading.getAttribute('aria-label'),
          announcement: announcement.textContent,
        });
      };
      const observer = new MutationObserver(record);
      observer.observe(text, {
        childList: true,
        characterData: true,
        subtree: true,
      });
      observer.observe(announcement, {
        childList: true,
        characterData: true,
        subtree: true,
      });
      record();
      return { samples, disconnect: () => observer.disconnect() };
    });
    try {
      await expect
        .poll(
          () =>
            observation.evaluate(
              ({ samples }, label) =>
                samples.some(
                  (sample) =>
                    sample.text === label.replace(/\s+/g, '') &&
                    sample.announcement === label,
                ),
              next.join(' '),
            ),
          { timeout: 12_000 },
        )
        .toBe(true);
      const samples = await observation.evaluate(({ samples }) => samples);
      expect(samples.some(({ text }) => text === '')).toBe(true);
      const heightBefore = samples[0].height;
      expect(heightBefore).toBeGreaterThan(0);
      for (const sample of samples) {
        expect(Math.abs(sample.height - heightBefore)).toBeLessThan(2);
        expect(sample.label).toBe(first.join(' '));
      }
    } finally {
      await observation.evaluate(({ disconnect }) => disconnect());
      await observation.dispose();
    }

    await page.getByRole('button', { name: pause, exact: true }).click();
    await expect(active).toHaveText(first.join(''));
    await expect(active.locator('.headline-caret')).toHaveCount(0);
    // Advance browser timers beyond a whole phrase cycle without a wall-clock sleep.
    await page.clock.runFor(6000);
    await expect(active).toHaveText(first.join(''));
    await expect(active.locator('.headline-caret')).toHaveCount(0);

    // Release manual pause before reduced motion hides the motion control.
    await page.getByRole('button', { name: resume, exact: true }).click();
    await expect(
      page.getByRole('button', { name: pause, exact: true }),
    ).toBeVisible();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(active).toHaveText(first.join(''));
    await expect(active.locator('.headline-caret')).toHaveCount(0);
    await page.clock.runFor(6000);
    await expect(active).toHaveText(first.join(''));
    await expect(active.locator('.headline-caret')).toHaveCount(0);
    await expect(title).toHaveAttribute('aria-label', first.join(' '));
  });
}

test('cinematic landing stays readable in split windows and small phones', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 820, 1024]) {
    await page.setViewportSize({ width, height: 768 });
    await page.goto('/hyperion/');
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const hero = page.locator('.landscape-hero');
    for (const selector of ['h1', '.landscape-actions', '.landscape-product']) {
      const bounds = await hero.locator(selector).boundingBox();
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    }
    if (width === 320) {
      await openMobileNavigation(page);
      await page.getByRole('link', { name: 'Guía', exact: true }).click();
      await expect(page.locator('h1')).toContainText(
        'Cuando la IA deja de responder y empieza a ejecutar',
      );
    } else {
      await page.screenshot({
        path: `../../test-results/docs/cinema-split-${width}.png`,
      });
    }
  }
});

test('video failure keeps the poster, navigation and download actions usable', async ({
  page,
}) => {
  await page.route('https://d8j0ntlcm91z4.cloudfront.net/**', (route) =>
    route.abort(),
  );
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const failure = page.waitForEvent(
    'requestfailed',
    (request) =>
      new URL(request.url()).hostname === 'd8j0ntlcm91z4.cloudfront.net',
  );
  await page.goto('/hyperion/');
  await failure;
  const video = page.locator('.cinema-video').first();
  await expect(page.locator('.cinema-video')).toHaveCount(2);
  await expect(video).not.toHaveAttribute('src');
  await expect(video).toHaveAttribute(
    'poster',
    '/hyperion/brand/cinema-poster.svg',
  );
  await expect(page.locator('#landscape-title .headline-active')).toHaveText(
    'Tus ideas.En movimiento.',
  );
  await page
    .getByRole('link', { name: 'Descargar Hyperion', exact: true })
    .click();
  await expect(
    page.getByRole('link', { name: 'macOS · Apple Silicon', exact: true }),
  ).toBeInViewport();
});

test('home theme switch changes the actual page and preserves it across navigation', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const en of [false, true]) {
    await page.goto(`/hyperion/${en ? 'en/' : ''}`);
    await expect(page.locator('.cinema-guides')).toHaveCount(0);
    const title = page.locator('#landscape-title');
    const lightColor = await title.evaluate((el) => getComputedStyle(el).color);
    const themeSwitch = page.getByRole('switch', {
      name: en ? 'Appearance' : 'Cambiar tema',
      exact: true,
    });
    await expect(themeSwitch).toHaveAttribute('aria-checked', 'false');
    await themeSwitch.click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(title).not.toHaveCSS('color', lightColor);
    const darkColor = await title.evaluate((el) => getComputedStyle(el).color);
    await expect(themeSwitch).toHaveAttribute('aria-checked', 'true');
    await themeSwitch.click();
    await expect(themeSwitch).toHaveAttribute('aria-checked', 'false');
    await expect(title).toHaveCSS('color', lightColor);
    await page.reload();
    await expect(title).toHaveCSS('color', lightColor);
    await expect(title).not.toHaveCSS('color', darkColor);
    await page
      .getByRole('link', {
        name: en ? 'Contribute' : 'Contribuir',
        exact: true,
      })
      .click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  }
});

test('repository is discoverable with Shields badges and SVG actions in both languages', async ({
  page,
}) => {
  for (const en of [false, true]) {
    await page.goto(`/hyperion/${en ? 'en/' : ''}`);
    const badges = page.locator('.project-badges img');
    await expect(badges).toHaveCount(3);
    for (const badge of await badges.all())
      await expect(badge).toHaveAttribute(
        'src',
        /^https:\/\/img\.shields\.io\//,
      );
    await expect(page.locator('.landscape-primary svg')).toHaveCount(2);
    await page.goto(`/hyperion/${en ? 'en/' : ''}contribuir.html`);
    const repo = page.getByRole('link', {
      name: en ? 'Open repository on GitHub' : 'Abrir repositorio en GitHub',
      exact: true,
    });
    await expect(repo).toBeVisible();
    await expect(repo).toHaveAttribute(
      'href',
      'https://github.com/0vas/hyperion',
    );
    await expect(repo.locator('svg')).toHaveCount(2);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const theme of ['light', 'dark']) {
        await page.emulateMedia({
          colorScheme: theme,
          reducedMotion: 'reduce',
        });
        if (theme === 'dark')
          await expect(page.locator('html')).toHaveClass(/dark/);
        else await expect(page.locator('html')).not.toHaveClass(/dark/);
        await expect(page.locator('.vp-doc .lang').first()).toHaveText('sh');
        expect(
          (
            await new AxeBuilder({ page })
              .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
              .analyze()
          ).violations,
        ).toEqual([]);
        await page.screenshot({
          path: `../../test-results/docs/contribute-${theme}-${en ? 'en' : 'es'}-${width}.png`,
        });
      }
    }
  }
});

test('downloads identify platforms and illustrated guides reveal contextual annotations', async ({
  page,
}) => {
  for (const locale of ['', 'en/']) {
    await page.goto(`/hyperion/${locale}`);
    await expect(
      page.locator('.download-card svg[data-platform="macos"]'),
    ).toHaveCount(1);
    await expect(
      page.locator('.download-card svg[data-platform="windows"]'),
    ).toHaveCount(1);
    for (const guide of ['guia/usar-el-flujo', 'guia/reanudacion']) {
      await page.goto(`/hyperion/${locale}${guide}.html`);
      const lens = page.locator('.guide-lens');
      await expect(lens).toBeVisible();
      const buttons = lens.getByRole('button');
      await expect(buttons).toHaveCount(3);
      const initial = await lens.locator('.guide-annotation').innerText();
      await buttons.nth(2).focus();
      await page.keyboard.press('Enter');
      await expect(buttons.nth(2)).toHaveAttribute('aria-pressed', 'true');
      await expect(lens.locator('.guide-annotation')).not.toHaveText(initial);
      for (const theme of ['light', 'dark']) {
        await page.emulateMedia({
          colorScheme: theme,
          reducedMotion: 'reduce',
        });
        await page.setViewportSize({ width: 390, height: 844 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        expect(
          (
            await new AxeBuilder({ page })
              .include('.guide-lens')
              .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
              .analyze()
          ).violations,
        ).toEqual([]);
      }
    }
  }
});

test('slow external badges do not block the landing page', async ({ page }) => {
  const pending = [];
  await page.route('https://img.shields.io/**', (route) => pending.push(route));
  try {
    await page.goto('/hyperion/', { waitUntil: 'load', timeout: 5000 });
    await expect(page.locator('h1')).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Descargar Hyperion', exact: true }),
    ).toBeVisible();
  } finally {
    await Promise.allSettled(pending.map((route) => route.abort()));
  }
});

test('home explores six goals with isolated decisions and copyable requests', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  for (const en of [false, true]) {
    await page.goto(`/hyperion/${en ? 'en/' : ''}`);
    await expect(
      page.getByText(
        en
          ? 'The same request can open different paths.'
          : 'Una misma petición puede abrir caminos distintos.',
      ),
    ).toBeVisible();
    const explorer = page.getByRole('region', {
      name: en ? 'Explore use cases' : 'Explora los casos de uso',
      exact: true,
    });
    await expect(explorer).toBeVisible();
    await expect(explorer.locator('.goal-kicker')).toHaveText(
      en ? 'ONE REQUEST, DIFFERENT PATHS' : 'UNA PETICIÓN, DISTINTOS CAMINOS',
    );
    await expect(
      explorer.locator('.goal-preview-title span').last(),
    ).toHaveText(en ? 'Simulation · not running' : 'Simulación · no ejecuta');
    const categories = explorer.locator('.goal-categories button');
    await expect(categories).toHaveCount(6);
    const prompts = new Set();
    for (let i = 0; i < 6; i++) {
      await categories.nth(i).click();
      await expect(explorer.locator('.goal-output')).toHaveCount(0);
      await expect(explorer.locator('.goal-flow')).toBeVisible();
      prompts.add(await explorer.locator('.goal-prompt').innerText());
      await explorer.locator('.goal-choices button').last().focus();
      await page.keyboard.press('Enter');
      await expect(explorer.locator('.goal-output')).toBeVisible();
      await expect(explorer.locator('.goal-flow')).toHaveClass(/is-settled/);
      await expect(
        explorer.locator(
          '.goal-fork-lane.is-active-branch, .goal-node.state-active, .goal-parallel',
        ),
      ).not.toHaveCount(0);
      await expect(
        explorer.locator('.goal-choices button').last(),
      ).toHaveAttribute('aria-pressed', 'true');
      await explorer
        .getByRole('button', {
          name: en ? 'Copy request' : 'Copiar petición',
          exact: true,
        })
        .click();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        await explorer.locator('.goal-prompt').innerText(),
      );
    }
    expect(prompts.size).toBe(6);
    // Operar: asymmetric short vs long end
    await categories.nth(4).click();
    await explorer.locator('.goal-choices button').first().click();
    await expect(
      explorer.locator('.goal-fork-lane.is-active-branch'),
    ).toContainText(en ? 'Document hypotheses' : 'Documentar diagnóstico');
    await expect(
      explorer.locator('.goal-fork-lane.is-alt-branch'),
    ).toContainText(en ? 'Prepare a fix' : 'Preparar corrección');
    // Coordinar: sequence vs parallel join
    await categories.nth(5).click();
    await explorer.locator('.goal-choices button').first().click();
    await expect(explorer.locator('.goal-flow')).toContainText(
      en ? 'Review code' : 'Revisar código',
    );
    await expect(explorer.locator('.goal-parallel')).toHaveCount(0);
    await explorer
      .getByRole('button', {
        name: en ? 'Reset example' : 'Reiniciar ejemplo',
        exact: true,
      })
      .click();
    await explorer.locator('.goal-choices button').last().click();
    await expect(explorer.locator('.goal-parallel')).toBeVisible();
    await expect(
      explorer.locator('.goal-gateway.kind-parallelJoin'),
    ).toBeVisible();
    await explorer
      .getByRole('button', {
        name: en ? 'Reset example' : 'Reiniciar ejemplo',
        exact: true,
      })
      .click();
    await expect(explorer.locator('.goal-output')).toHaveCount(0);
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 390, height: 844 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(
        (
          await new AxeBuilder({ page })
            .include('.goal-explorer')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze()
        ).violations,
      ).toEqual([]);
    }
  }
});

test('floating navigation keeps a generated brand and working actions across layouts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const en of [false, true]) {
    await page.goto(`/hyperion/${en ? 'en/' : ''}`);
    const nav = page.locator('.VPNavBar');
    await expect(nav.locator('.logo')).toHaveAttribute(
      'src',
      /brand\/hyperion-titan\.png$/,
    );
    await expect(nav.locator('.logo')).toHaveJSProperty('complete', true);
    expect(
      await nav.locator('.logo').evaluate((img) => img.naturalWidth),
    ).toBeGreaterThan(0);
    await expect(nav.locator('.wrapper > .container')).toHaveCSS(
      'border-radius',
      '20px',
    );
    const initial = await nav
      .locator('.wrapper > .container')
      .evaluate((el) => getComputedStyle(el).boxShadow);
    await page.evaluate(() => scrollTo(0, 600));
    await expect(nav).not.toHaveClass(/\btop\b/);
    await expect(nav.locator('.wrapper > .container')).not.toHaveCSS(
      'box-shadow',
      initial,
    );
    await nav
      .getByRole('link', {
        name: en ? 'Try Hyperion' : 'Probar Hyperion',
        exact: true,
      })
      .click();
    await expect(
      page.getByRole('region', {
        name: en ? 'Interactive example' : 'Ejemplo interactivo',
        exact: true,
      }),
    ).toBeInViewport();
    expect(
      (
        await new AxeBuilder({ page })
          .include('.VPNavBar')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.goto(`/hyperion/${en ? 'en/' : ''}guia/reanudacion.html`);
    await expect(
      nav.getByRole('link', { name: en ? 'Guide' : 'Guía', exact: true }),
    ).toHaveClass(/active/);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/hyperion/');
  await openMobileNavigation(page);
  await page
    .locator('.VPNavScreen')
    .getByRole('link', { name: 'Probar Hyperion', exact: true })
    .click();
  await expect(
    page.getByRole('region', { name: 'Ejemplo interactivo', exact: true }),
  ).toBeInViewport();
});

test('architecture views explain execution, data and resumption in both languages', async ({
  page,
}) => {
  for (const en of [false, true]) {
    await page.goto(`/hyperion/${en ? 'en/' : ''}referencia/arquitectura.html`);
    const explorer = page.getByRole('region', {
      name: en ? 'Architecture explorer' : 'Explorador de arquitectura',
    });
    for (const [label, file] of [
      [en ? 'Execution' : 'Ejecución', 'hyperion'],
      [en ? 'Data and decisions' : 'Datos y decisiones', 'process'],
      [en ? 'Pause and resume' : 'Pausa y reanudación', 'continuation'],
    ]) {
      const button = explorer.getByRole('button', { name: label, exact: true });
      await button.click({ timeout: 3000 });
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(explorer.locator('iframe')).toHaveAttribute(
        'src',
        new RegExp(`/architecture/${file}-${en ? 'en' : 'es'}\\.html`),
      );
      await expect(
        explorer.getByRole('link', {
          name: en ? 'Explore in Archify' : 'Explorar en Archify',
          exact: true,
        }),
      ).toHaveAttribute(
        'href',
        `/hyperion/architecture/${file}-${en ? 'en' : 'es'}.html`,
      );
      await expect(
        page
          .frameLocator('iframe')
          .locator(
            file === 'hyperion'
              ? '#node-agent'
              : file === 'process'
                ? '#node-context'
                : '#node-queue',
          ),
      ).toBeVisible();
    }
    await expect(
      page.getByRole('heading', {
        name: en
          ? 'Deployment and trust boundaries'
          : 'Despliegue y límites de confianza',
        exact: false,
      }),
    ).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
    await explorer
      .getByRole('button', {
        name: en ? 'Execution' : 'Ejecución',
        exact: true,
      })
      .click();
    await expect(explorer.locator('iframe')).toHaveAttribute(
      'src',
      /hyperion-/,
    );
    const accessibility = await new AxeBuilder({ page })
      .include('.architecture-explorer')
      // The pinned third-party viewer has its own generated markup; audit our controls.
      .exclude('iframe')
      .analyze();
    expect(accessibility.violations).toEqual([]);
  }
});

test('architecture leads with an interactive visual journey and hides reference tables', async ({
  page,
}) => {
  for (const en of [false, true]) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`/hyperion/${en ? 'en/' : ''}referencia/arquitectura.html`);
    const journey = page.getByRole('region', {
      name: en ? 'From request to result' : 'De la petición al resultado',
      exact: true,
    });
    await expect(page.locator('.VPSidebar')).toBeVisible();
    await expect(
      page.locator('.VPSidebar').getByRole('link', {
        name: en ? 'Architecture' : 'Arquitectura',
        exact: true,
      }),
    ).toBeVisible();
    await expect(journey.locator('svg.architecture-journey')).toBeVisible({
      timeout: 3000,
    });
    expect((await journey.boundingBox()).width).toBeGreaterThan(900);
    await journey
      .getByRole('button', {
        name: en ? 'Human decision' : 'Decisión humana',
        exact: true,
      })
      .click();
    await expect(journey.getByRole('status')).toContainText(
      en ? 'audience' : 'audiencia',
    );
    const reference = page.locator('details.architecture-reference');
    await expect(reference).not.toHaveAttribute('open');
    await expect(page.locator('.architecture-deployment')).toBeVisible();
    await expect(page.locator('.VPNavBarTitle img')).toHaveAttribute(
      'src',
      /hyperion-titan\.png/,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await journey
      .getByRole('button', {
        name: en ? 'Verified result' : 'Resultado verificado',
        exact: true,
      })
      .focus();
    await page.keyboard.press('Enter');
    await expect(journey.getByRole('status')).toContainText(
      en ? 'evidence' : 'evidencia',
    );
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
    await reference.locator(':scope > summary').click();
    await expect(reference.locator('table').first()).toBeVisible();
    for (const dark of [false, true]) {
      await page.evaluate(
        (dark) => document.documentElement.classList.toggle('dark', dark),
        dark,
      );
      const a11y = await new AxeBuilder({ page })
        .include('.architecture-atlas')
        .analyze();
      expect(a11y.violations).toEqual([]);
    }
  }
});

test('Antigravity has an SVG identity and an honest MCP setup path in both languages', async ({
  page,
}) => {
  for (const locale of ['', 'en/']) {
    await page.goto(`/hyperion/${locale}`);
    const mark = page
      .locator('.harness-marks a')
      .filter({ hasText: 'Antigravity' });
    await expect(mark).toBeVisible();
    await expect(mark.locator('svg')).toHaveCount(1);
    await mark.click();
    await page
      .locator('.guide-reference > summary')
      .filter({ hasText: /^Antigravity$/ })
      .click();
    await expect(page.locator('#antigravity')).toBeVisible();
    await page
      .locator('.guide-reference > summary')
      .filter({
        hasText: locale ? /^Recommended setup$/ : /^Camino recomendado$/,
      })
      .click();
    await expect(
      page.getByRole('row').filter({ hasText: 'Antigravity' }),
    ).toContainText('MCP');
    await expect(page.locator('.vp-doc')).toContainText('0.4.0-preview.1');
    await expect(
      page.getByRole('link', { name: /MCP.*Antigravity|Antigravity.*MCP/ }),
    ).toHaveAttribute('href', 'https://antigravity.google/docs/mcp');
    await expect(page.locator('.vp-doc')).toContainText('mcpServers.hyperion');
    await page.goto(`/hyperion/${locale}guia/reanudacion.html`);
    await page
      .locator('.guide-reference > summary')
      .filter({
        hasText: locale
          ? /^Requirements by tool$/
          : /^Qué necesita cada herramienta$/,
      })
      .click();
    const row = page.getByRole('row').filter({ hasText: 'Antigravity' });
    await expect(row).toContainText(locale ? 'pending' : 'pendiente');
  }
});

test('Claude Code happy path is documented honestly in both languages', async ({
  page,
}) => {
  for (const locale of ['', 'en/']) {
    await page.goto(`/hyperion/${locale}guia/integraciones.html`);
    const doc = page.locator('.vp-doc');
    await page
      .locator('.guide-reference > summary')
      .filter({ hasText: /^Claude Code/ })
      .click();
    await expect(
      page.getByRole('heading', {
        name: locale
          ? /Claude Code \(happy path for local files\)/
          : /Claude Code \(camino feliz para archivos locales\)/,
      }),
    ).toBeVisible();
    await expect(doc).toContainText('/mcp');
    await expect(doc).toContainText(
      locale ? 'no native Hyperion pane' : 'no tiene un panel Hyperion nativo',
    );
    await expect(doc).toContainText(
      locale
        ? 'Desktop does not auto-register MCP for Code'
        : 'Desktop no registra MCP automáticamente para Code',
    );
    await page
      .locator('.guide-reference > summary')
      .filter({
        hasText: locale ? /^Recommended setup$/ : /^Camino recomendado$/,
      })
      .click();
    await expect(
      page.getByRole('row').filter({ hasText: 'Claude Code' }),
    ).toContainText('/mcp');
    await page.goto(`/hyperion/${locale}guia/primeros-pasos.html`);
    await expect(page.locator('.vp-doc')).toContainText(
      locale ? 'Claude Code' : 'Claude Code',
    );
    await expect(page.locator('.vp-doc')).toContainText('/mcp');
  }
});

test('CalVer minute and macOS opening instructions remain visible in both themes, languages and narrow layouts', async ({
  page,
}) => {
  expect(publishedRelease.macNotarized).toBe(true);
  for (const locale of ['', 'en/']) {
    for (const dark of [false, true]) {
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({
          colorScheme: dark ? 'dark' : 'light',
          reducedMotion: 'reduce',
        });
        await page.goto(`/hyperion/${locale}guia/primeros-pasos.html`);
        const downloads = page.locator('.downloads');
        await downloads.scrollIntoViewIfNeeded();
        await expect(downloads.locator('time')).toHaveText(
          publishedRelease.version,
        );
        await expect(downloads.locator('time')).toHaveAttribute(
          'datetime',
          releaseDatetime,
        );
        await expect(downloads.locator('.download-status')).toContainText(
          locale
            ? 'notarized with Developer ID'
            : 'notarizado con Developer ID',
        );
        await expect(downloads.locator('.download-status')).not.toContainText(
          locale
            ? 'not yet notarized by Apple'
            : 'aún no está notarizada por Apple',
        );
        await expect(downloads.locator('.download-status')).toContainText(
          locale
            ? 'Gatekeeper should accept this official copy'
            : 'Gatekeeper debería aceptar esta copia oficial',
        );
        await expect(downloads).toContainText(
          locale
            ? 'Windows: no publisher signature'
            : 'Windows: instalador sin firma de editor',
        );
        await expect(
          page.getByRole('link', { name: 'macOS · Intel', exact: true }),
        ).toHaveCount(0);
        await downloads
          .getByRole('link', {
            name: locale
              ? 'View installation steps'
              : 'Ver pasos de instalación',
          })
          .click();
        await expect(page).toHaveURL(
          locale ? /#macos-blocks-the-app$/ : /#macos-bloquea-la-app$/,
        );
        await expect(
          page.locator(
            locale ? '#macos-blocks-the-app' : '#macos-bloquea-la-app',
          ),
        ).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        ).toBe(true);
        const a11y = await new AxeBuilder({ page })
          .include('.downloads')
          .analyze();
        expect(a11y.violations).toEqual([]);
        await downloads.screenshot({
          path: `../../test-results/docs/downloads-${locale ? 'en' : 'es'}-${dark ? 'dark' : 'light'}-${width}.png`,
        });
      }
    }
  }
});
