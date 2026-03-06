import { memo } from 'react';
import type { NodeProps } from '@xyflow/react';
import type { HiFiNode as HiFiNodeType } from '../../types';
import { NodeHeader } from './NodeHeader';
import { NodePort } from './NodePort';

function HiFiNodeComponent({ id, data, selected }: NodeProps<HiFiNodeType>) {
  const inputs = data.ports.filter((p) => p.direction === 'input');
  const outputs = data.ports.filter((p) => p.direction === 'output');

  return (
    <div
      className={`bg-zinc-800 rounded-lg border min-w-[180px] shadow-lg ${
        selected ? 'border-blue-500 shadow-blue-500/20' : 'border-zinc-700'
      }`}
    >
      <NodeHeader nodeId={id} name={data.name} componentType={data.componentType} iconName={data.iconName} />
      <div className="flex justify-between gap-4 py-2">
        <div className="flex flex-col gap-0.5">
          {inputs.map((port) => (
            <NodePort key={port.key} port={port} nodeId={id} />
          ))}
        </div>
        <div className="flex flex-col gap-0.5">
          {outputs.map((port) => (
            <NodePort key={port.key} port={port} nodeId={id} />
          ))}
        </div>
      </div>
    </div>
  );
}

export const HiFiNode = memo(HiFiNodeComponent);
