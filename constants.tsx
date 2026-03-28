
import { DeviceGenome, DeviceComponent } from './types';

export const MOCK_COMPONENTS: DeviceComponent[] = [
  {
    id: 'BATT-992-X',
    name: 'Lithium-Ion 4500mAh',
    type: 'Battery',
    batchId: 'B-2024-08',
    origin: 'Shenzhen, CN',
    supplier: 'Amperex Tech',
    manufactureDate: '2024-05-12',
    healthScore: 92,
    failureRateInBatch: 0.12,
    batchFailureRate: 0.0012
  },
  {
    id: 'SOC-8G3-A',
    name: 'Endura Silicon G3',
    type: 'SoC',
    batchId: 'S-2024-Q2',
    origin: 'Hsinchu, TW',
    supplier: 'TSMC',
    manufactureDate: '2024-04-20',
    healthScore: 98,
    failureRateInBatch: 0.05,
    batchFailureRate: 0.0005
  },
  {
    id: 'DISP-OLED-6',
    name: 'Ultra Retina X-OLED',
    type: 'Display',
    batchId: 'D-X11',
    origin: 'Seoul, KR',
    supplier: 'Samsung Display',
    manufactureDate: '2024-06-01',
    healthScore: 85,
    failureRateInBatch: 2.1,
    batchFailureRate: 0.021
  }
];

export const MOCK_DEVICES: DeviceGenome[] = [
  {
    serialNumber: 'ED-8849-21-X90',
    model: 'Endura Pro Max V2',
    manufactureDate: '2024-06-15',
    assemblyLine: 'Line-B-Alpha',
    components: [...MOCK_COMPONENTS],
    totalHealthScore: 91,
    firmwareVersion: 'E-OS 14.2.1',
    tuningProfile: 'Performance-Balanced',
    ownerUid: 'system'
  },
  {
    serialNumber: 'ED-9120-22-Y12',
    model: 'Endura Light',
    manufactureDate: '2024-06-20',
    assemblyLine: 'Line-C-Beta',
    components: [MOCK_COMPONENTS[0], MOCK_COMPONENTS[2]],
    totalHealthScore: 88,
    firmwareVersion: 'E-OS 14.1.0',
    tuningProfile: 'Efficiency-First',
    ownerUid: 'system'
  }
];
