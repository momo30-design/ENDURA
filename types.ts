
export interface DeviceComponent {
  id: string;
  name: string;
  type: 'SoC' | 'Battery' | 'Display' | 'Camera' | 'Memory' | 'Sensor';
  batchId: string;
  origin: string;
  supplier: string;
  manufactureDate: string;
  healthScore: number; // 0-100
  failureRateInBatch: number; // percentage
  batchFailureRate: number; // 0-1
}

export interface DeviceGenome {
  serialNumber: string;
  model: string;
  manufactureDate: string;
  assemblyLine: string;
  components: DeviceComponent[];
  totalHealthScore: number;
  firmwareVersion: string;
  tuningProfile: string;
  ownerUid: string;
}

export interface PredictionInsight {
  probability: number;
  criticalComponent: string;
  timeToFailure: string;
  recommendedAction: string;
  firmwareAdjustment: string;
}

export interface BatchStat {
  batchId: string;
  failureRate: number;
  yield: number;
  topIssue: string;
}
