
import { Service, Connection, Status, Environment, ServiceType } from './types';

export const NODE_WIDTH = 180;
export const NODE_HEIGHT = 80;

// Using httpstat.us for mock endpoints that return specific HTTP codes.
// ?sleep=... can be used to simulate latency.
export const INITIAL_SERVICES: Service[] = [
  // Production Environment
  { id: 'prod-frontend-gateway', name: 'Frontend Gateway', type: ServiceType.Gateway, environment: Environment.Production, status: Status.Unknown, responseTime: null, position: { x: 50, y: 250 }, endpoint: 'https://httpstat.us/200?sleep=50' },
  { id: 'prod-auth-api', name: 'Auth API', type: ServiceType.API, environment: Environment.Production, status: Status.Unknown, responseTime: null, position: { x: 300, y: 100 }, endpoint: 'https://httpstat.us/200' },
  { id: 'prod-payments-api', name: 'Payments API', type: ServiceType.API, environment: Environment.Production, status: Status.Unknown, responseTime: null, position: { x: 300, y: 250 }, endpoint: 'https://httpstat.us/503' }, // Simulate an error
  { id: 'prod-middleware', name: 'Middleware', type: ServiceType.Middleware, environment: Environment.Production, status: Status.Unknown, responseTime: null, position: { x: 300, y: 400 }, endpoint: 'https://httpstat.us/200?sleep=600' }, // Simulate a warning
  { id: 'prod-main-db', name: 'Main Database', type: ServiceType.Database, environment: Environment.Production, status: Status.Unknown, responseTime: null, position: { x: 550, y: 175 } }, // No endpoint
  { id: 'prod-cache-db', name: 'Cache DB', type: ServiceType.Database, environment: Environment.Production, status: Status.Unknown, responseTime: null, position: { x: 550, y: 325 } }, // No endpoint

  // Sandbox Environment
  { id: 'sandbox-frontend-gateway', name: 'Frontend Gateway', type: ServiceType.Gateway, environment: Environment.Sandbox, status: Status.Unknown, responseTime: null, position: { x: 50, y: 250 }, endpoint: 'https://httpstat.us/200' },
  { id: 'sandbox-auth-api', name: 'Auth API', type: ServiceType.API, environment: Environment.Sandbox, status: Status.Unknown, responseTime: null, position: { x: 300, y: 150 }, endpoint: 'https://httpstat.us/200' },
  { id: 'sandbox-payments-api', name: 'Payments API', type: ServiceType.API, environment: Environment.Sandbox, status: Status.Unknown, responseTime: null, position: { x: 300, y: 350 }, endpoint: 'https://httpstat.us/404' }, // Simulate an error
  { id: 'sandbox-main-db', name: 'Main Database', type: ServiceType.Database, environment: Environment.Sandbox, status: Status.Unknown, responseTime: null, position: { x: 550, y: 250 } },

  // Staging Environment
  { id: 'staging-frontend-gateway', name: 'Frontend Gateway', type: ServiceType.Gateway, environment: Environment.Staging, status: Status.Unknown, responseTime: null, position: { x: 50, y: 250 }, endpoint: 'https://httpstat.us/200' },
  { id: 'staging-api-server', name: 'API Server', type: ServiceType.Server, environment: Environment.Staging, status: Status.Unknown, responseTime: null, position: { x: 300, y: 250 }, endpoint: 'https://httpstat.us/200?sleep=800' }, // Simulate a warning
  { id: 'staging-db', name: 'Staging DB', type: ServiceType.Database, environment: Environment.Staging, status: Status.Unknown, responseTime: null, position: { x: 550, y: 250 } },
];


export const CONNECTIONS: Connection[] = [
  // Production Connections
  { id: 'conn-prod-1', from: 'prod-frontend-gateway', to: 'prod-auth-api' },
  { id: 'conn-prod-2', from: 'prod-frontend-gateway', to: 'prod-payments-api' },
  { id: 'conn-prod-3', from: 'prod-frontend-gateway', to: 'prod-middleware' },
  { id: 'conn-prod-4', from: 'prod-auth-api', to: 'prod-main-db' },
  { id: 'conn-prod-5', from: 'prod-payments-api', to: 'prod-main-db' },
  { id: 'conn-prod-6', from: 'prod-middleware', to: 'prod-cache-db' },
  { id: 'conn-prod-7', from: 'prod-main-db', to: 'prod-cache-db' },

  // Sandbox Connections
  { id: 'conn-sandbox-1', from: 'sandbox-frontend-gateway', to: 'sandbox-auth-api' },
  { id: 'conn-sandbox-2', from: 'sandbox-frontend-gateway', to: 'sandbox-payments-api' },
  { id: 'conn-sandbox-3', from: 'sandbox-auth-api', to: 'sandbox-main-db' },
  { id: 'conn-sandbox-4', from: 'sandbox-payments-api', to: 'sandbox-main-db' },

  // Staging Connections
  { id: 'conn-staging-1', from: 'staging-frontend-gateway', to: 'staging-api-server' },
  { id: 'conn-staging-2', from: 'staging-api-server', to: 'staging-db' },
];
