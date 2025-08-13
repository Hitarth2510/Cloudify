import { CloudProvider, Instance, MetricPoint, StreamEnvelope, InstanceState } from './schema.js';

// Seeded pseudo-random number generator for deterministic results
class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  nextFloat(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }
}

// Provider-specific configurations
const PROVIDER_CONFIG = {
  aws: {
    regions: ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1'],
    instanceTypes: ['t3.micro', 't3.small', 't3.medium', 'm5.large', 'm5.xlarge', 'c5.large'] as const,
    basePrices: { 't3.micro': 0.0104, 't3.small': 0.0208, 't3.medium': 0.0416, 'm5.large': 0.096, 'm5.xlarge': 0.192, 'c5.large': 0.085 } as Record<string, number>,
    vcpuMap: { 't3.micro': 2, 't3.small': 2, 't3.medium': 2, 'm5.large': 2, 'm5.xlarge': 4, 'c5.large': 2 } as Record<string, number>,
    memMap: { 't3.micro': 1, 't3.small': 2, 't3.medium': 4, 'm5.large': 8, 'm5.xlarge': 16, 'c5.large': 4 } as Record<string, number>,
    idPrefix: 'i-',
  },
  gcp: {
    regions: ['us-central1', 'us-west1', 'europe-west1', 'asia-southeast1'],
    instanceTypes: ['e2-micro', 'e2-small', 'e2-medium', 'n1-standard-2', 'n1-standard-4', 'c2-standard-4'] as const,
    basePrices: { 'e2-micro': 0.0112, 'e2-small': 0.0224, 'e2-medium': 0.0448, 'n1-standard-2': 0.095, 'n1-standard-4': 0.19, 'c2-standard-4': 0.1992 } as Record<string, number>,
    vcpuMap: { 'e2-micro': 2, 'e2-small': 2, 'e2-medium': 2, 'n1-standard-2': 2, 'n1-standard-4': 4, 'c2-standard-4': 4 } as Record<string, number>,
    memMap: { 'e2-micro': 1, 'e2-small': 2, 'e2-medium': 4, 'n1-standard-2': 7.5, 'n1-standard-4': 15, 'c2-standard-4': 16 } as Record<string, number>,
    idPrefix: 'gcp-',
  },
  azure: {
    regions: ['eastus', 'westus2', 'westeurope', 'southeastasia'],
    instanceTypes: ['B1s', 'B1ms', 'B2s', 'D2s_v3', 'D4s_v3', 'F2s_v2'] as const,
    basePrices: { 'B1s': 0.0104, 'B1ms': 0.0207, 'B2s': 0.0416, 'D2s_v3': 0.096, 'D4s_v3': 0.192, 'F2s_v2': 0.085 } as Record<string, number>,
    vcpuMap: { 'B1s': 1, 'B1ms': 1, 'B2s': 2, 'D2s_v3': 2, 'D4s_v3': 4, 'F2s_v2': 2 } as Record<string, number>,
    memMap: { 'B1s': 1, 'B1ms': 2, 'B2s': 4, 'D2s_v3': 8, 'D4s_v3': 16, 'F2s_v2': 4 } as Record<string, number>,
    idPrefix: 'az-',
  },
};

function generateInstanceId(provider: CloudProvider, rng: SeededRandom): string {
  const config = PROVIDER_CONFIG[provider];
  const suffix = rng.nextInt(100000000, 999999999).toString(16);
  return `${config.idPrefix}${suffix}`;
}

function generateInstances(scenario: string, rng: SeededRandom): Instance[] {
  const providers: CloudProvider[] = ['aws', 'gcp', 'azure'];
  const instances: Instance[] = [];
  
  // Scenario affects instance count and distribution
  const baseCount = scenario === 'spiky' ? 15 : scenario === 'idle' ? 5 : 10;
  const instanceCount = baseCount + rng.nextInt(-2, 3);

  for (let i = 0; i < instanceCount; i++) {
    const provider = providers[i % providers.length];
    const config = PROVIDER_CONFIG[provider];
    const instanceType = config.instanceTypes[rng.nextInt(0, config.instanceTypes.length - 1)];
    const region = config.regions[rng.nextInt(0, config.regions.length - 1)];
    
    // Instance state distribution based on scenario
    let state: InstanceState = 'running';
    if (scenario === 'idle') {
      const stateRoll = rng.next();
      if (stateRoll < 0.3) state = 'stopped';
      else if (stateRoll < 0.35) state = 'terminated';
    } else if (scenario === 'spiky') {
      if (rng.next() < 0.05) state = 'terminated';
    }

    instances.push({
      id: generateInstanceId(provider, rng),
      provider,
      type: instanceType,
      region,
      vcpu: config.vcpuMap[instanceType],
      memGb: config.memMap[instanceType],
      hourlyUsd: config.basePrices[instanceType] * (1 + rng.nextFloat(-0.1, 0.1)), // ±10% variance
      state,
    });
  }

  return instances;
}

