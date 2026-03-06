import { BezierEdge, type EdgeProps } from '@xyflow/react';
import type { CableEdge as CableEdgeType } from '../../types';
import { CONNECTOR_META } from '../../data/connectors';
import { useFlowStore } from '../../store/use-flow-store';

export function CableEdge(props: EdgeProps<CableEdgeType>) {
  const connectorType = props.data?.connectorType ?? 'rca';
  const meta = CONNECTOR_META[connectorType];
  const dimPower = useFlowStore((s) => s.dimPowerEdges);
  const isDimmed = dimPower && connectorType === 'power' && !props.selected;

  return (
    <BezierEdge
      {...props}
      style={{
        stroke: props.selected ? '#3b82f6' : meta.color,
        strokeWidth: props.selected ? 3.5 : 2.5,
        opacity: isDimmed ? 0.1 : 1,
        filter: props.selected ? 'drop-shadow(0 0 4px rgba(59,130,246,0.5))' : undefined,
      }}
    />
  );
}
