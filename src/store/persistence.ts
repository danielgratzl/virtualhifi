import type { HiFiNode, CableEdge } from '../types';
import { STORAGE_KEY, SCHEMA_VERSION } from '../constants';

interface StorageEnvelope {
  version: number;
  nodes: HiFiNode[];
  edges: CableEdge[];
}

export function saveToLocalStorage(nodes: HiFiNode[], edges: CableEdge[]): void {
  const envelope: StorageEnvelope = {
    version: SCHEMA_VERSION,
    nodes,
    edges,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
}

export function loadFromLocalStorage(): { nodes: HiFiNode[]; edges: CableEdge[] } | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const envelope: StorageEnvelope = JSON.parse(raw);
    if (envelope.version !== SCHEMA_VERSION) return null;
    return { nodes: envelope.nodes, edges: envelope.edges };
  } catch {
    return null;
  }
}

export function clearLocalStorage(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportToJson(nodes: HiFiNode[], edges: CableEdge[]): string {
  const envelope: StorageEnvelope = {
    version: SCHEMA_VERSION,
    nodes,
    edges,
  };
  return JSON.stringify(envelope, null, 2);
}

export function importFromJson(json: string): { nodes: HiFiNode[]; edges: CableEdge[] } | null {
  try {
    const envelope: StorageEnvelope = JSON.parse(json);
    if (envelope.version !== SCHEMA_VERSION) return null;
    if (!Array.isArray(envelope.nodes) || !Array.isArray(envelope.edges)) return null;
    return { nodes: envelope.nodes, edges: envelope.edges };
  } catch {
    return null;
  }
}
