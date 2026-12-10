import assert from 'node:assert/strict';
import test from 'node:test';
import { translate } from '../src/i18n/core.js';
import {
  updateActivity,
  appendAssistant,
  groupTranscript,
  settleActivities,
  localizePublicActionLabel,
  reconcileActivityAttempts,
  activityNeedsAttention,
  activityGroupStatus,
  activityStatusLabel,
  type ThreadMessage,
} from '../src/client/live-chat-transcript';

test('only the fixed backend public vocabulary localizes in Spanish and English', () => {
  const labels = [
    ['List workflows', 'Listar flujos', 'List workflows'],
    ['Read workflow', 'Consultar el flujo', 'Read the workflow'],
    [
      'Wait for workflow',
      'Esperar un cambio del flujo',
      'Wait for a workflow change',
    ],
    ['Create workflow', 'Crear un flujo', 'Create a workflow'],
    [
      'Revise workflow plan',
      'Proponer una revisión del plan',
      'Propose a plan revision',
    ],
    [
      'Update workflow step',
      'Actualizar un paso del flujo',
      'Update a workflow step',
    ],
    ['Read content', 'Leer contenido', 'Read content'],
    ['Edit content', 'Editar contenido', 'Edit content'],
    ['Delete content', 'Eliminar contenido', 'Delete content'],
    ['Move content', 'Mover contenido', 'Move content'],
    ['Search content', 'Buscar contenido', 'Search content'],
    ['Run command', 'Ejecutar comando', 'Run command'],
    ['Process request', 'Procesar solicitud', 'Process request'],
    ['Fetch content', 'Obtener contenido', 'Fetch content'],
    ['Change mode', 'Cambiar modo', 'Change mode'],
    ['Harness action', 'Acción del proveedor', 'Provider action'],
  ] as const;
  for (const [input, es, en] of labels) {
    assert.equal(
      localizePublicActionLabel(input, (key) => translate('es', key)),
      es,
    );
    assert.equal(
      localizePublicActionLabel(input, (key) => translate('en', key)),
      en,
    );
  }
  for (const original of [
    'Read workflow report.txt',
    'read workflow',
    'Completado',
    'constructor',
    '__proto__',
    'Hyperion: hyperion_step',
  ]) {
    assert.equal(
      localizePublicActionLabel(original, () => {
        throw new Error('Arbitrary content must not be translated');
      }),
      original,
    );
  }
});

test('tool updates keep one stable item and its original label across assistant chunks', () => {
  let items: ThreadMessage[] = [];
  items = updateActivity(
    items,
    { toolCallId: 'tool-1', label: 'Read workflow', status: 'running' },
    'thread',
    'event-1',
  );
  items = appendAssistant(items, 'answer', 'Result: ', 'Codex');
  items = updateActivity(
    items,
    {
      toolCallId: 'tool-1',
      status: 'completed',
      label: 'Harness action updated',
    },
    'thread',
    'event-2',
  );
  items = appendAssistant(items, 'answer', 'ready.', 'Codex');
  assert.equal(items.length, 2);
  assert.equal(items[0]?.id, 'event-1');
  assert.equal(items[0]?.text, 'Read workflow');
  assert.equal(items[0]?.activity?.status, 'completed');
  assert.equal(items[1]?.text, 'Result: ready.');
});

test('distinct calls and calls from different sessions never collapse by label', () => {
  let items: ThreadMessage[] = [];
  for (const [thread, id, event] of [
    ['a', '1', 'first'],
    ['a', '2', 'second'],
    ['b', '1', 'third'],
    ['a', '', 'fourth'],
    ['a', '', 'fifth'],
  ])
    items = updateActivity(
      items,
      { toolCallId: id, label: 'Read workflow' },
      thread!,
      event!,
    );
  assert.equal(items.length, 5);
  assert.equal(groupTranscript(items).length, 1);
});

test('pending permissions and answers remain separate from activity groups', () => {
  const items = updateActivity(
    [],
    { toolCallId: '1', label: 'Read', status: 'failed', error: 'Unavailable' },
    'a',
    'first',
  );
  items.push({
    id: 'permission',
    role: 'system',
    text: 'Publish',
    approvalToken: 'p',
  });
  items.push({
    id: 'answer',
    role: 'assistant',
    text: 'I could not read the workflow.',
  });
  const groups = groupTranscript(items);
  assert.equal(groups.length, 3);
  assert.equal(groups[0]?.kind, 'activity');
  assert.equal(items[0]?.activity?.error, 'Unavailable');
});

test('ending a turn does not fabricate successful tool execution', () => {
  const items = updateActivity(
    [],
    { toolCallId: '1', label: 'Read', status: 'running' },
    'a',
    'first',
  );
  assert.equal(
    settleActivities(items, 'completed')[0]?.activity?.status,
    'unconfirmed',
  );
  assert.equal(
    settleActivities(items, 'interrupted')[0]?.activity?.status,
    'interrupted',
  );
  assert.equal(
    settleActivities(items, 'failed')[0]?.activity?.status,
    'failed',
  );
});

