import { create } from 'zustand';
import {
  applyNodeChanges,
  applyEdgeChanges,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type Connection,
} from '@xyflow/react';
import type { HiFiNode, CableEdge, HiFiComponentType, ConnectorType } from '../types';
import { COMPONENT_TEMPLATES } from '../data/component-templates';
import { generateNodeId } from '../utils/id-generator';
import { createConnectionValidator } from '../utils/connection-rules';
import { loadFromLocalStorage, saveToLocalStorage, clearLocalStorage } from './persistence';

interface Snapshot {
  nodes: HiFiNode[];
  edges: CableEdge[];
}

interface FlowState {
  nodes: HiFiNode[];
  edges: CableEdge[];
  undoStack: Snapshot[];
  clipboard: HiFiNode[];
  dimPowerEdges: boolean;
  toggleDimPowerEdges: () => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  onNodesChange: OnNodesChange<HiFiNode>;
  onEdgesChange: OnEdgesChange<CableEdge>;
  onConnect: OnConnect;
  isValidConnection: (connection: CableEdge | Connection) => boolean;
  addNode: (type: HiFiComponentType, position: { x: number; y: number }) => void;
  addNodeToCenter: (type: HiFiComponentType) => void;
  addBlankNode: () => void;
  updateNodeName: (nodeId: string, name: string) => void;
  updateNodeData: (nodeId: string, data: Partial<Pick<import('../types').HiFiNodeData, 'componentType' | 'name' | 'iconName' | 'ports'>>) => void;
  copySelectedNodes: () => void;
  pasteNodes: () => void;
  undo: () => void;
  save: () => void;
  load: () => void;
  loadSampleSetup: () => void;
  clearAll: () => void;
  setNodesAndEdges: (nodes: HiFiNode[], edges: CableEdge[]) => void;
}

