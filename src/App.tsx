import { IconLayoutSidebar } from '@tabler/icons-react';
import { Toolbar } from './components/layout/Toolbar';
import { Sidebar } from './components/layout/Sidebar';
import { FlowCanvas } from './components/canvas/FlowCanvas';
import { NodeEditPanel } from './components/layout/NodeEditPanel';
import { useFlowStore } from './store/use-flow-store';

export default function App() {
  const sidebarOpen = useFlowStore((s) => s.sidebarOpen);
  const toggleSidebar = useFlowStore((s) => s.toggleSidebar);

  return (
    <div className="h-screen w-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      <Toolbar />
      <div className="flex flex-1 min-h-0 relative">
        {sidebarOpen && <Sidebar />}
        <FlowCanvas />
        <NodeEditPanel />
        <button
          onClick={toggleSidebar}
          className={`absolute top-2 z-20 p-1.5 rounded shadow-lg transition-colors ${
            sidebarOpen
              ? 'left-[13.5rem] bg-zinc-700 text-zinc-100'
              : 'left-2 bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-zinc-200'
          }`}
          title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
        >
          <IconLayoutSidebar size={16} />
        </button>
      </div>
    </div>
  );
}
