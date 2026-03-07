import { useCallback, useRef, useState } from 'react';
import { IconArrowBackUp, IconDots } from '@tabler/icons-react';
import { useFlowStore } from '../../store/use-flow-store';
import { exportToJson, importFromJson } from '../../store/persistence';
import { useIsMobile } from '../../hooks/use-is-mobile';

export function Toolbar() {
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);
  const undoStack = useFlowStore((s) => s.undoStack);
  const undo = useFlowStore((s) => s.undo);
  const clearAll = useFlowStore((s) => s.clearAll);
  const setNodesAndEdges = useFlowStore((s) => s.setNodesAndEdges);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleClear = useCallback(() => {
    if (nodes.length === 0 && edges.length === 0) return;
    if (!window.confirm('Clear all components and connections?')) return;
    clearAll();
    setMenuOpen(false);
  }, [nodes.length, edges.length, clearAll]);

  const handleExport = useCallback(() => {
    const json = exportToJson(nodes, edges);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'virtualhifi-setup.json';
    a.click();
    URL.revokeObjectURL(url);
    setMenuOpen(false);
  }, [nodes, edges]);

  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
    setMenuOpen(false);
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = importFromJson(reader.result as string);
        if (result) {
          setNodesAndEdges(result.nodes, result.edges);
        } else {
          alert('Invalid or incompatible file.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    },
    [setNodesAndEdges]
  );

  const btnClass =
    'px-3 py-1.5 text-xs font-medium rounded bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:text-zinc-100 transition-colors';

  const menuBtnClass =
    'w-full text-left px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-700 hover:text-zinc-100 transition-colors';

  return (
    <header className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border-b border-zinc-800 sm:px-4">
      <h1 className="text-sm font-bold text-zinc-100 mr-auto">
        VirtualHiFi
      </h1>

      <button
        className={`${btnClass} ${undoStack.length === 0 ? 'opacity-30 cursor-not-allowed' : ''}`}
        onClick={undo}
        disabled={undoStack.length === 0}
        title="Undo"
      >
        <IconArrowBackUp size={14} />
      </button>

      {isMobile ? (
        /* Mobile: overflow menu */
        <div className="relative">
          <button
            className={btnClass}
            onClick={() => setMenuOpen(!menuOpen)}
            title="More actions"
          >
            <IconDots size={14} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 z-50 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl overflow-hidden min-w-[140px]">
                <button className={menuBtnClass} onClick={handleClear}>Clear</button>
                <button className={menuBtnClass} onClick={handleExport}>Export JSON</button>
                <button className={menuBtnClass} onClick={handleImport}>Import JSON</button>
              </div>
            </>
          )}
        </div>
      ) : (
        /* Desktop: inline buttons */
        <>
          <button className={btnClass} onClick={handleClear}>Clear</button>
          <button className={btnClass} onClick={handleExport}>Export JSON</button>
          <button className={btnClass} onClick={handleImport}>Import JSON</button>
        </>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileChange}
      />
    </header>
  );
}
