import { createElement } from 'react';
import type { HiFiComponentType } from '../../types';
import { COMPONENT_TEMPLATES } from '../../data/component-templates';
import { getIconComponent } from '../../data/icons';
import { useFlowStore } from '../../store/use-flow-store';
import { useIsMobile } from '../../hooks/use-is-mobile';

interface SidebarComponentCardProps {
  type: HiFiComponentType;
}

export function SidebarComponentCard({ type }: SidebarComponentCardProps) {
  const template = COMPONENT_TEMPLATES[type];
  const addNodeToCenter = useFlowStore((s) => s.addNodeToCenter);
  const closeSidebar = useFlowStore((s) => s.closeSidebar);
  const isMobile = useIsMobile();

  const onDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/virtualhifi-component', type);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleTap = () => {
    addNodeToCenter(type);
    if (isMobile) closeSidebar();
  };

  return (
    <div
      className="flex items-center gap-2 p-2 bg-zinc-800 rounded-lg border border-zinc-700 cursor-grab hover:border-zinc-500 active:cursor-grabbing transition-colors"
      draggable={!isMobile}
      onDragStart={isMobile ? undefined : onDragStart}
      onClick={handleTap}
    >
      {createElement(getIconComponent(template.iconName), { size: 20, className: 'text-zinc-300 shrink-0' })}
      <div className="flex-1 min-w-0">
        <div className="text-xs font-medium text-zinc-200">{template.label}</div>
        <div className="text-[10px] text-zinc-500">
          {template.ports.filter((p) => p.direction === 'input').length}in /{' '}
          {template.ports.filter((p) => p.direction === 'output').length}out
        </div>
      </div>
    </div>
  );
}