export const useFlowStore = create<FlowState>((set, get) => ({
  nodes: [],
  edges: [],
  undoStack: [],
  clipboard: [],
  dimPowerEdges: false,
  toggleDimPowerEdges: () => set({ dimPowerEdges: !get().dimPowerEdges }),
  sidebarOpen: typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  toggleSidebar: () => set({ sidebarOpen: !get().sidebarOpen }),
  closeSidebar: () => set({ sidebarOpen: false }),

  onNodesChange: (changes) => {
    const removeIds = changes
      .filter((c) => c.type === 'remove')
      .map((c) => c.id);

    const { nodes, edges, undoStack } = get();
    const newNodes = applyNodeChanges(changes, nodes);

    if (removeIds.length > 0) {
      const removeSet = new Set(removeIds);
      const newEdges = edges.filter(
        (e) => !removeSet.has(e.source) && !removeSet.has(e.target)
      );
      set({
        nodes: newNodes,
        edges: newEdges,
        undoStack: [...undoStack, { nodes, edges }],
      });
    } else {
      set({ nodes: newNodes });
    }
  },

  onEdgesChange: (changes) => {
    const hasRemove = changes.some((c) => c.type === 'remove');
    const { nodes, edges, undoStack } = get();
    const newEdges = applyEdgeChanges(changes, edges);
    if (hasRemove) {
      set({ edges: newEdges, undoStack: [...undoStack, { nodes, edges }] });
    } else {
      set({ edges: newEdges });
    }
  },

  isValidConnection: (connection: CableEdge | Connection) => {
    const { nodes, edges } = get();
    const validator = createConnectionValidator(nodes, edges);
    // Normalize: both Edge and Connection have source/target/sourceHandle/targetHandle
    const conn: Connection = {
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle ?? null,
      targetHandle: connection.targetHandle ?? null,
    };
    return validator(conn);
  },

  onConnect: (connection: Connection) => {
    const { nodes, edges } = get();
    const validator = createConnectionValidator(nodes, edges);
    if (!validator(connection)) return;

    // Determine connector type from the source port
    const sourceNode = nodes.find((n) => n.id === connection.source);
    const sourcePortKey = connection.sourceHandle?.split(':')[1];
    const sourcePort = sourceNode?.data.ports.find((p) => p.key === sourcePortKey);

    const newEdge: CableEdge = {
      id: `cable-${connection.sourceHandle}-${connection.targetHandle}`,
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle,
      targetHandle: connection.targetHandle,
      type: 'cable',
      data: { connectorType: (sourcePort?.connectorType ?? 'rca') as ConnectorType },
    };

    set({ edges: [...edges, newEdge] });
  },

  addNode: (type: HiFiComponentType, position: { x: number; y: number }) => {
    const template = COMPONENT_TEMPLATES[type];
    const nodeId = generateNodeId();

    const node: HiFiNode = {
      id: nodeId,
      type: 'hifi',
      position,
      data: {
        componentType: type,
        name: template.label,
        iconName: template.iconName,
        ports: template.ports.map((pt) => ({
          key: pt.key,
          label: pt.label,
          direction: pt.direction,
          connectorType: pt.connectorType,
        })),
      },
    };

    set({ nodes: [...get().nodes, node] });
  },

  addNodeToCenter: (type: HiFiComponentType) => {
    const template = COMPONENT_TEMPLATES[type];
    const nodeId = generateNodeId();
    const nodes = get().nodes;
    const offset = nodes.length * 30;

    const node: HiFiNode = {
      id: nodeId,
      type: 'hifi',
      position: { x: 100 + offset, y: 100 + offset },
      data: {
        componentType: type,
        name: template.label,
        iconName: template.iconName,
        ports: template.ports.map((pt) => ({
          key: pt.key,
          label: pt.label,
          direction: pt.direction,
          connectorType: pt.connectorType,
        })),
      },
    };

    set({ nodes: [...nodes, node] });
  },

  addBlankNode: () => {
    const nodeId = generateNodeId();
    const nodes = get().nodes;

    // Place near center, offset if other nodes exist
    const offset = nodes.length * 20;
    const node: HiFiNode = {
      id: nodeId,
      type: 'hifi',
      position: { x: 100 + offset, y: 100 + offset },
      selected: true,
      data: {
        componentType: 'device',
        name: 'New Device',
        iconName: 'settings',
        ports: [],
      },
    };

    set({
      nodes: [
        ...nodes.map((n) => (n.selected ? { ...n, selected: false } : n)),
        node,
      ],
    });
  },

  updateNodeName: (nodeId: string, name: string) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, name } } : n
      ),
    });
  },

  updateNodeData: (nodeId, data) => {
    const { nodes, edges } = get();
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;

    const newPorts = data.ports ?? node.data.ports;
    const newPortKeys = new Set(newPorts.map((p) => p.key));

    // Remove edges connected to ports that no longer exist
    const filteredEdges = edges.filter((e) => {
      const srcKey = e.sourceHandle?.split(':')[1];
      const tgtKey = e.targetHandle?.split(':')[1];
      if (e.source === nodeId && srcKey && !newPortKeys.has(srcKey)) return false;
      return !(e.target === nodeId && tgtKey && !newPortKeys.has(tgtKey));

    });

    set({
      nodes: nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
      ),
      edges: filteredEdges,
    });
  },

  copySelectedNodes: () => {
    const selected = get().nodes.filter((n) => n.selected);
    if (selected.length > 0) set({ clipboard: selected });
  },

  pasteNodes: () => {
    const { clipboard, nodes } = get();
    if (clipboard.length === 0) return;

    const offset = 30;
    const newNodes: HiFiNode[] = clipboard.map((n) => ({
      ...n,
      id: generateNodeId(),
      position: { x: n.position.x + offset, y: n.position.y + offset },
      selected: true,
      data: { ...n.data, ports: n.data.ports.map((p) => ({ ...p })) },
    }));

    // Deselect existing nodes, add pasted ones
    set({
      nodes: [
        ...nodes.map((n) => (n.selected ? { ...n, selected: false } : n)),
        ...newNodes,
      ],
    });
  },

  undo: () => {
    const { undoStack } = get();
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    set({
      nodes: prev.nodes,
      edges: prev.edges,
      undoStack: undoStack.slice(0, -1),
    });
  },

  save: () => {
    const { nodes, edges } = get();
    saveToLocalStorage(nodes, edges);
  },

  load: () => {
    const data = loadFromLocalStorage();
    if (data) {
      set({ nodes: data.nodes, edges: data.edges });
    }
  },

  loadSampleSetup: () => {
    const ampTemplate = COMPONENT_TEMPLATES['integrated-amp'];
    const speakerTemplate = COMPONENT_TEMPLATES['passive-speakers'];
    const ampId = generateNodeId();
    const speakerId = generateNodeId();

    const ampNode: HiFiNode = {
      id: ampId,
      type: 'hifi',
      position: { x: 0, y: 0 },
      data: {
        componentType: 'integrated-amp',
        name: ampTemplate.label,
        iconName: ampTemplate.iconName,
        ports: ampTemplate.ports.map((pt) => ({ ...pt })),
      },
    };

    const speakerNode: HiFiNode = {
      id: speakerId,
      type: 'hifi',
      position: { x: 350, y: 0 },
      data: {
        componentType: 'passive-speakers',
        name: speakerTemplate.label,
        iconName: speakerTemplate.iconName,
        ports: speakerTemplate.ports.map((pt) => ({ ...pt })),
      },
    };

    const edge: CableEdge = {
      id: `cable-${ampId}:speaker-out-${speakerId}:speaker-in`,
      source: ampId,
      target: speakerId,
      sourceHandle: `${ampId}:speaker-out`,
      targetHandle: `${speakerId}:speaker-in`,
      type: 'cable',
      data: { connectorType: 'speaker-wire' },
    };

    set({ nodes: [ampNode, speakerNode], edges: [edge] });
  },

  clearAll: () => {
    set({ nodes: [], edges: [] });
    clearLocalStorage();
  },

  setNodesAndEdges: (nodes: HiFiNode[], edges: CableEdge[]) => {
    set({ nodes, edges });
  },
}));
