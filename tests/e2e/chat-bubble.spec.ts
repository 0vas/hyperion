import {
  test,
  expect,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { chooseFromAppMenu, openAppMenu } from './app-menu';
import {
  expectReadableText,
  mockConnectionHome,
  setAppearance,
} from './connection-fixtures';

const credentials = () =>
  JSON.parse(readFileSync('.hyperion-e2e/credentials.json', 'utf8')) as {
    agentToken: string;
    humanToken: string;
  };

test('failed auth permits a provider change, preserves a draft and keeps the composer visible', async ({
  browser,
  request,
}, testInfo) => {
  const run = await createRun(request);
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await page.addInitScript(() => {
      let listener: ((event: unknown) => void) | undefined;
      let selected = 'claude';
      const harnesses = [
        { id: 'claude', label: 'Claude Code', status: 'ready' },
        { id: 'codex', label: 'Codex', status: 'ready' },
        { id: 'cursor', label: 'Cursor Agent', status: 'ready' },
        { id: 'antigravity', label: 'Antigravity', status: 'missing' },
      ];
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: 'es', locale: 'es' }),
          onLanguageChanged: () => () => {},
          liveChat: {
            harnesses: async () => ({ selected, harnesses }),
            selectHarness: async (id: string) => {
              selected = id;
              return { selected, harnesses };
            },
            connect: async (runId: string) => {
              if (selected === 'claude') {
                listener?.({
                  type: 'connection',
                  status: 'disconnected',
                  code: 'auth-required',
                });
                return { connected: false };
              }
              listener?.({ type: 'connection', status: 'connected' });
              listener?.({ type: 'thread', runId, threadId: 'regression' });
              return { connected: true };
            },
            send: async (_id: string, text: string) => {
              listener?.({
                type: 'user-message',
                threadId: 'regression',
                text,
              });
              listener?.({
                type: 'turn',
                threadId: 'regression',
                status: 'running',
              });
              listener?.({
                type: 'assistant-delta',
                threadId: 'regression',
                itemId: `answer-${selected}`,
                text:
                  'Puedo ayudarte a planificar y revisar este flujo.\n\n' +
                  'Un paso verificable con su resultado.\n'.repeat(30),
              });
              listener?.({
                type: 'turn',
                threadId: 'regression',
                status: 'completed',
              });
            },
            onEvent: (callback: (event: unknown) => void) => {
              listener = callback;
              return () => {
                listener = undefined;
              };
            },
          },
        },
      });
    });
    await page.goto(`/?run=${run.id}`);
    await page.getByRole('button', { name: 'Chat', exact: true }).click();
    const panel = page.getByTestId('live-chat-page');
    const input = panel.getByLabel('Petición para el agente');
    const harnessTrigger = panel.getByTestId('live-chat-harness-trigger');
    await expect(
      panel.getByRole('button', { name: 'Opciones de conexión' }),
    ).toHaveCount(0);
    await expect(panel.locator('.live-chat-footnote')).toHaveCount(0);
    await expect(panel.locator('.live-chat-empty h2')).toHaveCount(0);
    const chooseHarness = async (id: string) => {
      if (!(await panel.getByTestId(`live-chat-harness-${id}`).count()))
        await harnessTrigger.click();
      await panel.getByTestId(`live-chat-harness-${id}`).click();
    };
    await expect(harnessTrigger).toContainText('Claude Code');
    await expect(harnessTrigger).toHaveAttribute('aria-expanded', 'false');
    await expect(panel.getByTestId('live-chat-harness-menu')).toHaveCount(0);
    await page.setViewportSize({ width: 918, height: 780 });
    await harnessTrigger.click();
    await expect(harnessTrigger).toHaveAttribute('aria-expanded', 'true');
    await expect(panel.getByTestId('live-chat-harness-claude')).toContainText(
      'Disponible localmente',
    );
    await expect(
      panel.getByTestId('live-chat-harness-antigravity'),
    ).toContainText('No instalado');
    const menu = panel.getByTestId('live-chat-harness-menu');
    const menuBox = await menu.boundingBox();
    const triggerBox = await harnessTrigger.boundingBox();
    const panelBox = await panel.boundingBox();
    expect(menuBox).not.toBeNull();
    expect(triggerBox).not.toBeNull();
    expect(panelBox).not.toBeNull();
    expect(menuBox!.x).toBeGreaterThanOrEqual(panelBox!.x);
    expect(menuBox!.x + menuBox!.width).toBeLessThanOrEqual(
      panelBox!.x + panelBox!.width,
    );
    expect(menuBox!.y).toBeLessThan(triggerBox!.y);
    expect(menuBox!.y).toBeGreaterThanOrEqual(panelBox!.y);
    await page.setViewportSize({ width: 562, height: 780 });
    const claudeOption = panel.getByTestId('live-chat-harness-claude');
    const claudeLabel = claudeOption.locator(
      '.live-chat-harness-option-copy > span',
    );
    const claudeAvailability = claudeOption.locator(
      '.live-chat-harness-availability',
    );
    const [labelBox, availabilityBox, narrowMenuBox] = await Promise.all([
      claudeLabel.boundingBox(),
      claudeAvailability.boundingBox(),
      menu.boundingBox(),
    ]);
    expect(labelBox).not.toBeNull();
    expect(availabilityBox).not.toBeNull();
    expect(narrowMenuBox).not.toBeNull();
    expect(labelBox!.x + labelBox!.width).toBeLessThanOrEqual(
      availabilityBox!.x - 6,
    );
    expect(availabilityBox!.x + availabilityBox!.width).toBeLessThanOrEqual(
      narrowMenuBox!.x + narrowMenuBox!.width - 6,
    );
    await page.screenshot({
      path: testInfo.outputPath('harness-picker-562.png'),
    });
    await harnessTrigger.press('Escape');
    await expect(harnessTrigger).toHaveAttribute('aria-expanded', 'false');
    await expect(harnessTrigger).toBeFocused();
    await input.fill('Ayúdame a revisar este flujo');
    await input.press('Enter');
    await expect(panel.locator('.live-chat-notice')).toContainText(
      'Tu sesión de Claude Code caducó',
    );
    await expect(input).toHaveValue('Ayúdame a revisar este flujo');
    await expect(panel.getByTestId('live-chat-message-assistant')).toHaveCount(
      0,
    );
    await chooseHarness('codex');
    await expect(harnessTrigger).toContainText('Codex');
    await expect(input).toHaveValue('Ayúdame a revisar este flujo');
    await expect(panel.locator('.live-chat-notice')).toHaveCount(0);
    await input.press('Enter');
    await expect(
      panel.getByTestId('live-chat-message-assistant'),
    ).toContainText('Puedo ayudarte');
    await expect(harnessTrigger).toBeEnabled();
    for (const [id, label] of [
      ['cursor', 'Cursor Agent'],
      ['antigravity', 'Antigravity'],
    ]) {
      await chooseHarness(id!);
      await input.fill('Revisa el flujo');
      await input.press('Enter');
      await expect(
        panel
          .getByTestId('live-chat-message-assistant')
          .last()
          .locator('.live-chat-message-role'),
      ).toHaveText(label!);
    }
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 800 });
      const box = await input.boundingBox();
      expect(box!.y).toBeGreaterThan(0);
      expect(box!.y + box!.height).toBeLessThan(800);
      expect(
        await panel.evaluate((node) => node.scrollWidth <= node.clientWidth),
      ).toBe(true);
      expect(
        (await panel.getByTestId('live-chat-thread').boundingBox())!.height,
      ).toBeGreaterThanOrEqual(72);
      await page.screenshot({ path: testInfo.outputPath(`chat-${width}.png`) });
    }
  } finally {
    await context.close();
  }
});

async function createRun(request: APIRequestContext, title = 'Live chat UI') {
  const { agentToken } = credentials();
  const created = await request.post('/api/runs', {
    headers: { authorization: `Bearer ${agentToken}` },
    data: {
      commandId: crypto.randomUUID(),
      plan: {
        title,
        steps: [{ id: 'work', title: 'Agent work', kind: 'agent' }],
      },
    },
  });
  expect(created.status()).toBe(201);
  return created.json();
}

async function createDecisionRun(request: APIRequestContext, title: string) {
  const { agentToken } = credentials();
  const created = await request.post('/api/runs', {
    headers: { authorization: `Bearer ${agentToken}` },
    data: {
      commandId: crypto.randomUUID(),
      plan: {
        title,
        steps: [
          {
            id: 'decision',
            title: 'Choose destination',
            kind: 'manual',
            outputs: [
              {
                name: 'destination',
                type: 'string',
                required: true,
                form: {
                  label: 'Destination',
                  options: [{ value: 'guide', label: 'Guide' }],
                },
              },
            ],
          },
          {
            id: 'work',
            title: 'Continue work',
            kind: 'agent',
            dependencies: ['decision'],
          },
        ],
      },
    },
  });
  expect(created.status()).toBe(201);
  return created.json();
}

