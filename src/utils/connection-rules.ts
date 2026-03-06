import type { Connection, Edge } from '@xyflow/react';
import type { HiFiNode } from '../types';

export function createConnectionValidator(nodes: HiFiNode[], edges: Edge[]) {
  return (connection: Connection): boolean => {
    const { source, target, sourceHandle, targetHandle } = connection;

    // No self-connections
    if (source === target) return false;
    if (!sourceHandle || !targetHandle) return false;

    // Extract port keys from handle IDs (format: nodeId:portKey)
    const sourcePortKey = sourceHandle.split(':')[1];
    const targetPortKey = targetHandle.split(':')[1];

    const sourceNode = nodes.find((n) => n.id === source);
    const targetNode = nodes.find((n) => n.id === target);
    if (!sourceNode || !targetNode) return false;

    const sourcePort = sourceNode.data.ports.find((p) => p.key === sourcePortKey);
    const targetPort = targetNode.data.ports.find((p) => p.key === targetPortKey);
    if (!sourcePort || !targetPort) return false;

    // Direction: source must be output, target must be input
    if (sourcePort.direction !== 'output' || targetPort.direction !== 'input') return false;

    // Connector type must match
    if (sourcePort.connectorType !== targetPort.connectorType) return false;

    // One cable per port: check if either port already has a connection
    const sourceHandleId = sourceHandle;
    const targetHandleId = targetHandle;
    const portAlreadyConnected = edges.some(
      (e) => e.sourceHandle === sourceHandleId || e.targetHandle === targetHandleId
    );
    if (portAlreadyConnected) return false;

    return true;
  };
}