function generateMetricPoint(
  timestamp: number,
  scenario: string,
  instances: Instance[],
  rng: SeededRandom,
  timeOffset: number = 0
): MetricPoint {
  const runningInstances = instances.filter(i => i.state === 'running');
  const instanceCount = runningInstances.length;
  
  // Time-based sinusoidal patterns with scenario-specific parameters
  const timeInMinutes = (timestamp / 1000 / 60) + timeOffset;
  const hourCycle = (timeInMinutes / 60) * 2 * Math.PI;
  const dayCycle = (timeInMinutes / (24 * 60)) * 2 * Math.PI;

  let baseCpu = 0;
  let baseMem = 0;
  let baseNetIn = 0;
  let baseNetOut = 0;

  switch (scenario) {
    case 'spiky':
      baseCpu = 60 + 35 * Math.sin(hourCycle * 4) + 15 * Math.sin(hourCycle * 12);
      baseMem = 55 + 25 * Math.sin(hourCycle * 2) + 10 * Math.sin(hourCycle * 8);
      baseNetIn = 800 + 400 * Math.sin(hourCycle * 6);
      baseNetOut = 600 + 300 * Math.sin(hourCycle * 6);
      break;
    case 'idle':
      baseCpu = 15 + 10 * Math.sin(dayCycle) + 5 * Math.sin(hourCycle);
      baseMem = 25 + 15 * Math.sin(dayCycle) + 8 * Math.sin(hourCycle);
      baseNetIn = 100 + 50 * Math.sin(dayCycle);
      baseNetOut = 80 + 40 * Math.sin(dayCycle);
      break;
    default: // steady
      baseCpu = 45 + 20 * Math.sin(dayCycle) + 10 * Math.sin(hourCycle);
      baseMem = 50 + 18 * Math.sin(dayCycle) + 12 * Math.sin(hourCycle);
      baseNetIn = 400 + 200 * Math.sin(dayCycle);
      baseNetOut = 320 + 150 * Math.sin(dayCycle);
  }

  // Add noise
  const noise = () => rng.nextFloat(-0.15, 0.15);
  baseCpu *= (1 + noise());
  baseMem *= (1 + noise());
  baseNetIn *= (1 + noise());
  baseNetOut *= (1 + noise());

  // Calculate cost based on running instances
  const costUsd = runningInstances.reduce((sum, instance) => sum + instance.hourlyUsd, 0);

  return {
    ts: timestamp,
    cpu: Math.max(0, Math.min(100, baseCpu)),
    mem: Math.max(0, Math.min(100, baseMem)),
    netIn: Math.max(0, baseNetIn),
    netOut: Math.max(0, baseNetOut),
    costUsd: costUsd * (1 + rng.nextFloat(-0.05, 0.05)), // ±5% cost variance
    instances: instanceCount,
  };
}

export function createMockMetricsEngine() {
  const engineState = new Map<string, {
    instances: Instance[];
    rng: SeededRandom;
    startTime: number;
    pointHistory: MetricPoint[];
  }>();

  function initializeScenario(scenario: string): void {
    if (engineState.has(scenario)) return;

    // Create deterministic seed from scenario name
    let seed = 0;
    for (let i = 0; i < scenario.length; i++) {
      seed += scenario.charCodeAt(i) * (i + 1);
    }
    
    const rng = new SeededRandom(seed);
    const instances = generateInstances(scenario, rng);
    const startTime = Date.now();
    
    // Generate initial history (last 60 points for smooth chart startup)
    const pointHistory: MetricPoint[] = [];
    for (let i = -59; i <= 0; i++) {
      const timestamp = startTime + (i * 5000); // 5-second intervals
      pointHistory.push(generateMetricPoint(timestamp, scenario, instances, rng, i));
    }

    engineState.set(scenario, {
      instances,
      rng,
      startTime,
      pointHistory,
    });
  }

  function generateNextPoint(scenario: string): StreamEnvelope {
    initializeScenario(scenario);
    const state = engineState.get(scenario)!;
    
    const now = Date.now();
    const newPoint = generateMetricPoint(now, scenario, state.instances, state.rng);
    
    // Add new point and maintain sliding window of 60 points
    state.pointHistory.push(newPoint);
    if (state.pointHistory.length > 60) {
      state.pointHistory.shift();
    }

    return {
      scenario,
      points: [...state.pointHistory],
      instances: [...state.instances],
    };
  }

  function getHistoricalData(scenario: string): StreamEnvelope {
    initializeScenario(scenario);
    const state = engineState.get(scenario)!;
    
    return {
      scenario,
      points: [...state.pointHistory],
      instances: [...state.instances],
    };
  }

  return {
    generateNextPoint,
    getHistoricalData,
  };
}