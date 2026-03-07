import { useState } from 'react';
import type { HiFiComponentType } from '../../types';
import { COMPONENT_TEMPLATES } from '../../data/component-templates';
import { SidebarComponentCard } from './SidebarComponentCard';
import { DeviceList } from './DeviceList';

const componentTypes = Object.keys(COMPONENT_TEMPLATES) as HiFiComponentType[];

type Tab = 'components' | 'devices';

interface SidebarProps {
  embedded?: boolean;
}

export function Sidebar({ embedded }: SidebarProps) {
  const [tab, setTab] = useState<Tab>('devices');

  const content = (
    <>
      <div className="flex border-b border-zinc-800">
        <TabButton active={tab === 'devices'} onClick={() => setTab('devices')}>
          Devices
        </TabButton>
        <TabButton active={tab === 'components'} onClick={() => setTab('components')}>
          Library
        </TabButton>
      </div>
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {tab === 'components' &&
          componentTypes.map((type) => (
            <SidebarComponentCard key={type} type={type} />
          ))}
        {tab === 'devices' && <DeviceList />}
      </div>
    </>
  );

  if (embedded) {
    return <div className="flex flex-col flex-1 overflow-hidden">{content}</div>;
  }

  return (
    <aside className="w-52 bg-zinc-900 border-r border-zinc-800 flex flex-col overflow-hidden">
      {content}
    </aside>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 text-[10px] font-semibold uppercase tracking-wider py-2 transition-colors ${
        active
          ? 'text-zinc-100 border-b-2 border-blue-500'
          : 'text-zinc-500 hover:text-zinc-300'
      }`}
    >
      {children}
    </button>
  );
}
