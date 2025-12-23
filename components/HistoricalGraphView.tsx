import React, { useState, useMemo } from 'react';
import { Service, HistoricalData } from '../types';
import ServiceHistoryGraph from './ServiceHistoryGraph';

type TimeRange = '24h' | '7d' | '30d';

interface HistoricalGraphViewProps {
  services: Service[];
  historicalData: HistoricalData;
}

const timeRangeToHours: Record<TimeRange, number> = {
  '24h': 24,
  '7d': 7 * 24,
  '30d': 30 * 24,
};

const HistoricalGraphView: React.FC<HistoricalGraphViewProps> = ({ services, historicalData }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');

  const filteredHistoricalData = useMemo(() => {
    const now = Date.now();
    const hours = timeRangeToHours[timeRange];
    const cutoff = now - hours * 60 * 60 * 1000;
    
    const filteredData: HistoricalData = {};
    for (const serviceId in historicalData) {
      if (Object.prototype.hasOwnProperty.call(historicalData, serviceId)) {
        filteredData[serviceId] = historicalData[serviceId].filter(
          dataPoint => dataPoint.timestamp >= cutoff
        );
      }
    }
    return filteredData;
  }, [historicalData, timeRange]);

  return (
    <div className="w-full h-full">
        <div className="flex justify-end mb-4">
            <div className="flex items-center bg-gray-800/50 border border-gray-700/50 rounded-md p-1">
                {(['24h', '7d', '30d'] as TimeRange[]).map(range => (
                    <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        className={`px-3 py-1 text-sm rounded-md transition-colors ${timeRange === range ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                    >
                        Last {range === '24h' ? '24 Hours' : range === '7d' ? '7 Days' : '30 Days'}
                    </button>
                ))}
            </div>
        </div>
        <div className="space-y-6">
            {services.length > 0 ? (
                services.map(service => (
                    <div key={service.id} className="bg-black/20 p-4 rounded-lg border border-gray-700/50">
                        <h3 className="text-lg font-semibold text-cyan-400 mb-2">{service.name} <span className="text-sm font-normal text-gray-400">- {service.type}</span></h3>
                        <ServiceHistoryGraph 
                            data={filteredHistoricalData[service.id] || []}
                        />
                    </div>
                ))
            ) : (
                <div className="text-center text-gray-500 py-16 bg-black/20 rounded-lg border border-gray-700/50">
                    No services match the current filters.
                </div>
            )}
        </div>
    </div>
  );
};

export default HistoricalGraphView;