test('Desktop keeps Copy continuation when a local session is not eligible', async ({
  browser,
  request,
}) => {
  const { agentToken } = credentials();
  const created = await request.post('/api/runs', {
    headers: { authorization: `Bearer ${agentToken}` },
    data: {
      commandId: crypto.randomUUID(),
      plan: {
        title: 'Resume local chat',
        steps: [
          {
            id: 'decision',
            title: 'Choose destination',
            kind: 'manual',
            outputs: [
              {
                name: 'destination',
                type: 'string',
                required: true,
                form: {
                  label: 'Destination',
                  options: [{ value: 'guide', label: 'Guide' }],
                },
              },
            ],
          },
          {
            id: 'work',
            title: 'Continue work',
            kind: 'agent',
            dependencies: ['decision'],
          },
        ],
      },
    },
  });
  expect(created.status()).toBe(201);
  const run = await created.json();
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    extraHTTPHeaders: {
      authorization: `Bearer ${credentials().humanToken}`,
    },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await page.addInitScript(() => {
      let dispatches = 0;
      Object.defineProperty(window, '__hyperionResumeDispatches', {
        configurable: true,
        get: () => dispatches,
      });
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: 'es', locale: 'es' }),
          onLanguageChanged: () => () => {},
          setLanguage: async () => {},
          liveChat: {
            canContinueAfterHumanDecision: async () => false,
            resumeAfterHumanDecision: async () => {
              dispatches++;
              return { dispatched: true };
            },
            onEvent: () => () => {},
          },
        },
      });
    });
    await page.goto(`/?run=${run.id}`);
    await page.evaluate(() =>
      fetch('/api/session').then((response) => response.ok),
    );
    await page
      .getByRole('button', {
        name: 'Ver paso: Choose destination',
        exact: true,
      })
      .click();
    const destination = page.getByRole('combobox', {
      name: 'Destination',
      exact: true,
    });
    await destination.selectOption('guide');
    await expect(destination).toHaveValue('guide');
    await page
      .getByRole('button', { name: 'Guardar elección', exact: true })
      .click();
    await expect
      .poll(() =>
        page.evaluate(() => (window as any).__hyperionResumeDispatches),
      )
      .toBe(0);
    await expect(
      page.getByText(
        'Elección guardada. La sesión local no puede continuar con seguridad; copia la continuación para enviarla manualmente.',
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.locator('.canvas-notice .lucide-info')).toBeVisible();
    await expect(page.locator('.canvas-notice .lucide-check')).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('Desktop automatically continues one matching idle local session after a decision', async ({
  browser,
  request,
}) => {
  const { agentToken } = credentials();
  const created = await request.post('/api/runs', {
    headers: { authorization: `Bearer ${agentToken}` },
    data: {
      commandId: crypto.randomUUID(),
      plan: {
        title: 'Explicit local continuation',
        steps: [
          {
            id: 'decision',
            title: 'Choose destination',
            kind: 'manual',
            outputs: [
              {
                name: 'destination',
                type: 'string',
                required: true,
                form: {
                  label: 'Destination',
                  options: [{ value: 'guide', label: 'Guide' }],
                },
              },
            ],
          },
          {
            id: 'work',
            title: 'Continue work',
            kind: 'agent',
            dependencies: ['decision'],
          },
        ],
      },
    },
  });
  expect(created.status()).toBe(201);
  const run = await created.json();
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    extraHTTPHeaders: {
      authorization: `Bearer ${credentials().humanToken}`,
    },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await page.addInitScript(() => {
      let dispatches = 0;
      Object.defineProperty(window, '__hyperionResumeDispatches', {
        configurable: true,
        get: () => dispatches,
      });
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: 'es', locale: 'es' }),
          onLanguageChanged: () => () => {},
          setLanguage: async () => {},
          liveChat: {
            canContinueAfterHumanDecision: async () => true,
            resumeAfterHumanDecision: async () => {
              dispatches++;
              return { dispatched: true, pending: true };
            },
            onEvent: () => () => {},
          },
        },
      });
    });
    await page.goto(`/?run=${run.id}`);
    await page
      .getByRole('button', { name: 'Ver paso: Choose destination' })
      .click();
    await page
      .getByRole('combobox', { name: 'Destination' })
      .selectOption('guide');
    await page.getByRole('button', { name: 'Guardar elección' }).click();
    await expect
      .poll(() =>
        page.evaluate(() => (window as any).__hyperionResumeDispatches),
      )
      .toBe(1);
    await expect(page.getByTestId('desktop-chat-continuation')).toHaveCount(0);
    await expect(
      page.getByText(
        'Continuación enviada al chat local. Espera un evento real del paso de agente.',
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.locator('.canvas-notice .lucide-info')).toBeVisible();
    await expect(page.locator('.canvas-notice .lucide-check')).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('a verified workflow created by this new Desktop chat becomes its continuation context', async ({
  browser,
  request,
}) => {
  const run = await createDecisionRun(request, 'Created in Desktop chat');
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    extraHTTPHeaders: {
      authorization: `Bearer ${credentials().humanToken}`,
    },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await page.addInitScript(() => {
      let listener: ((event: unknown) => void) | undefined;
      let dispatches = 0;
      const emit = (event: Record<string, unknown>) => listener?.(event);
      Object.assign(window, {
        emitLiveChatEvent: emit,
      });
      Object.defineProperty(window, '__hyperionResumeDispatches', {
        configurable: true,
        get: () => dispatches,
      });
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: 'es', locale: 'es' }),
          onLanguageChanged: () => () => {},
          setLanguage: async () => {},
          liveChat: {
            harnesses: async () => ({
              selected: 'codex',
              harnesses: [{ id: 'codex', label: 'Codex', status: 'ready' }],
            }),
            connect: async (runId: string | null) => {
              emit({ type: 'connection', status: 'connected' });
              emit({ type: 'thread', runId, threadId: 'thread-new' });
              return { connected: true };
            },
            send: async (_runId: string | null, text: string) => {
              emit({ type: 'user-message', threadId: 'thread-new', text });
              emit({ type: 'turn', threadId: 'thread-new', status: 'running' });
              emit({
                type: 'turn',
                threadId: 'thread-new',
                status: 'completed',
              });
            },
            canContinueAfterHumanDecision: async () => true,
            resumeAfterHumanDecision: async () => {
              dispatches++;
              return { dispatched: true, pending: true };
            },
            onEvent: (callback: (event: unknown) => void) => {
              listener = callback;
              return () => {
                listener = undefined;
              };
            },
          },
        },
      });
    });
    await page.goto('/');
    await page.getByTestId('chat-bubble').click();
    const panel = page.getByTestId('live-chat-page');
    await panel.getByLabel('Petición para el agente').fill('Crea un flujo');
    await panel.getByTestId('live-chat-send').click();
    await page.evaluate((createdRunId) => {
      (window as any).emitLiveChatEvent({
        type: 'workflow-created',
        runId: createdRunId,
        sourceRunId: null,
        createdRunId,
        harness: 'codex',
        threadId: 'thread-new',
        turnId: 'turn-create',
        toolCallId: 'create-current-thread',
      });
    }, run.id);
    await expect(panel.getByTestId('live-chat-context')).toHaveValue(run.id);
    await page.evaluate(() => {
      (window as any).emitLiveChatEvent({
        type: 'workflow-created',
        runId: '33333333-3333-4333-8333-333333333333',
        sourceRunId: null,
        createdRunId: '33333333-3333-4333-8333-333333333333',
        harness: 'claude',
        threadId: 'thread-new',
      });
    });
    await expect(panel.getByTestId('live-chat-context')).toHaveValue(run.id);
    await expect(
      page.getByRole('button', { name: 'Ver paso: Choose destination' }),
    ).toBeVisible();
    await page
      .getByRole('button', { name: 'Ver paso: Choose destination' })
      .click();
    await page
      .getByRole('combobox', { name: 'Destination' })
      .selectOption('guide');
    await page.getByRole('button', { name: 'Guardar elección' }).click();
    await expect
      .poll(() =>
        page.evaluate(() => (window as any).__hyperionResumeDispatches),
      )
      .toBe(1);
  } finally {
    await context.close();
  }
});

