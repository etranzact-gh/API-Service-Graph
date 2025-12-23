
export enum Status {
  Healthy = 'Healthy',
  Warning = 'Warning',
  Error = 'Error',
  Unknown = 'Unknown',
}

export enum Environment {
  Production = 'prod',
  Sandbox = 'sandbox',
  Staging = 'staging',
}

export enum ServiceType {
  API = 'API',
  Database = 'Database',
  Server = 'Server',
  Gateway = 'Gateway',
  Middleware = 'Middleware'
}

export interface Service {
  id: string;
  name: string;
  type: ServiceType;
  environment: Environment;
  status: Status;
  responseTime: number | null;
  position: { x: number; y: number };
  endpoint?: string;
  lastError?: string;
}

export interface Connection {
  id: string;
  from: string;
  to: string;
}

export type ViewMode = 'network' | 'graph';

export interface HistoricalDataPoint {
  timestamp: number; // Unix timestamp
  uptime: number; // 0-100
  responseTime: number; // in ms
}

export type HistoricalData = Record<string, HistoricalDataPoint[]>;

export interface NewServiceData {
  name: string;
  endpoint: string;
  type: ServiceType;
  environment: Environment;
  parentId?: string; // For auto-building the graph
}

export interface Diagnosis {
  serviceId: string;
  insight: string;
  timestamp: number;
}
