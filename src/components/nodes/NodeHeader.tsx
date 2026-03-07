import { createElement, useState, useRef, useEffect, useCallback } from 'react';
import { getIconComponent } from '../../data/icons';
import { useFlowStore } from '../../store/use-flow-store';

interface NodeHeaderProps {
  nodeId: string;
  name: string;
  componentType: string;
  iconName: string;
}

export function NodeHeader({ nodeId, name, componentType, iconName }: NodeHeaderProps) {
  const updateNodeName = useFlowStore((s) => s.updateNodeName);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const commit = useCallback(() => {
    const trimmed = editValue.trim();
    if (trimmed) updateNodeName(nodeId, trimmed);
    else setEditValue(name);
    setEditing(false);
  }, [editValue, name, nodeId, updateNodeName]);

  return (
    <div className="flex items-center gap-2 px-2 py-1.5 border-b border-zinc-700">
      {createElement(getIconComponent(iconName), { size: 16, className: 'text-zinc-300 shrink-0' })}
      {editing ? (
        <input
          ref={inputRef}
          className="bg-zinc-800 text-zinc-100 text-xs font-medium px-1 py-0.5 rounded border border-zinc-600 outline-none flex-1 min-w-0"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') {
              setEditValue(name);
              setEditing(false);
            }
          }}
        />
      ) : (
        <span
          className="text-xs font-medium text-zinc-100 truncate cursor-pointer flex-1"
          onDoubleClick={() => {
            setEditValue(name);
            setEditing(true);
          }}
          title="Double-click to rename"
        >
          {name}
        </span>
      )}
      <span className="text-[9px] text-zinc-500 font-mono uppercase">{componentType}</span>
    </div>
  );
}