test('Desktop falls back to Copy when the local session changes before delivery', async ({
  browser,
  request,
}) => {
  const run = await createDecisionRun(request, 'Continuation delivery race');
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    extraHTTPHeaders: {
      authorization: `Bearer ${credentials().humanToken}`,
    },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await page.addInitScript(() => {
      let dispatches = 0;
      Object.defineProperty(window, '__hyperionResumeDispatches', {
        configurable: true,
        get: () => dispatches,
      });
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: 'es', locale: 'es' }),
          onLanguageChanged: () => () => {},
          setLanguage: async () => {},
          liveChat: {
            canContinueAfterHumanDecision: async () => true,
            resumeAfterHumanDecision: async () => {
              dispatches++;
              return { dispatched: false, reason: 'not-live' };
            },
            onEvent: () => () => {},
          },
        },
      });
    });
    await page.goto(`/?run=${run.id}`);
    await page
      .getByRole('button', { name: 'Ver paso: Choose destination' })
      .click();
    await page
      .getByRole('combobox', { name: 'Destination' })
      .selectOption('guide');
    await page.getByRole('button', { name: 'Guardar elección' }).click();
    await expect
      .poll(() =>
        page.evaluate(() => (window as any).__hyperionResumeDispatches),
      )
      .toBe(1);
    await expect(
      page.getByText(
        'Elección guardada. La sesión local no puede continuar con seguridad; copia la continuación para enviarla manualmente.',
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.locator('.canvas-notice .lucide-info')).toBeVisible();
  } finally {
    await context.close();
  }
});

test('Desktop leaves an active Hyperion wait server-owned after a decision', async ({
  browser,
  request,
}) => {
  const { agentToken } = credentials();
  const created = await request.post('/api/runs', {
    headers: { authorization: `Bearer ${agentToken}` },
    data: {
      commandId: crypto.randomUUID(),
      plan: {
        title: 'Wait owns continuation',
        steps: [
          {
            id: 'decision',
            title: 'Choose destination',
            kind: 'manual',
            outputs: [
              {
                name: 'destination',
                type: 'string',
                required: true,
                form: {
                  label: 'Destination',
                  options: [{ value: 'guide', label: 'Guide' }],
                },
              },
            ],
          },
          {
            id: 'work',
            title: 'Continue work',
            kind: 'agent',
            dependencies: ['decision'],
          },
        ],
      },
    },
  });
  expect(created.status()).toBe(201);
  const run = await created.json();
  const waiter = request.get(
    `/api/runs/${run.id}/wait?afterRevision=${run.revision}&timeoutSeconds=3`,
    { headers: { authorization: `Bearer ${agentToken}` } },
  );
  await expect
    .poll(async () => {
      const current = await request.get(`/api/runs/${run.id}`, {
        headers: { authorization: `Bearer ${agentToken}` },
      });
      return (await current.json()).agentWaiting;
    })
    .toBe(true);
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    extraHTTPHeaders: { authorization: `Bearer ${credentials().humanToken}` },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await page.addInitScript(() => {
      let checks = 0;
      Object.defineProperty(window, '__hyperionContinuationChecks', {
        configurable: true,
        get: () => checks,
      });
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: 'es', locale: 'es' }),
          onLanguageChanged: () => () => {},
          setLanguage: async () => {},
          liveChat: {
            canContinueAfterHumanDecision: async () => {
              checks++;
              return true;
            },
            resumeAfterHumanDecision: async () => {
              throw new Error('must not dispatch while wait is active');
            },
            onEvent: () => () => {},
          },
        },
      });
    });
    await page.goto(`/?run=${run.id}`);
    await page
      .getByRole('button', { name: 'Ver paso: Choose destination' })
      .click();
    await page
      .getByRole('combobox', { name: 'Destination' })
      .selectOption('guide');
    await page.getByRole('button', { name: 'Guardar elección' }).click();
    await expect(page.getByTestId('desktop-chat-continuation')).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate(() => (window as any).__hyperionContinuationChecks),
      )
      .toBe(0);
    await expect(
      page.getByText(
        'Elección guardada. El agente con una espera activa continuará en este mismo turno.',
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.locator('.canvas-notice .lucide-info')).toBeVisible();
  } finally {
    await context.close();
    await waiter;
  }
});

test('browser SPA does not expose the Desktop-only chat navigation', async ({
  page,
}) => {
  await mockConnectionHome(page);
  await setAppearance(page, 'light', 'es');
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Chat' })).toHaveCount(0);
  await expect(page.getByTestId('live-chat-page')).toHaveCount(0);
});

test('Desktop Menu and chat are mutually exclusive while preserving the chat draft', async ({
  browser,
}) => {
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await installContextBridge(page);
    await page.goto('/');

    const chat = page.getByTestId('live-chat-page');
    const chatTrigger = page.getByTestId('chat-bubble');
    const prompt = chat.getByLabel('Petición para el agente');
    await chatTrigger.click();
    await prompt.fill('Conservar este borrador');

    await openAppMenu(page);
    await expect(chat).toBeHidden();
    await expect(chatTrigger).toHaveAttribute('aria-expanded', 'false');

    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu', { name: 'Menú' })).toBeHidden();
    await expect(chat).toBeVisible();
    await expect(prompt).toHaveValue('Conservar este borrador');
    await expect(prompt).toBeFocused();

    await openAppMenu(page);
    await chatTrigger.click();
    await expect(page.getByRole('menu', { name: 'Menú' })).toBeHidden();
    await expect(chat).toBeVisible();
    await expect(prompt).toBeFocused();
  } finally {
    await context.close();
  }
});

test('Desktop chat reserves canvas space at intermediate desktop widths', async ({
  browser,
}) => {
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    viewport: { width: 918, height: 780 },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await installContextBridge(page);
    await page.goto('/');

    await page.getByTestId('chat-bubble').click();
    const panelBox = await page.getByTestId('live-chat-page').boundingBox();
    const canvasBox = await page.locator('.canvas-main').boundingBox();
    expect(panelBox).not.toBeNull();
    expect(canvasBox).not.toBeNull();
    expect(canvasBox!.x + canvasBox!.width).toBeLessThanOrEqual(panelBox!.x);
  } finally {
    await context.close();
  }
});

test('opening Connections closes the Desktop chat instead of layering panels', async ({
  browser,
}) => {
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await installContextBridge(page);
    await page.goto('/');

    await page.getByTestId('chat-bubble').click();
    await expect(page.getByTestId('live-chat-page')).toBeVisible();

    await chooseFromAppMenu(page, 'Conexiones');
    await expect(page.getByRole('dialog')).toContainText('Conexiones');
    await expect(page.getByTestId('live-chat-page')).toBeHidden();
    await expect(page.getByTestId('chat-bubble')).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  } finally {
    await context.close();
  }
});

test('harness marks stay recognisable and keyboard-visible in both themes', async ({
  browser,
}, testInfo) => {
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'en');
    await page.addInitScript(() => {
      const harnesses = [
        { id: 'codex', label: 'Codex', status: 'ready' },
        { id: 'claude', label: 'Claude Code', status: 'missing' },
        { id: 'cursor', label: 'Cursor Agent', status: 'invalid-selection' },
        { id: 'antigravity', label: 'Antigravity', status: 'ready' },
      ];
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: 'en', locale: 'en' }),
          onLanguageChanged: () => () => {},
          liveChat: {
            harnesses: async () => ({ selected: 'codex', harnesses }),
            selectHarness: async (selected: string) => ({
              selected,
              harnesses,
            }),
            onEvent: () => () => {},
          },
        },
      });
    });
    await page.goto('/');
    await page.getByTestId('chat-bubble').click();
    const panel = page.getByTestId('live-chat-page');
    const trigger = panel.getByTestId('live-chat-harness-trigger');

    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      for (const theme of ['light', 'dark'] as const) {
        await page.evaluate(
          (value) => (document.documentElement.dataset.theme = value),
          theme,
        );
        await expectReadableText(trigger.locator('.live-chat-harness-mark'), {
          min: 4.5,
        });
        await trigger.hover();
        await expect(trigger).toHaveCSS('border-top-style', 'solid');
        await trigger.click();
        const menu = panel.getByTestId('live-chat-harness-menu');
        await expect(menu).toHaveAccessibleName('Choose local AI');
        const markBackgrounds = new Set<string>();
        for (const id of ['codex', 'claude', 'cursor', 'antigravity']) {
          const option = panel.getByTestId(`live-chat-harness-${id}`);
          const mark = option.locator('.live-chat-harness-mark');
          await expect(mark.locator('svg')).toBeVisible();
          await expect(mark).toHaveCSS('border-top-style', 'solid');
          await expectReadableText(mark, { min: 4.5 });
          markBackgrounds.add(
            await mark.evaluate(
              (node) => getComputedStyle(node).backgroundColor,
            ),
          );
        }
        expect(markBackgrounds.size).toBe(1);
        const selected = panel.getByTestId('live-chat-harness-codex');
        await expect(selected).toHaveAttribute('aria-checked', 'true');
        await expect(selected).toHaveCSS('border-top-style', 'solid');
        await trigger.press('Tab');
        await expect(selected).toBeFocused();
        await expect(selected).toHaveCSS('outline-style', 'solid');
        await expectReadableText(selected, {
          property: 'outlineColor',
          min: 3,
        });
        expect(
          await menu.evaluate((node) => node.scrollWidth <= node.clientWidth),
        ).toBe(true);
        expect(
          await panel.evaluate((node) => node.scrollWidth <= node.clientWidth),
        ).toBe(true);
        expect(
          (
            await new AxeBuilder({ page })
              .include('#hyperion-chat-panel')
              .analyze()
          ).violations,
        ).toEqual([]);
        await page.screenshot({
          path: testInfo.outputPath(`harness-marks-${theme}-${width}.png`),
        });
        await trigger.press('Escape');
        await expect(trigger).toBeFocused();
        await trigger.evaluate((button: HTMLButtonElement) => {
          button.disabled = true;
        });
        await expect(trigger).toBeDisabled();
        await expectReadableText(trigger.locator('.live-chat-harness-mark'), {
          min: 4.5,
        });
        await trigger.evaluate((button: HTMLButtonElement) => {
          button.disabled = false;
        });
      }
    }
  } finally {
    await context.close();
  }
});

