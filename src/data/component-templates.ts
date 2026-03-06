import type { ComponentTemplate, HiFiComponentType } from '../types';

export const COMPONENT_TEMPLATES: Record<HiFiComponentType, ComponentTemplate> = {
  turntable: {
    type: 'turntable',
    label: 'Turntable',
    iconName: 'vinyl',
    ports: [
      { key: 'rca-out', label: 'RCA Out', direction: 'output', connectorType: 'rca' },
    ],
  },
  'integrated-amp': {
    type: 'integrated-amp',
    label: 'Integrated Amp',
    iconName: 'radio',
    ports: [
      { key: 'rca-in-1', label: 'RCA 1 In', direction: 'input', connectorType: 'rca' },
      { key: 'rca-in-2', label: 'RCA 2 In', direction: 'input', connectorType: 'rca' },
      { key: 'speaker-out', label: 'Speaker Out', direction: 'output', connectorType: 'speaker-wire' },
      { key: 'hp-out', label: '6.35mm HP Out', direction: 'output', connectorType: 'trs-6.35mm' },
    ],
  },
  'passive-speakers': {
    type: 'passive-speakers',
    label: 'Passive Speakers',
    iconName: 'volume',
    ports: [
      { key: 'speaker-in', label: 'Speaker In', direction: 'input', connectorType: 'speaker-wire' },
    ],
  },
  headphones: {
    type: 'headphones',
    label: 'Headphones',
    iconName: 'headset',
    ports: [
      { key: 'trs-6.35mm-in', label: '6.35mm In', direction: 'input', connectorType: 'trs-6.35mm' },
    ],
  },
  streamer: {
    type: 'streamer',
    label: 'Streamer',
    iconName: 'wifi',
    ports: [
      { key: 'optical-out', label: 'Optical Out', direction: 'output', connectorType: 'optical' },
      { key: 'rca-out', label: 'RCA Out', direction: 'output', connectorType: 'rca' },
    ],
  },
  dac: {
    type: 'dac',
    label: 'DAC',
    iconName: 'transform',
    ports: [
      { key: 'usb-in', label: 'USB In', direction: 'input', connectorType: 'usb' },
      { key: 'optical-in', label: 'Optical In', direction: 'input', connectorType: 'optical' },
      { key: 'rca-out', label: 'RCA Out', direction: 'output', connectorType: 'rca' },
    ],
  },
};
