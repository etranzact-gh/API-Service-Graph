
import React from 'react';
import { Service, Status } from '../types';
import { NODE_WIDTH, NODE_HEIGHT } from '../constants';

interface ServiceNodeProps {
  service: Service;
  onRemove: (serviceId: string) => void;
  onDiagnose: () => void;
  onMouseDown: (e: React.MouseEvent) => void;
  onStartConnection: (e: React.MouseEvent) => void;
  onNodeClick: () => void;
  isConnecting: boolean;
}

const statusColors = {
  [Status.Healthy]: { base: 'green', text: 'text-green-400', fill: 'fill-green-950/40', stroke: '#22c55e', glow: 'rgba(34, 197, 94, 0.4)' },
  [Status.Warning]: { base: 'yellow', text: 'text-yellow-400', fill: 'fill-yellow-950/40', stroke: '#eab308', glow: 'rgba(234, 179, 8, 0.4)' },
  [Status.Error]: { base: 'red', text: 'text-red-400', fill: 'fill-red-950/40', stroke: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)' },
  [Status.Unknown]: { base: 'gray', text: 'text-gray-400', fill: 'fill-gray-900/40', stroke: '#6b7280', glow: 'rgba(107, 114, 128, 0.2)' },
};

const ServiceNode: React.FC<ServiceNodeProps> = ({ 
  service, 
  onRemove, 
  onDiagnose, 
  onMouseDown, 
  onStartConnection,
  onNodeClick,
  isConnecting
}) => {
  const { x, y } = service.position;
  const colors = statusColors[service.status];

  const handleRemovePress = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (window.confirm(`Permanently decommission "${service.name}"?`)) {
        onRemove(service.id);
    }
  };

  const handleLinkPress = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onStartConnection(e);
  };

  const getHostname = (urlStr: string) => {
    try {
      return new URL(urlStr).hostname;
    } catch (e) {
      return urlStr;
    }
  };

  return (
    <g transform={`translate(${x}, ${y})`} className={`group select-none`}>
      <defs>
        <filter id={`glow-${service.id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Main Container / Drag Base */}
      <rect
        width={NODE_WIDTH}
        height={NODE_HEIGHT}
        rx="10"
        onMouseDown={onMouseDown}
        onClick={onNodeClick}
        className={`${colors.fill} transition-all duration-300 cursor-grab active:cursor-grabbing ${isConnecting ? 'ring-2 ring-cyan-500 animate-pulse' : ''}`}
        stroke={isConnecting ? '#06b6d4' : colors.stroke}
        strokeWidth={isConnecting ? "2.5" : "1.5"}
        style={{ filter: isConnecting ? `url(#glow-${service.id})` : 'none' }}
      />

      {/* Content Layer (Non-interactive text/stats) */}
      <foreignObject x="0" y="0" width={NODE_WIDTH} height={NODE_HEIGHT} className="pointer-events-none">
        <div className="w-full h-full p-3 flex flex-col justify-between overflow-hidden">
          <div className="flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white text-xs truncate uppercase tracking-tighter">{service.name}</div>
              <div className="text-[10px] text-gray-500 font-mono">{service.type}</div>
            </div>
            
            {(service.status === Status.Error || service.status === Status.Warning) && (
              <div className="bg-cyan-500 text-black px-1.5 py-0.5 rounded text-[8px] font-bold animate-pulse shadow-[0_0_10px_rgba(6,182,212,0.5)]">
                DIAGNOSE
              </div>
            )}
          </div>

          <div className="flex justify-between items-end">
            <div className="flex flex-col">
              <span className={`text-[9px] font-bold ${colors.text}`}>
                {service.status.toUpperCase()}
              </span>
              {service.responseTime !== null && (
                <span className="text-[9px] text-gray-400 font-mono">
                  {service.responseTime}ms
                </span>
              )}
            </div>
            
            {service.endpoint && (
              <div className="text-[8px] text-gray-600 truncate max-w-[60px] font-mono">
                {getHostname(service.endpoint)}
              </div>
            )}
          </div>
        </div>
      </foreignObject>

      {/* Manual Connection Trigger (LINK) - Positioned relative to right edge */}
      <g 
        transform={`translate(${NODE_WIDTH + 15}, ${NODE_HEIGHT / 2})`}
        onMouseDown={handleLinkPress}
        className="cursor-pointer group-hover:opacity-100 opacity-40 transition-all hover:scale-110"
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        {/* Larger invisible hit area */}
        <circle r="20" fill="transparent" pointerEvents="all" />
        <circle r="12" fill="#06b6d4" className="shadow-lg" />
        <path d="M-5 0 L5 0 M0 -5 L0 5" stroke="white" strokeWidth="2" />
        <text x="16" y="4" fill="#06b6d4" fontSize="10" className="font-bold font-mono tracking-tighter">LINK</text>
      </g>

      {/* Close/Delete button - Positioned at top right */}
      <g 
        onMouseDown={handleRemovePress}
        className="cursor-pointer opacity-0 group-hover:opacity-100 transition-all hover:scale-125"
        transform={`translate(${NODE_WIDTH - 12}, 12)`}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        {/* Larger invisible hit area */}
        <circle r="15" fill="transparent" pointerEvents="all" />
        <circle r="10" fill="#000" opacity="0.5" />
        <circle 
          r="8" 
          fill="#ef4444" 
          className="hover:fill-red-400 transition-colors" 
          stroke="rgba(0,0,0,0.5)" 
          strokeWidth="1" 
        />
        <text 
          x="0" y="0" 
          dy="0.35em" 
          textAnchor="middle" 
          fill="white" 
          fontSize="10" 
          className="font-bold select-none pointer-events-none"
        >
          &times;
        </text>
      </g>
    </g>
  );
};

export default ServiceNode;