type ChatCall = { method: string; runId: string | null; text?: string };

async function installContextBridge(
  page: Page,
  locale: 'es' | 'en' = 'es',
  permissionMode = false,
) {
  await page.addInitScript(
    ({ locale, permissionMode }) => {
      const calls: ChatCall[] = [];
      let threadId = '';
      let selected = 'codex';
      const harnesses = [
        { id: 'codex', label: 'Codex', status: 'ready' },
        { id: 'claude', label: 'Claude Code', status: 'ready' },
      ];
      Object.assign(window, { chatTestCalls: calls });
      const emit = (event: Record<string, unknown>) =>
        window.dispatchEvent(
          new CustomEvent('chat-test-event', { detail: event }),
        );
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: locale, locale }),
          onLanguageChanged: () => () => {},
          setLanguage: async () => {},
          liveChat: {
            harnesses: async () => ({ selected, harnesses }),
            selectHarness: async (id: string) => {
              selected = id;
              calls.push({ method: 'selectHarness', runId: null, text: id });
              return { selected, harnesses };
            },
            connect: async (runId: string | null) => {
              calls.push({ method: 'connect', runId });
              threadId = `thread-${runId ?? 'new'}`;
              emit({ type: 'connection', status: 'connected' });
              emit({ type: 'thread', runId, threadId });
              return { connected: true };
            },
            send: async (runId: string | null, text: string) => {
              calls.push({ method: 'send', runId, text });
              emit({ type: 'user-message', threadId, text });
              emit({ type: 'turn', threadId, status: 'running' });
              emit({
                type: 'approval',
                threadId,
                token: `permission-${threadId}`,
                ...(permissionMode
                  ? {
                      toolName: 'hyperion_get_run',
                      label: 'The local harness requests permission.',
                      autoEligible: false,
                    }
                  : {}),
              });
            },
            approve: async (
              runId: string | null,
              token: string,
              decision: string,
            ) => {
              calls.push({ method: 'approve', runId });
              emit({
                type: 'approval-resolved',
                threadId,
                token,
                decision: decision === 'allow' ? 'allowed' : 'denied',
              });
            },
            stop: async (runId: string | null) => {
              calls.push({ method: 'stop', runId });
              emit({ type: 'turn', threadId, status: 'interrupted' });
            },
            ...(permissionMode
              ? {
                  getPermissionMode: async () => {
                    const mode =
                      localStorage.getItem('chat-test-mode') || 'ask';
                    if (localStorage.getItem('chat-test-delay-read') === 'true')
                      await new Promise<void>((resolve) =>
                        Object.assign(window, { chatResolveRead: resolve }),
                      );
                    return { mode };
                  },
                  setPermissionMode: async (mode: string) => {
                    calls.push({
                      method: 'setPermissionMode',
                      runId: null,
                      text: mode,
                    });
                    if (
                      document.documentElement.dataset.rejectPermissionMode ===
                      'true'
                    )
                      throw new Error('Mode rejected');
                    if (
                      document.documentElement.dataset.delayPermissionMode ===
                      'true'
                    ) {
                      await new Promise<void>((resolve) =>
                        Object.assign(window, { chatResolveMode: resolve }),
                      );
                      return { mode };
                    }
                    localStorage.setItem('chat-test-mode', mode);
                    emit({ type: 'permission-mode', mode });
                    return { mode };
                  },
                }
              : {}),
            onEvent: (callback: (event: unknown) => void) => {
              const receive = (event: Event) =>
                callback((event as CustomEvent).detail);
              window.addEventListener('chat-test-event', receive);
              return () =>
                window.removeEventListener('chat-test-event', receive);
            },
          },
        },
      });
    },
    { locale, permissionMode },
  );
}

const chatCalls = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { chatTestCalls: ChatCall[] }).chatTestCalls,
  );

async function chooseMode(page: Page, mode: 'Ask' | 'Auto') {
  await page.getByTestId('live-chat-mode-trigger').click();
  await page.getByRole('menuitemradio', { name: mode, exact: true }).click();
}

test('global permission mode works before connection, persists and never changes optimistically', async ({
  browser,
}, testInfo) => {
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'en');
    await installContextBridge(page, 'en', true);
    await page.goto('/');
    await page.getByTestId('chat-bubble').click();
    const mode = page.getByTestId('live-chat-mode-trigger');
    await expect(mode).toHaveText('Ask');
    await expect(mode).toBeEnabled();
    await chooseMode(page, 'Auto');
    await expect(mode).toHaveText('Auto');
    expect(
      (await chatCalls(page)).some((call) => call.method === 'connect'),
    ).toBe(false);
    await page.reload();
    await page.getByTestId('chat-bubble').click();
    await expect(mode).toHaveText('Auto');
    await chooseMode(page, 'Ask');
    await page.getByLabel('Request for the agent').fill('Review this workflow');
    await page.getByTestId('live-chat-send').click();
    await expect(mode).toBeEnabled();
    await expect(
      page.getByText('Read the workflow', { exact: true }),
    ).toBeVisible();
    await page.evaluate(
      () => (document.documentElement.dataset.rejectPermissionMode = 'true'),
    );
    await chooseMode(page, 'Auto');
    await expect(mode).toHaveText('Ask');
    await expect(
      page.getByText('Could not change the permission mode.'),
    ).toBeVisible();
    await page.evaluate(
      () => (document.documentElement.dataset.rejectPermissionMode = 'false'),
    );
    await chooseMode(page, 'Auto');
    await expect(mode).toHaveText('Auto');
    await expect(page.getByTestId('live-chat-approval-allow')).toBeVisible();
    await expect(
      page.getByText('This action still requires your permission.'),
    ).toBeVisible();
    await page.evaluate(() =>
      window.dispatchEvent(
        new CustomEvent('chat-test-event', {
          detail: {
            type: 'permission-mode',
            mode: 'ask',
          },
        }),
      ),
    );
    await expect(mode).toHaveText('Ask');
    await chooseMode(page, 'Auto');
    await page.getByTestId('live-chat-stop').click();
    await expect(mode).toHaveText('Auto');
    await page.getByTestId('live-chat-harness-trigger').click();
    await page.getByTestId('live-chat-harness-claude').click();
    await expect(mode).toHaveText('Auto');
    await page.getByLabel('Request for the agent').fill('Continue reviewing');
    await page.getByTestId('live-chat-send').click();
    await page.evaluate(
      () => (document.documentElement.dataset.delayPermissionMode = 'true'),
    );
    await chooseMode(page, 'Ask');
    await expect(mode).toHaveText('Auto');
    await page.getByTestId('live-chat-stop').click();
    await page.evaluate(() =>
      window.dispatchEvent(
        new CustomEvent('chat-test-event', {
          detail: { type: 'permission-mode', mode: 'auto' },
        }),
      ),
    );
    await page.evaluate(() =>
      (window as unknown as { chatResolveMode: () => void }).chatResolveMode(),
    );
    await expect(mode).toBeEnabled();
    await expect(mode).toHaveText('Auto');
    await page.evaluate(() => {
      for (const detail of [
        { type: 'turn', threadId: 'thread-new', status: 'failed' },
        { type: 'connection', status: 'disconnected' },
      ])
        window.dispatchEvent(new CustomEvent('chat-test-event', { detail }));
    });
    await expect(mode).toHaveText('Auto');
    expect(
      (await chatCalls(page))
        .filter((call) => call.method === 'setPermissionMode')
        .every(
          (call) => call.runId === null && ['ask', 'auto'].includes(call.text!),
        ),
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath('permission-after.png'),
    });
  } finally {
    await context.close();
  }
});

