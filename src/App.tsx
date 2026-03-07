import { IconLayoutSidebar, IconX } from '@tabler/icons-react';
import { Toolbar } from './components/layout/Toolbar';
import { Sidebar } from './components/layout/Sidebar';
import { FlowCanvas } from './components/canvas/FlowCanvas';
import { NodeEditPanel } from './components/layout/NodeEditPanel';
import { useFlowStore } from './store/use-flow-store';
import { useIsMobile } from './hooks/use-is-mobile';

export default function App() {
  const sidebarOpen = useFlowStore((s) => s.sidebarOpen);
  const toggleSidebar = useFlowStore((s) => s.toggleSidebar);
  const closeSidebar = useFlowStore((s) => s.closeSidebar);
  const isMobile = useIsMobile();

  return (
    <div className="h-screen w-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      <Toolbar />
      <div className="flex flex-1 min-h-0 relative">
        {/* Desktop: inline sidebar */}
        {!isMobile && sidebarOpen && <Sidebar />}

        <FlowCanvas />

        {/* Desktop: inline edit panel */}
        {!isMobile && <NodeEditPanel />}

        {/* Mobile: sidebar as overlay */}
        {isMobile && sidebarOpen && (
          <>
            <div
              className="absolute inset-0 bg-black/50 z-30"
              onClick={closeSidebar}
            />
            <aside className="absolute left-0 top-0 bottom-0 w-64 bg-zinc-900 border-r border-zinc-800 z-40 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Menu</span>
                <button onClick={closeSidebar} className="p-1 text-zinc-400 hover:text-zinc-200">
                  <IconX size={16} />
                </button>
              </div>
              <Sidebar embedded />
            </aside>
          </>
        )}

        {/* Mobile: edit panel as overlay */}
        {isMobile && <NodeEditPanel mobile />}

        {/* Sidebar toggle button */}
        <button
          onClick={toggleSidebar}
          className={`absolute top-2 z-20 p-1.5 rounded shadow-lg transition-colors ${
            sidebarOpen && !isMobile
              ? 'left-[13.5rem] bg-zinc-700 text-zinc-100'
              : 'left-2 bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-zinc-200'
          }`}
          title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
        >
          <IconLayoutSidebar size={isMobile ? 20 : 16} />
        </button>
      </div>
    </div>
  );
}
