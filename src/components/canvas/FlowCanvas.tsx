import { useCallback, useEffect, useRef } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  type NodeTypes,
  type EdgeTypes,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useFlowStore } from '../../store/use-flow-store';
import { HiFiNode } from '../nodes/HiFiNode';
import { CableEdge } from '../edges/CableEdge';
import { useAutoSave } from '../../hooks/use-auto-save';
import { useIsMobile } from '../../hooks/use-is-mobile';
import type { HiFiComponentType } from '../../types';

const nodeTypes: NodeTypes = { hifi: HiFiNode };
const edgeTypes: EdgeTypes = { cable: CableEdge };

export function FlowCanvas() {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner />
    </ReactFlowProvider>
  );
}

const FIT_VIEW_OPTIONS = { padding: 0.3, maxZoom: 1.5 };

function FlowCanvasInner() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();
  const isMobile = useIsMobile();
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);
  const onNodesChange = useFlowStore((s) => s.onNodesChange);
  const onEdgesChange = useFlowStore((s) => s.onEdgesChange);
  const onConnect = useFlowStore((s) => s.onConnect);
  const isValidConnection = useFlowStore((s) => s.isValidConnection);
  const addNode = useFlowStore((s) => s.addNode);
  const loadSampleSetup = useFlowStore((s) => s.loadSampleSetup);
  const load = useFlowStore((s) => s.load);
  const undo = useFlowStore((s) => s.undo);
  const copySelectedNodes = useFlowStore((s) => s.copySelectedNodes);
  const pasteNodes = useFlowStore((s) => s.pasteNodes);

  const prevNodeCount = useRef(0);
  const hasLoadedRef = useRef(false);

  useAutoSave();

  useEffect(() => {
    load();
  }, [load]);

  // Fit view after initial load and when nodes are added/removed on mobile
  useEffect(() => {
    if (nodes.length === 0) {
      prevNodeCount.current = 0;
      return;
    }

    const shouldFit =
      // Always fit after first load (nodes go from 0 to N)
      (!hasLoadedRef.current && nodes.length > 0) ||
      // On mobile, also fit when node count changes
      (isMobile && nodes.length !== prevNodeCount.current);

    if (shouldFit) {
      hasLoadedRef.current = true;
      const t = setTimeout(() => fitView(FIT_VIEW_OPTIONS), 50);
      prevNodeCount.current = nodes.length;
      return () => clearTimeout(t);
    }
    prevNodeCount.current = nodes.length;
  }, [isMobile, nodes.length, fitView]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          undo();
        } else if (e.key === 'c') {
          copySelectedNodes();
        } else if (e.key === 'v') {
          e.preventDefault();
          pasteNodes();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, copySelectedNodes, pasteNodes]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/virtualhifi-component') as HiFiComponentType;
      if (!type) return;

      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      addNode(type, position);
    },
    [addNode, screenToFlowPosition]
  );

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full relative">
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none px-6 gap-3">
          <p className="text-zinc-600 text-sm text-center">
            {isMobile
              ? 'Open the sidebar to add components or create a new device'
              : 'Drag components from the library or create a new device to get started'}
          </p>
          <button
            onClick={loadSampleSetup}
            className="pointer-events-auto text-xs text-zinc-500 hover:text-zinc-300 underline underline-offset-2 transition-colors"
          >
            or load a sample setup
          </button>
        </div>
      )}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onDragOver={onDragOver}
        onDrop={onDrop}
        proOptions={{ hideAttribution: true }}
        minZoom={0.1}
        fitView
        fitViewOptions={FIT_VIEW_OPTIONS}
        deleteKeyCode={['Backspace', 'Delete']}
        className="bg-zinc-950"
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#27272a" />
        <Controls className="!bg-zinc-800 !border-zinc-700 !rounded-lg [&>button]:!bg-zinc-800 [&>button]:!border-zinc-700 [&>button]:!text-zinc-300 [&>button:hover]:!bg-zinc-700" />
        <MiniMap
          className="!bg-zinc-900 !border-zinc-800"
          nodeColor="#3f3f46"
          maskColor="rgba(0,0,0,0.7)"
        />
      </ReactFlow>
    </div>
  );
}