test('permission mode ignores a stale initial read and remains editable with the service offline', async ({
  browser,
}) => {
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'en');
    await page.addInitScript(() =>
      localStorage.setItem('chat-test-delay-read', 'true'),
    );
    await installContextBridge(page, 'en', true);
    await page.goto('/');
    await page.getByTestId('chat-bubble').click();
    const mode = page.getByTestId('live-chat-mode-trigger');
    await expect(mode).toHaveText('…');
    await chooseMode(page, 'Auto');
    await expect(mode).toHaveText('Auto');
    await page.evaluate(() =>
      (window as unknown as { chatResolveRead: () => void }).chatResolveRead(),
    );
    await expect(mode).toHaveText('Auto');
    await page.route('**/api/runs', (route) => route.abort());
    await page.route('**/api/events', (route) => route.abort());
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await expect(page.getByTestId('live-chat-status')).toHaveText(
      'Local service is offline',
    );
    await chooseMode(page, 'Ask');
    await expect(mode).toHaveText('Ask');
    await chooseMode(page, 'Auto');
    await expect(mode).toHaveText('Auto');
    expect(
      (await chatCalls(page)).some((call) => call.method === 'connect'),
    ).toBe(false);
  } finally {
    await context.close();
  }
});

for (const locale of ['es', 'en'] as const) {
  test(`permission menu is compact, contained and keyboard accessible (${locale})`, async ({
    browser,
  }, testInfo) => {
    const context = await browser.newContext({
      userAgent: 'Hyperion synthetic Electron/44.0',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    try {
      await mockConnectionHome(page);
      await setAppearance(page, 'light', locale);
      await installContextBridge(page, locale, true);
      await page.goto('/');
      await page.getByTestId('chat-bubble').click();
      const panel = page.getByTestId('live-chat-page');
      const mode = page.getByTestId('live-chat-mode-trigger');
      const input = page.locator('#live-chat-prompt');
      await input.fill('Keep this draft exactly.');
      for (const theme of ['light', 'dark']) {
        await page.evaluate(
          (theme) => (document.documentElement.dataset.theme = theme),
          theme,
        );
        for (const width of [320, 390, 1440]) {
          await page.setViewportSize({
            width,
            height: width === 320 ? 568 : 844,
          });
          await expect(mode).toHaveText('Ask');
          const provider = await page
            .getByTestId('live-chat-harness-trigger')
            .boundingBox();
          const trigger = await mode.boundingBox();
          expect(Math.abs(provider!.y - trigger!.y)).toBeLessThanOrEqual(1);
          expect(provider!.x + provider!.width).toBeLessThanOrEqual(trigger!.x);
          await mode.click();
          await expect(mode).toHaveAttribute('aria-expanded', 'true');
          const ask = page.getByRole('menuitemradio', {
            name: 'Ask',
            exact: true,
          });
          const auto = page.getByRole('menuitemradio', {
            name: 'Auto',
            exact: true,
          });
          await expect(ask).toBeFocused();
          await expect(ask).toHaveAttribute('aria-checked', 'true');
          const popup = page.getByTestId('live-chat-mode-popover');
          const box = await popup.boundingBox();
          const panelBox = await panel.boundingBox();
          expect(box!.x).toBeGreaterThanOrEqual(panelBox!.x);
          expect(box!.x + box!.width).toBeLessThanOrEqual(
            panelBox!.x + panelBox!.width,
          );
          expect(box!.y).toBeGreaterThanOrEqual(panelBox!.y);
          expect(box!.y + box!.height).toBeLessThanOrEqual(trigger!.y);
          expect(
            await popup.evaluate(
              (node) => node.scrollWidth <= node.clientWidth,
            ),
          ).toBe(true);
          expect(
            (
              await new AxeBuilder({ page })
                .include('#hyperion-chat-panel')
                .analyze()
            ).violations,
          ).toEqual([]);
          await page.screenshot({
            path: testInfo.outputPath(
              `mode-${locale}-${theme}-${width}-open.png`,
            ),
          });
          await ask.press('ArrowDown');
          await expect(auto).toBeFocused();
          await auto.press('Home');
          await expect(ask).toBeFocused();
          await ask.press('End');
          await expect(auto).toBeFocused();
          await auto.press('Escape');
          await expect(popup).toHaveCount(0);
          await expect(mode).toBeFocused();
          await expect(panel).toBeVisible();
          await mode.press('ArrowDown');
          await auto.click();
          await expect(mode).toHaveText('Auto');
          await expect(mode).toBeFocused();
          await mode.press('Enter');
          await expect(auto).toBeFocused();
          await auto.press('ArrowUp');
          await ask.press('Space');
          await expect(mode).toHaveText('Ask');
          await mode.click();
          await ask.press('Tab');
          await expect(popup).toHaveCount(0);
          await expect(page.getByTestId('live-chat-send')).toBeFocused();
          await mode.click();
          await ask.press('Shift+Tab');
          await expect(popup).toHaveCount(0);
          await expect(
            page.getByTestId('live-chat-harness-trigger'),
          ).toBeFocused();
          await mode.click();
          await panel.getByRole('heading').click();
          await expect(popup).toHaveCount(0);
          await input.click();
          await expect(input).toHaveValue('Keep this draft exactly.');
          await page.screenshot({
            path: testInfo.outputPath(
              `mode-${locale}-${theme}-${width}-closed.png`,
            ),
          });
        }
      }
    } finally {
      await context.close();
    }
  });

  test(`backend public labels localize without changing replies or evidence (${locale})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      userAgent: 'Hyperion synthetic Electron/44.0',
    });
    const page = await context.newPage();
    try {
      await mockConnectionHome(page);
      await setAppearance(page, 'light', locale);
      await installContextBridge(page, locale, true);
      await page.goto('/');
      await page.getByTestId('chat-bubble').click();
      await page.locator('#live-chat-prompt').fill('Inspect workflow');
      await page.getByTestId('live-chat-send').click();
      await page.getByTestId('live-chat-approval-allow').click();
      await page.evaluate(() => {
        const events = [
          {
            type: 'action',
            turnId: 'turn-public',
            toolCallId: 'read',
            itemId: 'read',
            label: 'Read workflow',
            toolName: 'hyperion_get_run',
            status: 'completed',
            summary: 'Read workflow',
          },
          {
            type: 'action',
            turnId: 'turn-public',
            toolCallId: 'edit',
            itemId: 'edit',
            label: 'Edit content',
            status: 'failed',
            summary: 'Edit content',
          },
          {
            type: 'action',
            turnId: 'turn-public',
            toolCallId: 'create-first',
            itemId: 'create-first',
            label: 'Create workflow',
            status: 'failed',
            error: 'Temporary transport failure',
          },
          {
            type: 'action',
            turnId: 'turn-public',
            toolCallId: 'create-retry',
            itemId: 'create-retry',
            retryOf: 'create-first',
            label: 'Create workflow',
            status: 'completed',
            summary: 'Workflow created.',
          },
          {
            type: 'assistant-delta',
            itemId: 'answer-public',
            text: 'Read workflow\nEdit content',
          },
          {
            type: 'approval',
            turnId: 'turn-public',
            toolCallId: 'list',
            token: 'public-permission',
            toolName: 'hyperion_list_runs',
            autoEligible: false,
            label: 'List workflows',
          },
        ];
        for (const event of events)
          window.dispatchEvent(
            new CustomEvent('chat-test-event', {
              detail: { runId: null, threadId: 'thread-new', ...event },
            }),
          );
      });
      const panel = page.getByTestId('live-chat-page');
      const rows = panel.getByTestId('live-chat-activity-row');
      await expect(
        rows.nth(0).locator('.live-chat-activity-label'),
      ).toContainText(
        locale === 'es' ? 'Consultar el flujo' : 'Read the workflow',
      );
      await expect(
        rows.nth(0).locator('.live-chat-activity-summary'),
      ).toHaveText('Read workflow');
      await expect(
        rows.nth(0).getByTestId('live-chat-activity-status'),
      ).toContainText(locale === 'es' ? 'Completado' : 'Completed');
      await expect(
        rows.nth(0).getByTestId('live-chat-activity-status').locator('svg'),
      ).toBeVisible();
      await expect(
        rows.nth(1).locator('.live-chat-activity-label'),
      ).toContainText(locale === 'es' ? 'Editar contenido' : 'Edit content');
      await expect(
        rows.nth(1).getByTestId('live-chat-activity-status'),
      ).toContainText(
        locale === 'es' ? 'No se pudo completar' : 'Couldn’t complete',
      );
      await expect(
        rows
          .nth(1)
          .getByText(
            locale === 'es' ? 'Detalles técnicos' : 'Technical details',
          ),
      ).toBeVisible();
      await expect(
        rows.nth(1).getByTestId('live-chat-activity-status').locator('svg'),
      ).toBeVisible();
      await expect(rows.nth(2)).toHaveAttribute('data-status', 'recovered');
      await expect(
        rows.nth(2).getByTestId('live-chat-activity-status'),
      ).toContainText(
        locale === 'es' ? 'Completado tras reintento' : 'Completed after retry',
      );
      await expect(
        rows.nth(2).getByTestId('live-chat-activity-status').locator('svg'),
      ).toBeVisible();
      await expect(
        panel.getByTestId('live-chat-message-assistant').locator('p').last(),
      ).toHaveText('Read workflow\nEdit content');
      const permission = panel.getByTestId('live-chat-message-system');
      await expect(permission).toContainText(
        locale === 'es' ? 'Listar flujos' : 'List workflows',
      );
      await panel.getByTestId('live-chat-approval-allow').click();
      const history = panel.getByTestId('live-chat-permission-history').last();
      await history.locator('summary').click();
      await expect(history).toContainText(
        locale === 'es' ? 'Listar flujos' : 'List workflows',
      );
    } finally {
      await context.close();
    }
  });

  test(`tool updates are compact, correlated and leave results and permissions readable (${locale})`, async ({
    browser,
  }, testInfo) => {
    const context = await browser.newContext({
      userAgent: 'Hyperion synthetic Electron/44.0',
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    try {
      await mockConnectionHome(page);
      await setAppearance(page, 'light', locale);
      await installContextBridge(page, locale, true);
      await page.goto('/');
      await page.getByTestId('chat-bubble').click();
      await page
        .getByLabel(
          locale === 'es' ? 'Petición para el agente' : 'Request for the agent',
        )
        .fill('Review the workflow');
      await page.getByTestId('live-chat-send').click();
      await expect(page.getByTestId('live-chat-status')).toHaveText(
        locale === 'es' ? 'Esperando permiso' : 'Waiting for permission',
      );
      await page.getByTestId('live-chat-approval-allow').click();
      await expect(
        page.getByTestId('live-chat-permission-history').locator('summary'),
      ).toBeFocused();
      const emit = async (events: Record<string, unknown>[]) =>
        page.evaluate((events) => {
          for (const event of events)
            window.dispatchEvent(
              new CustomEvent('chat-test-event', {
                detail: { threadId: 'thread-new', ...event },
              }),
            );
        }, events);
      await emit([
        ...Array.from({ length: 8 }, (_, i) => ({
          type: 'action',
          toolCallId: `call-${i}`,
          label: `Read workflow ${i}`,
          status: 'running',
        })),
        ...Array.from({ length: 8 }, (_, i) => ({
          type: 'action',
          toolCallId: `call-${i}`,
          label: 'Harness action updated',
          status: 'completed',
        })),
        {
          type: 'assistant-delta',
          itemId: 'answer',
          text: 'The review is ready.\n\nAll original content stays visible.',
        },
        { type: 'action', toolCallId: 'call-0', status: 'completed' },
        {
          type: 'assistant-delta',
          itemId: 'answer',
          text: '\nNext: choose a date.',
        },
        { type: 'turn', status: 'completed' },
      ]);
      const panel = page.getByTestId('live-chat-page');
      await expect(panel.getByTestId('live-chat-activity-row')).toHaveCount(8);
      await expect(
        panel.getByTestId('live-chat-message-assistant'),
      ).toHaveCount(1);
      await expect(
        panel.getByTestId('live-chat-message-assistant'),
      ).toContainText('Next: choose a date.');
      await expect(
        panel.getByText('Harness action updated', { exact: true }),
      ).toHaveCount(0);
      await emit([
        {
          type: 'action',
          toolCallId: 'failure',
          label: 'Load artifact',
          status: 'failed',
          error: 'Artifact unavailable',
        },
      ]);
      const details = panel
        .getByText(locale === 'es' ? 'Detalles técnicos' : 'Technical details')
        .last();
      await expect(details).toBeVisible();
      await details.focus();
      await details.press('Enter');
      await expect(details).toBeFocused();
      await expect(panel.getByText('Artifact unavailable')).toBeVisible();
      await chooseMode(page, 'Auto');
      for (const theme of ['light', 'dark'] as const) {
        await page.evaluate(
          (theme) => (document.documentElement.dataset.theme = theme),
          theme,
        );
        for (const width of [390, 1280]) {
          await page.setViewportSize({ width, height: 844 });
          expect(
            await panel.evaluate(
              (node) => node.scrollWidth <= node.clientWidth,
            ),
          ).toBe(true);
          const violations = (
            await new AxeBuilder({ page })
              .include('[data-testid="live-chat-page"]')
              .analyze()
          ).violations;
          expect(violations).toEqual([]);
          await page.screenshot({
            path: testInfo.outputPath(`activity-${theme}-${width}.png`),
          });
        }
      }
      await emit([
        {
          type: 'assistant-delta',
          itemId: 'answer',
          text: '\nOriginal detail.\n'.repeat(60),
        },
      ]);
      const input = page.locator('#live-chat-prompt');
      await input.focus();
      const transcript = panel.getByTestId('live-chat-thread');
      await transcript.evaluate((node) => {
        node.scrollTop = 0;
        node.dispatchEvent(new Event('scroll'));
      });
      await emit([
        {
          type: 'action',
          toolCallId: 'call-0',
          status: 'completed',
          summary: 'Workflow loaded',
        },
      ]);
      await expect(input).toBeFocused();
      expect(await transcript.evaluate((node) => node.scrollTop)).toBe(0);
      await emit([
        {
          type: 'action',
          threadId: 'stale-thread',
          toolCallId: 'stale',
          label: 'Stale event',
          status: 'failed',
        },
      ]);
      await expect(panel.getByText('Stale event')).toHaveCount(0);
    } finally {
      await context.close();
    }
  });
}

test('an interrupted turn expires unanswered permission cards and releases context switching', async ({
  browser,
}) => {
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await installContextBridge(page);
    await page.goto('/');
    await page.getByTestId('chat-bubble').click();
    await page.getByLabel('Petición para el agente').fill('Create a workflow');
    await page.getByTestId('live-chat-send').click();
    await expect(page.getByTestId('live-chat-approval-allow')).toBeVisible();
    await page.evaluate(() => {
      window.dispatchEvent(
        new CustomEvent('chat-test-event', {
          detail: {
            type: 'connection',
            runId: 'previous-workflow',
            status: 'disconnected',
          },
        }),
      );
    });
    await expect(page.getByTestId('live-chat-approval-allow')).toBeVisible();
    await expect(page.getByTestId('live-chat-context')).toBeDisabled();
    await page.getByTestId('live-chat-stop').click();
    await expect(page.getByTestId('live-chat-approval-allow')).toHaveCount(0);
    await expect(page.getByTestId('live-chat-context')).toBeEnabled();
    await expect(page.getByTestId('live-chat-page')).toContainText(
      'Permiso ya no disponible',
    );
  } finally {
    await context.close();
  }
});

test('new workflow sends explicit null without an existing run and closing preserves the active turn', async ({
  browser,
}, testInfo) => {
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'dark', 'en');
    await installContextBridge(page, 'en');
    await page.goto('/');
    await page.getByTestId('chat-bubble').click();
    const panel = page.getByTestId('live-chat-page');
    await expect(panel.getByTestId('live-chat-context')).toHaveValue('');
    const input = panel.getByLabel('Request for the agent');
    await input.fill('Create a release workflow');
    await panel.getByTestId('live-chat-send').click();
    await expect(panel.getByTestId('live-chat-stop')).toBeVisible();
    await input.fill('Keep this next message');
    await panel.getByRole('button', { name: 'Close chat' }).click();
    await expect(page.getByTestId('chat-bubble')).toContainText(
      'Permission pending',
    );
    expect(await chatCalls(page)).toEqual([
      { method: 'connect', runId: null },
      { method: 'send', runId: null, text: 'Create a release workflow' },
    ]);
    await page.getByTestId('chat-bubble').click();
    await expect(input).toHaveValue('Keep this next message');
    await expect(panel.getByTestId('live-chat-context')).toBeDisabled();
    await expect(panel.getByTestId('live-chat-message-you')).toContainText(
      'Create a release workflow',
    );
    await panel.getByTestId('live-chat-approval-deny').click();
    await panel.getByTestId('live-chat-stop').click();
    expect((await chatCalls(page)).slice(-2)).toEqual([
      { method: 'approve', runId: null },
      { method: 'stop', runId: null },
    ]);
    for (const [width, height] of [
      [1280, 800],
      [390, 800],
      [320, 568],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(input).toBeVisible();
      const box = await panel.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      expect(box!.y + box!.height).toBeLessThanOrEqual(height);
      const sendBox = await panel.getByTestId('live-chat-send').boundingBox();
      expect(sendBox!.y + sendBox!.height).toBeLessThan(box!.y + box!.height);
      expect(
        (await panel.getByTestId('live-chat-thread').boundingBox())!.height,
      ).toBeGreaterThanOrEqual(72);
      expect(
        await panel.evaluate((node) => node.scrollWidth <= node.clientWidth),
      ).toBe(true);
      await page.screenshot({
        path: testInfo.outputPath(`chat-new-en-dark-${width}.png`),
      });
      expect(
        (
          await new AxeBuilder({ page })
            .include('#hyperion-chat-panel')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze()
        ).violations,
      ).toEqual([]);
    }
  } finally {
    await context.close();
  }
});

test('canvas navigation never retargets a running chat and context changes retain separate drafts', async ({
  browser,
  request,
}, testInfo) => {
  const first = await createRun(request, 'Workflow Alpha');
  const second = await createRun(request, 'Workflow Beta');
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await page.route('**/api/runs', (route) =>
      route.fulfill({ json: [first, second] }),
    );
    await page.route('**/api/events', (route) =>
      route.fulfill({
        contentType: 'text/event-stream',
        body: `event: snapshot\ndata: ${JSON.stringify([first, second])}\n\n`,
      }),
    );
    await setAppearance(page, 'light', 'es');
    await installContextBridge(page, 'es', true);
    await page.goto(`/?run=${first.id}`);
    await expect(
      page.getByRole('heading', { name: 'Workflow Alpha' }),
    ).toBeVisible();
    await page.getByTestId('chat-bubble').click();
    const panel = page.getByTestId('live-chat-page');
    const input = panel.getByLabel('Petición para el agente');
    const selector = panel.getByTestId('live-chat-context');
    await chooseMode(page, 'Auto');
    const mode = page.getByTestId('live-chat-mode-trigger');
    await input.fill('Work on Alpha');
    await panel.getByTestId('live-chat-send').click();
    await expect(selector).toBeDisabled();
    await page.getByRole('button', { name: 'Mis flujos', exact: true }).click();
    await page.getByRole('button', { name: /Workflow Beta/ }).click();
    await expect(
      page.getByRole('heading', { name: 'Workflow Beta' }),
    ).toBeVisible();
    await expect(selector).toHaveValue(first.id);
    await expect(selector).toBeDisabled();
    await panel.getByTestId('live-chat-approval-allow').click();
    await panel.getByTestId('live-chat-stop').click();
    expect(
      (await chatCalls(page))
        .filter((call) => call.method !== 'setPermissionMode')
        .map(({ runId }) => runId),
    ).toEqual([first.id, first.id, first.id, first.id]);
    await expect(selector).toBeEnabled();
    await expect(panel).toContainText('Este chat sigue vinculado a otro flujo');
    await input.fill('Alpha draft');
    await selector.selectOption(second.id);
    await expect(input).toHaveValue('');
    await expect(panel.getByTestId('live-chat-message-you')).toHaveCount(0);
    await input.fill('Beta draft');
    await selector.selectOption('');
    await input.fill('New workflow draft');
    await selector.selectOption(second.id);
    await expect(input).toHaveValue('Beta draft');
    await expect(mode).toHaveText('Auto');
    await page.getByRole('button', { name: 'Ver paso: Agent work' }).click();
    await expect(page.getByTestId('resultado-stage')).toBeVisible();
    await expect(panel).toBeVisible();
    expect(
      (
        await new AxeBuilder({ page })
          .include('#hyperion-chat-panel')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.screenshot({
      path: testInfo.outputPath('chat-current-es-light.png'),
    });
    await chooseFromAppMenu(page, 'Ajustes');
    await page.getByRole('combobox', { name: 'Idioma' }).selectOption('en');
    await page.getByRole('button', { name: 'Close dialog' }).click();
    await expect(
      panel.getByRole('heading', { name: 'Chat with Hyperion' }),
    ).toBeVisible();
    await expect(panel.getByLabel('Request for the agent')).toHaveValue(
      'Beta draft',
    );
    await expect(selector).toHaveValue(second.id);
    await expect(mode).toHaveText('Auto');
    expect(
      (await chatCalls(page)).filter((call) => call.method === 'send'),
    ).toHaveLength(1);
  } finally {
    await context.close();
  }
});

test('chat keeps every canvas action reachable without overlapping the continuation or zoom controls', async ({
  browser,
  request,
}, testInfo) => {
  const run = await createRun(request, 'Native-size canvas controls');
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    viewport: { width: 1200, height: 788 },
  });
  const page = await context.newPage();
  try {
    await setAppearance(page, 'light', 'es');
    await installContextBridge(page);
    await page.goto(`/?run=${run.id}`);
    await page.getByTestId('chat-bubble').click();
    const toolbar = page.locator('.canvas-workspace > .canvas-tools');
    await expect(
      toolbar.getByRole('button', { name: 'Pausar', exact: true }),
    ).toBeVisible();
    await expect(page.locator('.canvas-next')).toContainText(
      'Continuar desde el chat',
    );
    for (const width of [1200, 1000, 1440]) {
      await page.setViewportSize({ width, height: 788 });
      for (const resultOpen of [false, true]) {
        if (resultOpen) {
          await page
            .getByRole('button', { name: 'Ver paso: Agent work' })
            .click();
          await expect(page.getByTestId('resultado-stage')).toBeVisible();
        }
        const layout = await page
          .locator('.canvas-workspace')
          .evaluate((workspace) => {
            const canvas = workspace.getBoundingClientRect();
            const tools = workspace.querySelector('.canvas-tools')!;
            const buttons = [...tools.querySelectorAll('button')];
            const obstacles = [
              ...workspace.querySelectorAll(
                '.canvas-next, .react-flow__controls, .resultado-stage',
              ),
            ].map((element) => element.getBoundingClientRect());
            const overlaps = (a: DOMRect, b: DOMRect) =>
              Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
              Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
            return buttons.map((button) => {
              const box = button.getBoundingClientRect();
              const hit = document.elementFromPoint(
                box.x + box.width / 2,
                box.y + box.height / 2,
              );
              return {
                name:
                  button.textContent?.trim() ||
                  button.getAttribute('aria-label'),
                visible: box.width > 0 && box.height > 0,
                withinCanvas:
                  box.left >= canvas.left &&
                  box.right <= canvas.right &&
                  box.bottom <= canvas.bottom,
                textFits: button.scrollWidth <= button.clientWidth + 1,
                reachable: hit === button || button.contains(hit),
                overlapping:
                  obstacles.some((other) => overlaps(box, other)) ||
                  buttons.some(
                    (other) =>
                      other !== button &&
                      overlaps(box, other.getBoundingClientRect()),
                  ),
              };
            });
          });
        expect(layout.length).toBeGreaterThanOrEqual(6);
        expect(
          layout.filter(
            (button) =>
              !button.visible ||
              !button.withinCanvas ||
              !button.textFits ||
              !button.reachable ||
              button.overlapping,
          ),
        ).toEqual([]);
        await page.screenshot({
          path: testInfo.outputPath(
            `canvas-actions-${width}-${resultOpen ? 'result' : 'canvas'}.png`,
          ),
        });
        if (resultOpen)
          await page
            .getByRole('button', { name: 'Cerrar resultado', exact: true })
            .click();
      }
    }
    await toolbar.getByRole('button', { name: 'Petición original' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  } finally {
    await context.close();
  }
});

test('Desktop chat opens beside the canvas and preserves its draft on Escape', async ({
  browser,
}) => {
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await page.addInitScript(() => {
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: 'es', locale: 'es' }),
          onLanguageChanged: () => () => {},
          setLanguage: async () => {},
          liveChat: {
            connect: async () => ({ connected: false }),
            chooseCodex: async () => ({ selected: false }),
            send: async () => {},
            stop: async () => {},
            approve: async () => {},
            resolveUncertain: async () => {},
            onEvent: () => () => {},
          },
        },
      });
    });
    await page.goto('/');
    const bubble = page.getByTestId('chat-bubble');
    await expect(bubble).toBeVisible();
    await bubble.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('live-chat-page')).toBeVisible();
    await expect(page.locator('.canvas-main')).toBeVisible();
    const input = page.getByLabel('Petición para el agente');
    await expect(input).toBeFocused();
    await input.fill('Crea un workflow nuevo');
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('live-chat-page')).not.toBeVisible();
    await expect(bubble).toBeFocused();
    await bubble.click();
    await expect(input).toHaveValue('Crea un workflow nuevo');
    await expect(page.getByTestId('live-chat-send')).toBeEnabled();
  } finally {
    await context.close();
  }
});

for (const locale of ['es', 'en'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`Desktop chat and the human-turn action do not overlap (${locale}, ${theme})`, async ({
      browser,
      request,
    }, testInfo) => {
      const run = await createDecisionRun(
        request,
        'Keep both floating actions reachable',
      );
      const context = await browser.newContext({
        userAgent: 'Hyperion synthetic Electron/44.0',
        viewport: { width: 1280, height: 800 },
      });
      const page = await context.newPage();
      try {
        await mockConnectionHome(page);
        await setAppearance(page, theme, locale);
        await installContextBridge(page, locale);
        await page.goto(`/?run=${run.id}`);

        const chat = page.getByTestId('chat-bubble');
        const action = page.locator('.canvas-next.human');
        await expect(chat).toBeVisible();
        await expect(action).toContainText(
          locale === 'es' ? 'Tu turno · 1 paso' : 'Your turn · 1 step',
        );

        for (const width of [1920, 1440, 1280, 760, 390]) {
          await page.setViewportSize({ width, height: 800 });
          for (const open of [false, true]) {
            if (open) {
              await chat.focus();
              await page.keyboard.press('Enter');
              await expect(page.getByTestId('live-chat-page')).toBeVisible();
            }
            const layout = await page.evaluate(() => {
              const chat = document.querySelector(
                '[data-testid="chat-bubble"]',
              )!;
              const action = document.querySelector('.canvas-next.human')!;
              const chatBox = chat.getBoundingClientRect();
              const actionBox = action.getBoundingClientRect();
              const overlap =
                Math.min(chatBox.right, actionBox.right) -
                  Math.max(chatBox.left, actionBox.left) >
                  1 &&
                Math.min(chatBox.bottom, actionBox.bottom) -
                  Math.max(chatBox.top, actionBox.top) >
                  1;
              const reachable = (node: Element, box: DOMRect) => {
                return [
                  [box.left + box.width / 2, box.top + box.height / 2],
                  [box.left + 8, box.top + 8],
                  [box.right - 8, box.top + 8],
                  [box.left + 8, box.bottom - 8],
                  [box.right - 8, box.bottom - 8],
                ].every(([x, y]) => {
                  const hit = document.elementFromPoint(x!, y!);
                  return hit === node || node.contains(hit);
                });
              };
              return {
                overlap,
                chatReachable: reachable(chat, chatBox),
                actionReachable: reachable(action, actionBox),
              };
            });
            expect(layout).toEqual({
              overlap: false,
              chatReachable: true,
              actionReachable: true,
            });
            await chat.click({ trial: true });
            await action.click({ trial: true });
            await chat.focus();
            await expect(chat).toBeFocused();
            await action.focus();
            await expect(action).toBeFocused();
            await page.screenshot({
              path: testInfo.outputPath(
                `actions-${width}-${open ? 'open' : 'closed'}.png`,
              ),
            });
            if (open) {
              await chat.click();
              await expect(
                page.getByTestId('live-chat-page'),
              ).not.toBeVisible();
            }
          }
        }
      } finally {
        await context.close();
      }
    });
  }
}

test('Desktop live Codex chat renders protocol events and makes a real stop request', async ({
  browser,
  request,
}) => {
  const run = await createRun(request);
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await page.addInitScript(() => {
      let listener: ((event: unknown) => void) | undefined;
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: 'es', locale: 'es' }),
          onLanguageChanged: () => () => {},
          setLanguage: async () => {},
          liveChat: {
            connect: async (runId: string) => {
              listener?.({ type: 'connection', status: 'connected' });
              listener?.({ type: 'thread', runId, threadId: 'thread-live' });
              return { connected: true };
            },
            chooseCodex: async () => ({ selected: true }),
            send: async () => {
              listener?.({
                type: 'user-message',
                threadId: 'thread-live',
                text: 'Inicia la tarea',
              });
              listener?.({
                type: 'turn',
                threadId: 'thread-live',
                turnId: 'turn-live',
                status: 'running',
              });
              listener?.({
                type: 'approval',
                threadId: 'thread-live',
                token: 'approval-1',
                arguments: { forbidden: 'not rendered' },
              });
            },
            approve: async (
              _runId: string,
              token: string,
              decision: string,
            ) => {
              listener?.({
                type: 'approval-resolved',
                threadId: 'thread-live',
                token,
                decision: decision === 'allow' ? 'allowed' : 'denied',
              });
              if (decision !== 'allow') return;
              listener?.({
                type: 'action',
                threadId: 'thread-live',
                status: 'running',
                label: 'Hyperion: hyperion_step',
                arguments: { forbidden: 'not rendered' },
              });
              listener?.({
                type: 'assistant-delta',
                threadId: 'thread-live',
                itemId: 'assistant-live',
                text: 'La tarea empezó.',
              });
            },
            resolveUncertain: async () => {},
            stop: async () =>
              listener?.({
                type: 'turn',
                threadId: 'thread-live',
                turnId: 'turn-live',
                status: 'interrupted',
              }),
            onEvent: (callback: (event: unknown) => void) => {
              listener = callback;
              return () => {
                listener = undefined;
              };
            },
          },
        },
      });
    });
    await page.goto(`/?run=${run.id}`);
    await page.getByRole('button', { name: 'Chat' }).click();
    const panel = page.getByTestId('live-chat-page');
    await expect(
      panel.getByRole('button', { name: 'Opciones de conexión' }),
    ).toHaveCount(0);
    await panel.getByLabel('Petición para el agente').fill('Inicia la tarea');
    await panel.getByTestId('live-chat-send').click();
    await expect(panel.getByTestId('live-chat-status')).toContainText(
      'Esperando permiso',
    );
    await expect(panel.getByTestId('live-chat-message-you')).toContainText(
      'Inicia la tarea',
    );
    await expect(panel.getByTestId('live-chat-approval-allow')).toBeVisible();
    await expect(panel.getByTestId('live-chat-approval-deny')).toBeVisible();
    await expect(panel).not.toContainText('not rendered');
    await panel.getByTestId('live-chat-approval-allow').click();
    await expect(
      panel.getByTestId('live-chat-message-assistant'),
    ).toContainText('La tarea empezó.');
    await expect(
      panel
        .getByTestId('live-chat-activity-row')
        .getByText('Hyperion: hyperion_step'),
    ).toBeVisible();
    await panel.getByTestId('live-chat-stop').click();
    await expect(
      panel.getByTestId('live-chat-message-assistant'),
    ).toContainText('Interrumpido');
  } finally {
    await context.close();
  }
});

test('Desktop sends connection setup to Connections instead of expanding chat settings', async ({
  browser,
  request,
}) => {
  const run = await createRun(request);
  const context = await browser.newContext({
    userAgent: 'Hyperion synthetic Electron/44.0',
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  try {
    await mockConnectionHome(page);
    await setAppearance(page, 'light', 'es');
    await page.addInitScript(() => {
      let listener: ((event: unknown) => void) | undefined;
      Object.defineProperty(window, 'hyperionDesktop', {
        configurable: true,
        value: {
          getLanguage: async () => ({ preference: 'es', locale: 'es' }),
          onLanguageChanged: () => () => {},
          setLanguage: async () => {},
          liveChat: {
            connect: async () => {
              listener?.({
                type: 'connection',
                status: 'disconnected',
                message:
                  'Codex is not installed or is not available to Hyperion Desktop. Install Codex locally, then choose its executable and retry.',
              });
              return { connected: false, setup: 'missing' };
            },
            chooseCodex: async () => ({ selected: true }),
            send: async () => {},
            stop: async () => {},
            approve: async () => {},
            resolveUncertain: async () => {},
            onEvent: (callback: (event: unknown) => void) => {
              listener = callback;
              return () => {
                listener = undefined;
              };
            },
          },
        },
      });
    });
    await page.goto(`/?run=${run.id}`);
    await page.getByRole('button', { name: 'Chat' }).click();
    const panel = page.getByTestId('live-chat-page');
    await expect(panel.getByTestId('live-chat-send')).toBeDisabled();
    await panel.getByLabel('Petición para el agente').fill('Inicia la tarea');
    await panel.getByTestId('live-chat-send').click();
    await expect(panel.locator('.live-chat-notice')).toContainText(
      'Codex is not installed',
    );
    await expect(
      panel.getByRole('button', { name: 'Opciones de conexión' }),
    ).toHaveCount(0);
    await panel.getByTestId('live-chat-open-connections').click();
    await expect(page.getByRole('dialog')).toContainText('Conexiones');
    await expect(panel).toBeHidden();
  } finally {
    await context.close();
  }
});
