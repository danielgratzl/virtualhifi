import {
  IconVinyl,
  IconAdjustments,
  IconSpeakerphone,
  IconHeadphones,
  IconVolume,
  IconHeadset,
  IconWifi,
  IconTransform,
  IconPlug,
  IconMicrophone,
  IconMusic,
  IconDeviceSpeaker,
  IconRadio,
  IconAntenna,
  IconCpu,
  IconUsb,
  IconBluetooth,
  IconDisc,
  IconAdjustmentsHorizontal,
  IconWaveSine,
  IconBolt,
  IconSettings,
  IconCircuitDiode,
  IconBrandApple,
} from '@tabler/icons-react';
import type { ComponentType } from 'react';

interface IconEntry {
  component: ComponentType<{ size?: number | string; className?: string }>;
  label: string;
}

export const ICON_REGISTRY: Record<string, IconEntry> = {
  vinyl: { component: IconVinyl, label: 'Vinyl' },
  adjustments: { component: IconAdjustments, label: 'Adjustments' },
  speakerphone: { component: IconSpeakerphone, label: 'Speakerphone' },
  headphones: { component: IconHeadphones, label: 'Headphones' },
  volume: { component: IconVolume, label: 'Volume' },
  headset: { component: IconHeadset, label: 'Headset' },
  wifi: { component: IconWifi, label: 'Wi-Fi' },
  transform: { component: IconTransform, label: 'Transform' },
  plug: { component: IconPlug, label: 'Plug' },
  microphone: { component: IconMicrophone, label: 'Microphone' },
  music: { component: IconMusic, label: 'Music' },
  speaker: { component: IconDeviceSpeaker, label: 'Speaker' },
  radio: { component: IconRadio, label: 'Radio' },
  antenna: { component: IconAntenna, label: 'Antenna' },
  cpu: { component: IconCpu, label: 'CPU' },
  usb: { component: IconUsb, label: 'USB' },
  bluetooth: { component: IconBluetooth, label: 'Bluetooth' },
  disc: { component: IconDisc, label: 'Disc' },
  equalizer: { component: IconAdjustmentsHorizontal, label: 'Equalizer' },
  'wave-sine': { component: IconWaveSine, label: 'Wave' },
  bolt: { component: IconBolt, label: 'Bolt' },
  settings: { component: IconSettings, label: 'Settings' },
  circuit: { component: IconCircuitDiode, label: 'Circuit' },
  apple: { component: IconBrandApple, label: 'Apple' },
};

export const ICON_NAMES = Object.keys(ICON_REGISTRY);

export function getIconComponent(name: string) {
  return ICON_REGISTRY[name]?.component ?? IconMusic;
}
