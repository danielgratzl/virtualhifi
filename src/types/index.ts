import type { Node, Edge } from '@xyflow/react';

export type ConnectorType =
  | 'rca'
  | 'xlr'
  | 'trs-3.5mm'
  | 'trs-6.35mm'
  | 'speaker-wire'
  | 'optical'
  | 'coax-digital'
  | 'usb'
  | 'power';

export type SignalType = 'analog' | 'digital' | 'power';

export type PortDirection = 'input' | 'output';

export interface ConnectorMeta {
  label: string;
  color: string;
  signalType: SignalType;
}

export type HiFiComponentType =
  | 'turntable'
  | 'integrated-amp'
  | 'passive-speakers'
  | 'headphones'
  | 'streamer'
  | 'dac';

export interface PortTemplate {
  key: string;
  label: string;
  direction: PortDirection;
  connectorType: ConnectorType;
}

export interface ComponentTemplate {
  type: HiFiComponentType;
  label: string;
  iconName: string;
  ports: PortTemplate[];
}

export interface PortInstance {
  key: string;
  label: string;
  direction: PortDirection;
  connectorType: ConnectorType;
}

export interface HiFiNodeData {
  componentType: string;
  name: string;
  iconName: string;
  ports: PortInstance[];
  [key: string]: unknown;
}

export interface CableEdgeData {
  connectorType: ConnectorType;
  [key: string]: unknown;
}

export type HiFiNode = Node<HiFiNodeData, 'hifi'>;
export type CableEdge = Edge<CableEdgeData>;
