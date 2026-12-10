import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';

function contrastRatio(foreground: string, background: string) {
  const channels = (value: string) =>
    (value.match(/\d+(?:\.\d+)?/g) || []).slice(0, 3).map(Number);
  const luminance = (value: string) => {
    const [red = 0, green = 0, blue = 0] = channels(value).map((channel) => {
      const normalized = channel / 255;
      return normalized <= 0.04045
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const [lighter = 0, darker = 0] = [
    luminance(foreground),
    luminance(background),
  ].sort((left, right) => right - left);
  return (lighter + 0.05) / (darker + 0.05);
}
test('step artifacts preview safely and a finished graph links to a requested new beginning live', async ({
  page,
  request,
}) => {
  const headers = {
    authorization: `Bearer ${JSON.parse(readFileSync('.hyperion-e2e/credentials.json', 'utf8')).agentToken}`,
  };
  const create = async (data: unknown) => {
    const r = await request.post('/api/runs', { headers, data });
    expect(r.status()).toBe(201);
    return r.json();
  };
  const plan = {
    title: 'Guía con artefacto',
    profile: 'bpmn-lite',
    request: 'Prepara la guía',
    steps: [
      { id: 'begin', title: 'Inicio', kind: 'start' },
      {
        id: 'write',
        title: 'Preparar guía',
        kind: 'agent',
        dependencies: ['begin'],
      },
      { id: 'end', title: 'Fin', kind: 'end', dependencies: ['write'] },
    ],
  };
  const run = await create({ commandId: crypto.randomUUID(), plan });
  const command = async (type: string) => {
    const r = await request.post(`/api/runs/${run.id}/commands`, {
      headers,
      data: {
        type,
        stepId: 'write',
        attempt: type === 'complete' ? 1 : undefined,
        message: 'Guía preparada',
        commandId: crypto.randomUUID(),
      },
    });
    expect(r.ok()).toBe(true);
  };
  await command('start');
  await page.goto(`/?run=${run.id}`);
  const uploaded = await request.post(`/api/runs/${run.id}/artifacts`, {
    headers,
    data: {
      commandId: 'upload',
      stepId: 'write',
      attempt: 1,
      name: 'guia.html',
      mediaType: 'text/html',
      contentBase64: Buffer.from(
        '<h1>Guía real</h1><script>window.attacked=true</script>',
      ).toString('base64'),
    },
  });
  expect(uploaded.ok()).toBe(true);
  await page
    .getByRole('button', { name: 'Ver artefactos: Preparar guía', exact: true })
    .click();
  await expect(page.getByTestId('resultado-stage')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Preparar guía', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Artefactos 1' }),
  ).toBeVisible();
  const resultado = page.getByTestId('resultado-stage');
  await resultado
    .getByRole('button', { name: 'Ver artefacto', exact: true })
    .click();
  await expect(resultado.locator('.artifact-preview-stage')).toBeVisible();
  const iframe = resultado.locator('iframe.artifact-html-frame');
  await expect(iframe).toBeVisible();
  await expect(iframe).toHaveAttribute('sandbox', '');
  await expect(
    resultado.getByText(
      'Vista previa inerte: sin JavaScript ni red. El aspecto puede diferir del navegador completo.',
      { exact: true },
    ),
  ).toBeVisible();
  const preview = resultado.frameLocator('iframe.artifact-html-frame');
  await expect(
    preview.getByRole('heading', { name: 'Guía real' }),
  ).toBeVisible();
  expect(await page.evaluate(() => 'attacked' in window)).toBe(false);
  await resultado
    .getByRole('button', { name: 'Código fuente', exact: true })
    .click();
  await expect(resultado.locator('.artifact-text')).toContainText(
    '<h1>Guía real</h1>',
  );
  await expect(
    resultado.getByText(
      'Vista previa inerte: sin JavaScript ni red. El aspecto puede diferir del navegador completo.',
      { exact: true },
    ),
  ).toHaveCount(0);
  await resultado
    .getByRole('button', { name: 'Vista previa', exact: true })
    .click();
  await expect(iframe).toBeVisible();
  await expect(
    resultado.getByText(
      'Vista previa inerte: sin JavaScript ni red. El aspecto puede diferir del navegador completo.',
      { exact: true },
    ),
  ).toBeVisible();
  const download = page.waitForEvent('download');
  await resultado.getByRole('link', { name: 'Descargar', exact: true }).click();
  expect((await download).suggestedFilename()).toBe('guia.html');
  await page
    .getByRole('button', { name: 'Cerrar resultado', exact: true })
    .click();
  await command('complete');
  await expect(page.getByTestId('run-status')).toHaveText('Completado');
  // Aligned SVG paths have zero bounding-box width; assert drawn geometry instead.
  await expect(
    page.locator(
      '.react-flow__edge[data-id="lineage:new:end"] path.react-flow__edge-path',
    ),
  ).toHaveAttribute('d', /^M.+/);
  await page
    .getByRole('button', { name: 'Continuar desde aquí', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Un nuevo inicio', exact: true }),
  ).toBeVisible();
  const copy = page.getByRole('button', {
    name: 'Copiar petición para el chat',
    exact: true,
  });
  await expect(copy).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'Enviar', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Enviar al chat', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByText(
      'Pega la petición en el chat conectado. El envío automático al chat requiere un conector de envío; MCP solo no despierta el chat.',
      { exact: true },
    ),
  ).toBeVisible();
  await page
    .getByLabel('¿Qué quieres hacer ahora?')
    .fill('Ahora quiero traducirla');
  await expect(copy).toBeEnabled();
  await expect(
    page.getByRole('button', { name: 'Enviar', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Cerrar popup', exact: true }).click();
  const next = await create({
    commandId: 'new-cycle',
    parentRunId: run.id,
    plan: {
      ...plan,
      title: 'Traducir guía',
      request: 'Ahora quiero traducirla',
    },
  });
  // The parent revision remains unchanged; its projected graph must still update over SSE.
  await page
    .getByRole('button', {
      name: 'Abrir recorrido: Traducir guía',
      exact: true,
    })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Traducir guía', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', {
      name: 'Abrir recorrido: Guía con artefacto',
      exact: true,
    }),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.get('run')).toBe(next.id);
  await expect(
    page.locator(
      '.react-flow__edge[data-id="lineage:' +
        run.id +
        ':begin"] path.react-flow__edge-path',
    ),
  ).toHaveAttribute('d', /^M.+/);
  for (const orientation of ['vertical', 'horizontal']) {
    if (orientation === 'horizontal')
      await page
        .getByRole('button', { name: 'Ver flujo horizontal', exact: true })
        .click();
    await page
      .getByRole('button', { name: 'Vista general', exact: true })
      .click();
    await page.screenshot({ path: `test-results/lineage-${orientation}.png` });
  }
  await page
    .getByRole('button', {
      name: 'Abrir recorrido: Guía con artefacto',
      exact: true,
    })
    .click();
  await page.reload();
  await expect(
    page.getByRole('button', {
      name: 'Abrir recorrido: Traducir guía',
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Ver paso: Preparar guía', exact: true })
    .click();
  await expect(
    page.getByRole('region', { name: 'Artefactos del paso' }),
  ).toContainText('guia.html');
});

test('English artifacts and continuation are usable on narrow light and dark layouts', async ({
  browser,
  request,
}) => {
  const headers = {
    authorization: `Bearer ${JSON.parse(readFileSync('.hyperion-e2e/credentials.json', 'utf8')).agentToken}`,
  };
  const created = await request.post('/api/runs', {
    headers,
    data: {
      commandId: crypto.randomUUID(),
      plan: {
        title: 'My deliverables',
        steps: [{ id: 'work', title: 'Prepare file', kind: 'agent' }],
      },
    },
  });
  const run = await created.json();
  const command = async (type: string) => {
    const r = await request.post(`/api/runs/${run.id}/commands`, {
      headers,
      data: {
        type,
        stepId: 'work',
        commandId: crypto.randomUUID(),
        message: 'Prepared file',
      },
    });
    expect(r.ok()).toBe(true);
  };
  await command('start');
  const artifact = await request.post(`/api/runs/${run.id}/artifacts`, {
    headers,
    data: {
      commandId: 'text',
      stepId: 'work',
      attempt: 1,
      name: 'report.md',
      mediaType: 'text/markdown',
      contentBase64: Buffer.from('# My report').toString('base64'),
    },
  });
  expect(artifact.ok()).toBe(true);
  await command('complete');
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1280, height: 900 },
  ]) {
    for (const colorScheme of ['light', 'dark'] as const) {
      const context = await browser.newContext({
        locale: 'en-US',
        colorScheme,
        viewport,
        reducedMotion: 'reduce',
        userAgent: 'Hyperion synthetic Electron/44.0',
      });
      const page = await context.newPage();
      await page.addInitScript(() => {
        const calls: Array<{ method: string; runId: string | null }> = [];
        Object.defineProperty(window, 'hyperionDesktop', {
          configurable: true,
          value: {
            getLanguage: async () => ({ preference: 'en', locale: 'en' }),
            onLanguageChanged: () => () => {},
            liveChat: {
              harnesses: async () => ({
                selected: 'codex',
                harnesses: [{ id: 'codex', label: 'Codex', status: 'ready' }],
              }),
              connect: async (runId: string | null) => {
                calls.push({ method: 'connect', runId });
                return { connected: true };
              },
              send: async (runId: string | null) => {
                calls.push({ method: 'send', runId });
              },
              onEvent: () => () => {},
            },
          },
        });
        Object.defineProperty(window, 'nextCycleChatCalls', {
          configurable: true,
          value: calls,
        });
      });
      await page.goto(`http://127.0.0.1:4318/?run=${run.id}`);
      await expect(page.getByTestId('canvas-start-anchor')).toBeVisible();
      await expect(
        page.locator(
          '.react-flow__edge[data-id="canvas:start-anchor:work"] path.react-flow__edge-path',
        ),
      ).toHaveAttribute('d', /^M.+/);
      await page
        .getByRole('button', {
          name: 'View artifacts: Prepare file',
          exact: true,
        })
        .click();
      await expect(
        page.getByRole('region', { name: 'Step artifacts' }),
      ).toContainText('report.md');
      await page
        .getByRole('button', { name: 'Preview artifact', exact: true })
        .click();
      await expect(page.locator('.preview-note-body')).toHaveText(
        '# My report',
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await page.screenshot({
        path: `test-results/artifacts-en-${colorScheme}-${viewport.width}.png`,
      });
      expect(
        (await new AxeBuilder({ page }).include('.step-artifacts').analyze())
          .violations,
      ).toEqual([]);
      await page
        .getByRole('button', { name: 'Close result', exact: true })
        .click();
      await page
        .getByRole('button', { name: 'Continue from here', exact: true })
        .click();
      await expect(
        page.getByRole('heading', { name: 'A new beginning', exact: true }),
      ).toBeVisible();
      const nextRequest = page.getByLabel('What would you like to do next?');
      await expect(nextRequest).toHaveAttribute(
        'placeholder',
        'Describe what comes next…',
      );
      await nextRequest.fill('Translate it');
      await nextRequest.focus();
      const styles = await nextRequest.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          background: style.backgroundColor,
          color: style.color,
          outline: style.outlineColor,
          placeholder: getComputedStyle(element, '::placeholder').color,
        };
      });
      expect(
        contrastRatio(styles.color, styles.background),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(styles.outline, styles.background),
      ).toBeGreaterThanOrEqual(3);
      expect(
        contrastRatio(styles.placeholder, styles.background),
      ).toBeGreaterThanOrEqual(4.5);
      expect(styles.placeholder).not.toBe(styles.color);
      if (viewport.width === 1280)
        await page.screenshot({
          path: `test-results/next-cycle-modal-en-${colorScheme}-1280.png`,
        });
      await page
        .getByRole('button', { name: 'Continue in chat', exact: true })
        .click();
      const panel = page.getByTestId('live-chat-page');
      await expect(panel).toBeVisible();
      await expect(panel.locator('#live-chat-context')).toHaveValue(run.id);
      await expect(panel.locator('#live-chat-prompt')).toContainText(
        'Translate it',
      );
      await expect(panel.locator('#live-chat-prompt')).toContainText(run.id);
      expect(
        await page.evaluate(
          () =>
            (
              window as unknown as {
                nextCycleChatCalls: Array<{ method: string }>;
              }
            ).nextCycleChatCalls,
        ),
      ).toEqual([]);
      await context.close();
    }
  }
});
