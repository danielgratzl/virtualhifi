import { Handle, Position } from '@xyflow/react';
import type { PortInstance } from '../../types';
import { CONNECTOR_META } from '../../data/connectors';
import { portId } from '../../utils/id-generator';
import { useIsMobile } from '../../hooks/use-is-mobile';

interface NodePortProps {
  port: PortInstance;
  nodeId: string;
}

export function NodePort({ port, nodeId }: NodePortProps) {
  const meta = CONNECTOR_META[port.connectorType];
  const isInput = port.direction === 'input';
  const handleId = portId(nodeId, port.key);
  const isMobile = useIsMobile();

  const handleSize = isMobile ? 18 : 12;
  const handleOffset = isMobile ? -9 : -6;

  return (
    <div
      className={`relative flex items-center gap-1.5 py-0.5 ${isInput ? 'flex-row' : 'flex-row-reverse'}`}
    >
      <Handle
        type={isInput ? 'target' : 'source'}
        position={isInput ? Position.Left : Position.Right}
        id={handleId}
        className="!border-2 !rounded-full !border-zinc-900 transition-shadow shrink-0"
        style={{
          width: handleSize,
          height: handleSize,
          backgroundColor: meta.color,
          position: 'relative',
          top: 'auto',
          left: 'auto',
          right: 'auto',
          transform: 'none',
          marginLeft: isInput ? handleOffset : 0,
          marginRight: isInput ? 0 : handleOffset,
        }}
        title={`${port.label} (${meta.label})`}
      />
      <span className="text-[10px] text-zinc-400 select-none whitespace-nowrap">
        {port.label}
      </span>
      <span
        className="text-[8px] font-mono px-1 rounded"
        style={{ backgroundColor: meta.color + '30', color: meta.color }}
      >
        {meta.label}
      </span>
    </div>
  );
}
