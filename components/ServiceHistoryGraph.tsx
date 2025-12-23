import React from 'react';
import { HistoricalDataPoint } from '../types';

interface ServiceHistoryGraphProps {
  data: HistoricalDataPoint[];
}

const SVG_WIDTH = 800;
const SVG_HEIGHT = 120;
const PADDING = { top: 10, right: 20, bottom: 20, left: 50 };

const ServiceHistoryGraph: React.FC<ServiceHistoryGraphProps> = ({ data }) => {
    if (data.length < 2) {
        return <div className="text-gray-500 text-center py-8 h-[140px] flex items-center justify-center">Not enough data to display graph.</div>;
    }

    const minTimestamp = data[0].timestamp;
    const maxTimestamp = data[data.length - 1].timestamp;

    const maxResponseTime = Math.max(...data.map(d => d.responseTime), 200);
    const minResponseTime = 0;

    const maxUptime = 100;
    const minUptime = Math.min(...data.map(d => d.uptime), 98);

    const scaleX = (timestamp: number) => PADDING.left + ((timestamp - minTimestamp) / (maxTimestamp - minTimestamp)) * (SVG_WIDTH - PADDING.left - PADDING.right);
    const scaleUptimeY = (uptime: number) => PADDING.top + ((maxUptime - uptime) / (maxUptime - minUptime)) * (SVG_HEIGHT - PADDING.top - PADDING.bottom);
    const scaleResponseY = (responseTime: number) => PADDING.top + ((maxResponseTime - responseTime) / (maxResponseTime - minResponseTime)) * (SVG_HEIGHT - PADDING.top - PADDING.bottom);

    const uptimePath = data.map(d => `${scaleX(d.timestamp).toFixed(2)},${scaleUptimeY(d.uptime).toFixed(2)}`).join(' ');
    const responsePath = data.map(d => `${scaleX(d.timestamp).toFixed(2)},${scaleResponseY(d.responseTime).toFixed(2)}`).join(' ');

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <h4 className="text-sm font-medium text-gray-300 mb-1">Uptime (%)</h4>
                <svg viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} className="w-full h-auto bg-gray-900/30 rounded">
                    <text x={PADDING.left - 10} y={scaleUptimeY(maxUptime) + 5} fill="#a0a0a0" fontSize="12" textAnchor="end">{maxUptime}%</text>
                    <text x={PADDING.left - 10} y={scaleUptimeY(minUptime) + 5} fill="#a0a0a0" fontSize="12" textAnchor="end">{minUptime.toFixed(1)}%</text>
                    <line x1={PADDING.left} y1={scaleUptimeY(maxUptime)} x2={SVG_WIDTH - PADDING.right} y2={scaleUptimeY(maxUptime)} stroke="#4b5563" strokeWidth="0.5" strokeDasharray="2,2"/>
                    <line x1={PADDING.left} y1={scaleUptimeY(minUptime)} x2={SVG_WIDTH - PADDING.right} y2={scaleUptimeY(minUptime)} stroke="#4b5563" strokeWidth="0.5" strokeDasharray="2,2"/>
                    <polyline points={uptimePath} fill="none" stroke="#22c55e" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
            </div>
            <div>
                <h4 className="text-sm font-medium text-gray-300 mb-1">Avg. Response Time (ms)</h4>
                <svg viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} className="w-full h-auto bg-gray-900/30 rounded">
                    <text x={PADDING.left - 10} y={scaleResponseY(maxResponseTime) + 5} fill="#a0a0a0" fontSize="12" textAnchor="end">{maxResponseTime}ms</text>
                    <text x={PADDING.left - 10} y={scaleResponseY(minResponseTime) + 5} fill="#a0a0a0" fontSize="12" textAnchor="end">{minResponseTime}ms</text>
                    <line x1={PADDING.left} y1={scaleResponseY(maxResponseTime)} x2={SVG_WIDTH - PADDING.right} y2={scaleResponseY(maxResponseTime)} stroke="#4b5563" strokeWidth="0.5" strokeDasharray="2,2"/>
                    <line x1={PADDING.left} y1={scaleResponseY(minResponseTime)} x2={SVG_WIDTH - PADDING.right} y2={scaleResponseY(minResponseTime)} stroke="#4b5563" strokeWidth="0.5" strokeDasharray="2,2"/>
                    <polyline points={responsePath} fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
            </div>
        </div>
    );
};

export default ServiceHistoryGraph;
