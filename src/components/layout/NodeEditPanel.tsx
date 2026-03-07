import { createElement, useState } from 'react';
import { IconX } from '@tabler/icons-react';
import { useFlowStore } from '../../store/use-flow-store';
import { CONNECTOR_META } from '../../data/connectors';
import { ICON_REGISTRY, ICON_NAMES, getIconComponent } from '../../data/icons';
import type {
  ConnectorType,
  PortDirection,
  PortInstance,
  HiFiNodeData,
} from '../../types';
import { nanoid } from 'nanoid';

const connectorTypes = Object.keys(CONNECTOR_META) as ConnectorType[];

interface NodeEditPanelProps {
  mobile?: boolean;
}

export function NodeEditPanel({ mobile }: NodeEditPanelProps) {
  const nodes = useFlowStore((s) => s.nodes);
  const updateNodeData = useFlowStore((s) => s.updateNodeData);
  const onNodesChange = useFlowStore((s) => s.onNodesChange);

  const selectedNode = nodes.find((n) => n.selected);

  if (!selectedNode) return null;

  const deselect = () => {
    onNodesChange(
      nodes.map((n) => ({ type: 'select' as const, id: n.id, selected: false }))
    );
  };

  if (mobile) {
    return (
      <div className="absolute inset-0 z-50 bg-zinc-900 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800">
          <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            Edit Component
          </h2>
          <button onClick={deselect} className="p-1.5 text-zinc-400 hover:text-zinc-200">
            <IconX size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <NodeEditor
            key={selectedNode.id}
            nodeId={selectedNode.id}
            name={selectedNode.data.name}
            componentType={selectedNode.data.componentType}
            iconName={selectedNode.data.iconName}
            ports={selectedNode.data.ports}
            updateNodeData={updateNodeData}
          />
        </div>
      </div>
    );
  }

  return (
    <aside className="w-64 bg-zinc-900 border-l border-zinc-800 p-3 flex flex-col gap-3 overflow-y-auto">
      <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
        Edit Component
      </h2>
      <NodeEditor
        key={selectedNode.id}
        nodeId={selectedNode.id}
        name={selectedNode.data.name}
        componentType={selectedNode.data.componentType}
        iconName={selectedNode.data.iconName}
        ports={selectedNode.data.ports}
        updateNodeData={updateNodeData}
      />
    </aside>
  );
}

