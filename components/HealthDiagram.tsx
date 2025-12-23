
import React, { useState, useRef, useCallback } from 'react';
import { Service, Connection } from '../types';
import ServiceNode from './ServiceNode';
import ConnectionArrow from './ConnectionArrow';
import { NODE_WIDTH, NODE_HEIGHT } from '../constants';

interface HealthDiagramProps {
  services: Service[];
  connections: Connection[];
  allServices: Service[];
  onRemoveService: (serviceId: string) => void;
  onDiagnose: (service: Service) => void;
  onUpdatePosition: (id: string, x: number, y: number) => void;
  onAddConnection: (from: string, to: string) => void;
}

interface DragState {
  id: string;
  offsetX: number;
  offsetY: number;
}

interface TempConnection {
  fromId: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

const HealthDiagram: React.FC<HealthDiagramProps> = ({ 
  services, 
  connections, 
  allServices, 
  onRemoveService, 
  onDiagnose,
  onUpdatePosition,
  onAddConnection
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [tempConn, setTempConn] = useState<TempConnection | null>(null);
  const allServicesMap = new Map(allServices.map(s => [s.id, s]));

  const getSVGPoint = (e: React.MouseEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
  };

  const handleMouseDown = (e: React.MouseEvent, service: Service) => {
    const pt = getSVGPoint(e);
    setDragState({
      id: service.id,
      offsetX: pt.x - service.position.x,
      offsetY: pt.y - service.position.y,
    });
  };

  const handleStartConnection = (e: React.MouseEvent, service: Service) => {
    e.stopPropagation();
    const startX = service.position.x + NODE_WIDTH;
    const startY = service.position.y + NODE_HEIGHT / 2;
    setTempConn({
      fromId: service.id,
      startX,
      startY,
      endX: startX,
      endY: startY
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const pt = getSVGPoint(e);
    
    if (dragState) {
      onUpdatePosition(dragState.id, pt.x - dragState.offsetX, pt.y - dragState.offsetY);
    }
    
    if (tempConn) {
      setTempConn(prev => prev ? { ...prev, endX: pt.x, endY: pt.y } : null);
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    setDragState(null);
    setTempConn(null);
  };

  const handleNodeClick = (serviceId: string) => {
    if (tempConn && tempConn.fromId !== serviceId) {
      onAddConnection(tempConn.fromId, serviceId);
      setTempConn(null);
    }
  };

  return (
    <div className="w-full h-full bg-gray-950/20 rounded-xl border border-gray-800/50 p-4 overflow-hidden relative shadow-inner">
      <svg 
        ref={svgRef}
        width="100%" 
        height="100%" 
        viewBox="0 0 1200 1000" 
        className="min-w-full touch-none select-none"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <defs>
          <marker id="arrowhead-healthy" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#22c55e" /></marker>
          <marker id="arrowhead-warning" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#eab308" /></marker>
          <marker id="arrowhead-error" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#ef4444" /></marker>
          <marker id="arrowhead-unknown" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#6b7280" /></marker>
          <marker id="arrowhead-temp" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#06b6d4" /></marker>
        </defs>
        
        {/* Connections */}
        <g>
          {connections.map((conn, index) => {
            const fromService = allServicesMap.get(conn.from);
            const toService = allServicesMap.get(conn.to);
            if (!fromService || !toService) return null;
            return (
              <ConnectionArrow
                key={conn.id || `conn-${conn.from}-${conn.to}-${index}`}
                from={fromService}
                to={toService}
              />
            );
          })}
        </g>

        {/* Temp Connection Ghost */}
        {tempConn && (
          <line 
            x1={tempConn.startX} 
            y1={tempConn.startY} 
            x2={tempConn.endX} 
            y2={tempConn.endY} 
            stroke="#06b6d4" 
            strokeWidth="2" 
            strokeDasharray="5,5"
            markerEnd="url(#arrowhead-temp)"
          />
        )}

        {/* Nodes */}
        <g>
          {services.map(service => (
            <ServiceNode 
              key={service.id} 
              service={service} 
              onRemove={onRemoveService}
              onDiagnose={() => onDiagnose(service)}
              onMouseDown={(e) => handleMouseDown(e, service)}
              onStartConnection={(e) => handleStartConnection(e, service)}
              onNodeClick={() => handleNodeClick(service.id)}
              isConnecting={!!tempConn}
            />
          ))}
        </g>
      </svg>
      
      <div className="absolute top-4 left-4 pointer-events-none flex flex-col gap-2">
        <div className="bg-gray-950/80 px-3 py-1.5 rounded-full border border-gray-800 text-[10px] text-cyan-400 font-mono shadow-lg">
          INTERACTIVE WORKSPACE MODE
        </div>
        <div className="bg-gray-950/80 px-3 py-1.5 rounded-full border border-gray-800 text-[9px] text-gray-400 font-mono">
          DRAG NODES TO ORGANIZE • CLICK <span className="text-cyan-400">⊕</span> TO LINK
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
           style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
    </div>
  );
};

export default HealthDiagram;