test('an explicitly linked successful retry recovers its earlier failed action without erasing it', () => {
  let items = updateActivity(
    [],
    {
      turnId: 'turn-1',
      toolCallId: 'create-1',
      label: 'Create workflow',
      status: 'failed',
      error: 'The local tool timed out.',
    },
    'thread-1',
    'failed-create',
  );
  items = updateActivity(
    items,
    {
      turnId: 'turn-1',
      toolCallId: 'create-2',
      retryOf: 'create-1',
      label: 'Create workflow',
      status: 'completed',
      summary: 'Workflow created.',
    },
    'thread-1',
    'successful-create',
  );

  const display = reconcileActivityAttempts(items);
  assert.equal(display.length, 2, 'the failed receipt remains in history');
  assert.equal(display[0]?.activity?.status, 'recovered');
  assert.equal(display[0]?.activity?.error, 'The local tool timed out.');
  assert.equal(activityNeedsAttention(display[0]!), false);
  assert.equal(activityGroupStatus(display), 'success');
});

test('same-label actions remain independent without an explicit retry link', () => {
  let items = updateActivity(
    [],
    {
      turnId: 'turn-1',
      toolCallId: 'create-1',
      label: 'Create workflow',
      status: 'failed',
      error: 'The local tool timed out.',
    },
    'thread-1',
    'failed-create',
  );
  items = updateActivity(
    items,
    {
      turnId: 'turn-1',
      toolCallId: 'create-2',
      label: 'Create workflow',
      status: 'completed',
      summary: 'A different workflow was created.',
    },
    'thread-1',
    'successful-create',
  );

  const display = reconcileActivityAttempts(items);
  assert.equal(display[0]?.activity?.status, 'failed');
  assert.equal(activityGroupStatus(display), 'error');
});

test('a final failed action remains an error', () => {
  const items = updateActivity(
    [],
    {
      turnId: 'turn-1',
      toolCallId: 'update-1',
      label: 'Update workflow step',
      status: 'failed',
      error: 'The service rejected the update.',
    },
    'thread-1',
    'failed-update',
  );
  const display = reconcileActivityAttempts(items);
  assert.equal(display[0]?.activity?.status, 'failed');
  assert.equal(activityNeedsAttention(display[0]!), true);
  assert.equal(activityGroupStatus(display), 'error');
});

test('a canonically verified create receipt replaces a provider false negative without erasing its diagnostic', () => {
  let items = updateActivity(
    [],
    {
      turnId: 'turn-1',
      toolCallId: 'create-1',
      label: 'Create workflow',
      status: 'failed',
      error: 'The provider reported this tool call as failed.',
    },
    'thread-1',
    'failed-create',
  );
  items = updateActivity(
    items,
    {
      turnId: 'turn-1',
      toolCallId: 'create-1',
      label: 'Create workflow',
      status: 'verified',
      summary: 'Workflow creation verified against current Hyperion state.',
    },
    'thread-1',
    'verified-create',
  );
  assert.equal(items.length, 1);
  assert.equal(items[0]?.activity?.status, 'verified');
  assert.equal(
    items[0]?.activity?.error,
    'The provider reported this tool call as failed.',
  );
  assert.equal(activityNeedsAttention(items[0]!), false);
  assert.equal(activityGroupStatus(items), 'success');
  assert.equal(activityStatusLabel('verified'), 'Creación verificada');
});

test('a group stays neutral until every receipt has a verified terminal success', () => {
  const items: ThreadMessage[] = [
    {
      id: 'success',
      role: 'system',
      text: 'Read workflow',
      activity: { status: 'completed' },
    },
    {
      id: 'cancelled',
      role: 'system',
      text: 'Create workflow',
      activity: { status: 'cancelled' },
    },
  ];
  assert.equal(activityGroupStatus(items), 'neutral');
});

test('reused tool IDs across turns retain separate evidence and safe summaries', () => {
  let items = updateActivity(
    [],
    {
      toolCallId: '1',
      turnId: 'first',
      label: 'Read',
      status: 'completed',
      summary: 'First result',
    },
    'thread',
    'a',
  );
  items = updateActivity(
    items,
    { toolCallId: '1', turnId: 'second', label: 'Read', status: 'running' },
    'thread',
    'b',
  );
  items = updateActivity(
    items,
    {
      toolCallId: '1',
      turnId: 'second',
      status: 'completed',
      summary: 'Second result',
    },
    'thread',
    'c',
  );
  assert.equal(items.length, 2);
  assert.equal(items[0]?.activity?.summary, 'First result');
  assert.equal(items[1]?.activity?.summary, 'Second result');
});

test('legacy item IDs correlate without assuming an unknown call identity', () => {
  let items = updateActivity(
    [],
    { itemId: 'legacy', label: 'Read workflow', status: 'running' },
    'thread',
    'first',
  );
  items = updateActivity(
    items,
    { itemId: 'legacy', status: 'succeeded' },
    'thread',
    'second',
  );
  assert.equal(items.length, 1);
  assert.equal(items[0]?.id, 'first');
  assert.equal(items[0]?.text, 'Read workflow');
  assert.equal(items[0]?.activity?.status, 'succeeded');
});