function NodeEditor({
  nodeId,
  name,
  componentType,
  iconName,
  ports,
  updateNodeData,
}: {
  nodeId: string;
  name: string;
  componentType: string;
  iconName: string;
  ports: PortInstance[];
  updateNodeData: (id: string, data: Partial<Pick<HiFiNodeData, 'componentType' | 'name' | 'iconName' | 'ports'>>) => void;
}) {
  const [localName, setLocalName] = useState(name);
  const [prevName, setPrevName] = useState(name);
  if (name !== prevName) {
    setPrevName(name);
    setLocalName(name);
  }

  const [localType, setLocalType] = useState(componentType);
  const [prevType, setPrevType] = useState(componentType);
  if (componentType !== prevType) {
    setPrevType(componentType);
    setLocalType(componentType);
  }

  const commitName = () => {
    const trimmed = localName.trim();
    if (trimmed && trimmed !== name) {
      updateNodeData(nodeId, { name: trimmed });
    } else {
      setLocalName(name);
    }
  };

  const commitType = () => {
    const trimmed = localType.trim();
    if (trimmed && trimmed !== componentType) {
      updateNodeData(nodeId, { componentType: trimmed });
    } else {
      setLocalType(componentType);
    }
  };

  const addPort = (direction: PortDirection) => {
    const key = `port-${nanoid(6)}`;
    const newPort: PortInstance = {
      key,
      label: direction === 'input' ? 'New Input' : 'New Output',
      direction,
      connectorType: 'rca',
    };
    updateNodeData(nodeId, { ports: [...ports, newPort] });
  };

  const removePort = (key: string) => {
    updateNodeData(nodeId, { ports: ports.filter((p) => p.key !== key) });
  };

  const updatePort = (key: string, changes: Partial<PortInstance>) => {
    updateNodeData(nodeId, {
      ports: ports.map((p) => (p.key === key ? { ...p, ...changes } : p)),
    });
  };

  const reorderPorts = (fromKey: string, toKey: string) => {
    const newPorts = [...ports];
    const fromIdx = newPorts.findIndex((p) => p.key === fromKey);
    const toIdx = newPorts.findIndex((p) => p.key === toKey);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = newPorts.splice(fromIdx, 1);
    newPorts.splice(toIdx, 0, moved);
    updateNodeData(nodeId, { ports: newPorts });
  };

  const inputs = ports.filter((p) => p.direction === 'input');
  const outputs = ports.filter((p) => p.direction === 'output');

  return (
    <div className="flex flex-col gap-3">
      {/* Name */}
      <label className="flex flex-col gap-1">
        <span className="text-[10px] text-zinc-500 uppercase">Name</span>
        <input
          className="bg-zinc-800 text-zinc-100 text-xs px-2 py-1.5 rounded border border-zinc-700 outline-none focus:border-zinc-500"
          value={localName}
          onChange={(e) => setLocalName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => { if (e.key === 'Enter') commitName(); }}
        />
      </label>

      {/* Type */}
      <label className="flex flex-col gap-1">
        <span className="text-[10px] text-zinc-500 uppercase">Type</span>
        <input
          className="bg-zinc-800 text-zinc-100 text-xs px-2 py-1.5 rounded border border-zinc-700 outline-none focus:border-zinc-500"
          value={localType}
          onChange={(e) => setLocalType(e.target.value)}
          onBlur={commitType}
          onKeyDown={(e) => { if (e.key === 'Enter') commitType(); }}
        />
      </label>

      {/* Icon */}
      <IconPicker
        selected={iconName}
        onChange={(name) => updateNodeData(nodeId, { iconName: name })}
      />

      {/* Inputs */}
      <PortSection
        title="Inputs"
        ports={inputs}
        onAdd={() => addPort('input')}
        onRemove={removePort}
        onUpdate={updatePort}
        onReorder={reorderPorts}
      />

      {/* Outputs */}
      <PortSection
        title="Outputs"
        ports={outputs}
        onAdd={() => addPort('output')}
        onRemove={removePort}
        onUpdate={updatePort}
        onReorder={reorderPorts}
      />
    </div>
  );
}

