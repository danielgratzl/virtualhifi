import { nanoid } from 'nanoid';

export function generateNodeId(): string {
  return `node-${nanoid(8)}`;
}

export function portId(nodeId: string, portKey: string): string {
  return `${nodeId}:${portKey}`;
}
