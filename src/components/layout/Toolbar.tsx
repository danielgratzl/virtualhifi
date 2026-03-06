import { useCallback, useRef } from 'react';
import { useFlowStore } from '../../store/use-flow-store';
import { exportToJson, importFromJson } from '../../store/persistence';

export function Toolbar() {
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);

  const clearAll = useFlowStore((s) => s.clearAll);
  const setNodesAndEdges = useFlowStore((s) => s.setNodesAndEdges);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClear = useCallback(() => {
    if (nodes.length === 0 && edges.length === 0) return;
    if (!window.confirm('Clear all components and connections?')) return;
    clearAll();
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
  }, [nodes, edges]);

  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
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

  return (
    <header className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border-b border-zinc-800">
      <h1 className="text-sm font-bold text-zinc-100 mr-auto">
        VirtualHiFi
      </h1>
      <button className={btnClass} onClick={handleClear}>
        Clear
      </button>
      <button className={btnClass} onClick={handleExport}>
        Export JSON
      </button>
      <button className={btnClass} onClick={handleImport}>
        Import JSON
      </button>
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
