
import { Service, HistoricalData, HistoricalDataPoint, ServiceType } from './types';

const NOW = Date.now();
const DAYS_TO_GENERATE = 30;

export const generateServiceData = (service: Service): HistoricalDataPoint[] => {
  const data: HistoricalDataPoint[] = [];
  // Generate hourly data for 30 days
  for (let i = 0; i < DAYS_TO_GENERATE * 24; i++) {
    const timestamp = NOW - i * 60 * 60 * 1000;
    
    // Simulate some fluctuations and occasional dips
    let uptime = 99 + Math.random();
    if (Math.random() < 0.05) { // 5% chance of a dip
        uptime = 80 + Math.random() * 15;
    }
    uptime = Math.min(100, Math.max(0, uptime));

    let responseTime = (service.type === ServiceType.Database ? 50 : 100) + Math.random() * 50;
    if (uptime < 95) { // higher response time during dips
        responseTime += 100 + Math.random() * 100;
    }
    
    data.push({
      timestamp,
      uptime: parseFloat(uptime.toFixed(2)),
      responseTime: Math.round(responseTime),
    });
  }
  return data.reverse(); // Sort from oldest to newest
};

export const generateHistoricalData = (services: Service[]): HistoricalData => {
  const allHistoricalData: HistoricalData = {};
  services.forEach(service => {
    allHistoricalData[service.id] = generateServiceData(service);
  });
  return allHistoricalData;
};
