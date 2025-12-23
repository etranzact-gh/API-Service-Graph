
import React from 'react';
import { ViewMode } from '../types';

interface HeaderProps {
  totalApis: number;
  uptime: string;
  lastChecked: Date | null;
  onRunCheck: () => void;
  isChecking: boolean;
  viewMode: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

const StatCard: React.FC<{ title: string; value: string; colorClass: string; trend?: 'up' | 'down' }> = ({ title, value, colorClass, trend }) => (
  <div className="bg-gray-950/40 backdrop-blur-md px-4 py-2 rounded border border-gray-800 flex flex-col justify-center min-w-[120px]">
    <div className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">{title}</div>
    <div className={`text-lg font-mono font-bold ${colorClass} flex items-center gap-1`}>
      {value}
      {trend === 'up' && <span className="text-[10px] text-green-500">▲</span>}
    </div>
  </div>
);

const Header: React.FC<HeaderProps> = ({ totalApis, uptime, lastChecked, onRunCheck, isChecking, viewMode, onViewChange }) => {
  return (
    <header className="bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 p-4 sticky top-0 z-40">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-cyan-600 rounded flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)]">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-black text-white tracking-tighter uppercase leading-none">Nexus Health</h1>
            <div className="text-[10px] text-cyan-400 font-mono tracking-widest">SRE COMMAND CENTER</div>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <StatCard title="Nodes" value={totalApis.toString()} colorClass="text-white" />
          <StatCard title="System Uptime" value={`${uptime}%`} colorClass="text-green-400" trend="up" />
          <StatCard 
            title="Last Sync" 
            value={lastChecked ? lastChecked.toLocaleTimeString([], {hour12: false}) : '--:--:--'} 
            colorClass="text-cyan-400" 
          />
        </div>

        <div className="flex items-center gap-6">
            <div className="flex items-center bg-gray-900 border border-gray-800 rounded p-1">
              <button 
                onClick={() => onViewChange('network')}
                className={`px-4 py-1.5 text-xs font-bold uppercase rounded transition-all ${viewMode === 'network' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40' : 'text-gray-500 hover:text-gray-300'}`}
              >
                Topology
              </button>
              <button 
                onClick={() => onViewChange('graph')}
                className={`px-4 py-1.5 text-xs font-bold uppercase rounded transition-all ${viewMode === 'graph' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40' : 'text-gray-500 hover:text-gray-300'}`}
              >
                Telemetry
              </button>
            </div>

            <button
              onClick={onRunCheck}
              disabled={isChecking}
              className="group relative flex items-center gap-2 bg-gray-100 hover:bg-white text-black px-5 py-2 rounded font-bold text-xs transition-all disabled:opacity-50"
            >
              {isChecking ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  SYNCING...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  PROBE SYSTEMS
                </>
              )}
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