function IconPicker({
  selected,
  onChange,
}: {
  selected: string;
  onChange: (name: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] text-zinc-500 uppercase">Icon</span>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-zinc-800 text-zinc-100 text-xs px-2 py-1.5 rounded border border-zinc-700 hover:border-zinc-500"
      >
        {createElement(getIconComponent(selected), { size: 14, className: 'text-zinc-300' })}
        <span>{ICON_REGISTRY[selected]?.label ?? selected}</span>
      </button>
      {open && (
        <div className="grid grid-cols-6 gap-1 bg-zinc-800 border border-zinc-700 rounded p-1.5 max-h-40 overflow-y-auto">
          {ICON_NAMES.map((name) => (
            <button
              key={name}
              onClick={() => {
                onChange(name);
                setOpen(false);
              }}
              className={`p-1.5 rounded flex items-center justify-center ${
                name === selected
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'hover:bg-zinc-700 text-zinc-400'
              }`}
              title={ICON_REGISTRY[name].label}
            >
              {createElement(ICON_REGISTRY[name].component, { size: 16 })}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PortSection({
  title,
  ports,
  onAdd,
  onRemove,
  onUpdate,
  onReorder,
}: {
  title: string;
  ports: PortInstance[];
  onAdd: () => void;
  onRemove: (key: string) => void;
  onUpdate: (key: string, changes: Partial<PortInstance>) => void;
  onReorder: (fromKey: string, toKey: string) => void;
}) {
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [overKey, setOverKey] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-zinc-500 uppercase">{title}</span>
        <button
          onClick={onAdd}
          className="text-[10px] text-zinc-400 hover:text-zinc-200 px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700"
        >
          + Add
        </button>
      </div>
      {ports.length === 0 && (
        <span className="text-[10px] text-zinc-600 italic">None</span>
      )}
      {ports.map((port, idx) => (
        <PortRow
          key={port.key}
          port={port}
          onRemove={onRemove}
          onUpdate={onUpdate}
          isDragOver={overKey === port.key && dragKey !== port.key}
          onDragStart={() => setDragKey(port.key)}
          onDragOver={() => setOverKey(port.key)}
          onDragEnd={() => {
            if (dragKey && overKey && dragKey !== overKey) {
              onReorder(dragKey, overKey);
            }
            setDragKey(null);
            setOverKey(null);
          }}
          onMoveUp={idx > 0 ? () => onReorder(port.key, ports[idx - 1].key) : undefined}
          onMoveDown={idx < ports.length - 1 ? () => onReorder(port.key, ports[idx + 1].key) : undefined}
        />
      ))}
    </div>
  );
}

function PortRow({
  port,
  onRemove,
  onUpdate,
  isDragOver,
  onDragStart,
  onDragOver,
  onDragEnd,
  onMoveUp,
  onMoveDown,
}: {
  port: PortInstance;
  onRemove: (key: string) => void;
  onUpdate: (key: string, changes: Partial<PortInstance>) => void;
  isDragOver: boolean;
  onDragStart: () => void;
  onDragOver: () => void;
  onDragEnd: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}) {
  const [label, setLabel] = useState(port.label);
  const [prevPortLabel, setPrevPortLabel] = useState(port.label);
  if (port.label !== prevPortLabel) {
    setPrevPortLabel(port.label);
    setLabel(port.label);
  }

  const commitLabel = () => {
    const trimmed = label.trim();
    if (trimmed && trimmed !== port.label) {
      onUpdate(port.key, { label: trimmed });
    } else {
      setLabel(port.label);
    }
  };

  return (
    <div
      className={`flex flex-col gap-1 bg-zinc-800/50 rounded p-1.5 cursor-grab active:cursor-grabbing ${
        isDragOver ? 'border border-blue-500' : 'border border-transparent'
      }`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        onDragStart();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver();
      }}
      onDragEnd={onDragEnd}
    >
      <div className="flex items-center gap-1">
        <input
          className="bg-zinc-800 text-zinc-100 text-[11px] px-1.5 py-0.5 rounded border border-zinc-700 outline-none focus:border-zinc-500 flex-1 min-w-0"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={commitLabel}
          onKeyDown={(e) => { if (e.key === 'Enter') commitLabel(); }}
        />
        {/* Touch-friendly reorder buttons */}
        <span className="flex flex-col">
          {onMoveUp && (
            <button
              onClick={onMoveUp}
              className="text-zinc-500 hover:text-zinc-200 text-[10px] leading-none px-0.5"
              title="Move up"
            >
              ▲
            </button>
          )}
          {onMoveDown && (
            <button
              onClick={onMoveDown}
              className="text-zinc-500 hover:text-zinc-200 text-[10px] leading-none px-0.5"
              title="Move down"
            >
              ▼
            </button>
          )}
        </span>
        <button
          onClick={() => onRemove(port.key)}
          className="text-zinc-500 hover:text-red-400 text-xs px-1"
          title="Remove port"
        >
          x
        </button>
      </div>
      <select
        className="bg-zinc-800 text-zinc-300 text-[10px] px-1.5 py-0.5 rounded border border-zinc-700 outline-none"
        value={port.connectorType}
        onChange={(e) => onUpdate(port.key, { connectorType: e.target.value as ConnectorType })}
      >
        {connectorTypes.map((ct) => (
          <option key={ct} value={ct}>
            {CONNECTOR_META[ct].label}
          </option>
        ))}
      </select>
    </div>
  );
}
