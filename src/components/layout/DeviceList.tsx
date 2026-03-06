import { useFlowStore } from '../../store/use-flow-store';
import { getIconComponent } from '../../data/icons';

export function DeviceList() {
  const nodes = useFlowStore((s) => s.nodes);
  const onNodesChange = useFlowStore((s) => s.onNodesChange);
  const addBlankNode = useFlowStore((s) => s.addBlankNode);
  const dimPowerEdges = useFlowStore((s) => s.dimPowerEdges);
  const toggleDimPowerEdges = useFlowStore((s) => s.toggleDimPowerEdges);

  const selectNode = (nodeId: string) => {
    onNodesChange(
      nodes.map((n) => ({
        type: 'select' as const,
        id: n.id,
        selected: n.id === nodeId,
      }))
    );
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto flex flex-col gap-2">
        <button
          onClick={addBlankNode}
          className="flex items-center justify-center gap-1.5 p-2 rounded-lg border border-dashed border-zinc-600 text-zinc-400 hover:border-zinc-400 hover:text-zinc-200 transition-colors text-xs"
        >
          + New Device
        </button>
        {nodes.length === 0 && (
          <span className="text-[10px] text-zinc-600 italic">No devices placed</span>
        )}
        {nodes.map((node) => {
          const Icon = getIconComponent(node.data.iconName);
          return (
            <button
              key={node.id}
              onClick={() => selectNode(node.id)}
              className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-colors ${
                node.selected
                  ? 'bg-zinc-800 border-blue-500'
                  : 'bg-zinc-800/50 border-zinc-700 hover:border-zinc-500'
              }`}
            >
              <Icon size={16} className="text-zinc-300 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-zinc-200 truncate">{node.data.name}</div>
                <div className="text-[10px] text-zinc-500 font-mono uppercase">{node.data.componentType}</div>
              </div>
            </button>
          );
        })}
      </div>
      <div className="border-t border-zinc-800 pt-2 mt-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <button
            type="button"
            role="switch"
            aria-checked={dimPowerEdges}
            onClick={toggleDimPowerEdges}
            className={`relative w-7 h-4 rounded-full transition-colors shrink-0 ${
              dimPowerEdges ? 'bg-blue-500' : 'bg-zinc-600'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                dimPowerEdges ? 'translate-x-3' : ''
              }`}
            />
          </button>
          <span className="text-[10px] text-zinc-400">Dim power cables</span>
        </label>
      </div>
    </div>
  );
}
