import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { BpmnSymbol } from './BpmnSymbol';
import { t, useLocale } from './i18n';

export type StartAnchorData = { horizontal: boolean };

/**
 * A visual entry marker for ordinary dependency graphs.
 *
 * It is deliberately not a persisted workflow step: simple plans do not have
 * BPMN control nodes, yet their first actionable task still needs a clear
 * canvas entry point.
 */
export function StartAnchorNode({ data }: NodeProps<Node<StartAnchorData>>) {
  useLocale();
  return (
    <div
      className="canvas-start-anchor"
      data-testid="canvas-start-anchor"
      aria-label={t('Inicio del flujo')}
    >
      <BpmnSymbol kind="start" />
      <span>{t('Inicio')}</span>
      <Handle
        type="source"
        position={data.horizontal ? Position.Right : Position.Bottom}
      />
    </div>
  );
}
