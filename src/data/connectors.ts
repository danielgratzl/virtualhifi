import type { ConnectorType, ConnectorMeta } from '../types';

export const CONNECTOR_META: Record<ConnectorType, ConnectorMeta> = {
  rca: { label: 'RCA', color: '#ef4444', signalType: 'analog' },
  xlr: { label: 'XLR', color: '#3b82f6', signalType: 'analog' },
  'trs-3.5mm': { label: '3.5mm', color: '#22c55e', signalType: 'analog' },
  'trs-6.35mm': { label: '6.35mm', color: '#a855f7', signalType: 'analog' },
  'speaker-wire': { label: 'Speaker', color: '#f97316', signalType: 'analog' },
  optical: { label: 'Optical', color: '#06b6d4', signalType: 'digital' },
  'coax-digital': { label: 'Coax', color: '#eab308', signalType: 'digital' },
  usb: { label: 'USB', color: '#64748b', signalType: 'digital' },
  power: { label: 'Power', color: '#facc15', signalType: 'power' },
};
