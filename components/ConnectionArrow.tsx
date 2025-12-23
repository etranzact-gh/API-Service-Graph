
import React from 'react';
import { Service, Status } from '../types';
import { NODE_WIDTH } from '../constants';

interface ConnectionArrowProps {
  from: Service;
  to: Service;
}

const statusArrowhead = {
  [Status.Healthy]: 'url(#arrowhead-healthy)',
  [Status.Warning]: 'url(#arrowhead-warning)',
  [Status.Error]: 'url(#arrowhead-error)',
  [Status.Unknown]: 'url(#arrowhead-unknown)',
};

const statusStroke = {
    [Status.Healthy]: '#22c55e',
    [Status.Warning]: '#eab308',
    [Status.Error]: '#ef4444',
    [Status.Unknown]: '#4b5563',
};

const ConnectionArrow: React.FC<ConnectionArrowProps> = ({ from, to }) => {
  const fromX = from.position.x + NODE_WIDTH;
  const fromY = from.position.y + 40;
  const toX = to.position.x;
  const toY = to.position.y + 40;

  const dx = toX - fromX;
  const controlPointX1 = fromX + dx * 0.4;
  const controlPointY1 = fromY;
  const controlPointX2 = fromX + dx * 0.6;
  const controlPointY2 = toY;

  const pathData = `M${fromX},${fromY} C${controlPointX1},${controlPointY1} ${controlPointX2},${controlPointY2} ${toX},${toY}`;
  
  const status = from.status;
  const strokeColor = statusStroke[status];

  return (
    <g>
      {/* Background path for thicker interaction/visual base */}
      <path
        d={pathData}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1"
        opacity="0.15"
      />
      
      {/* Main connection path */}
      <path
        d={pathData}
        fill="none"
        stroke={strokeColor}
        className="transition-all duration-500"
        strokeWidth="1.5"
        markerEnd={statusArrowhead[status]}
        opacity={status === Status.Unknown ? 0.3 : 0.8}
        strokeDasharray={status === Status.Healthy ? "4,4" : status === Status.Error ? "2,2" : "none"}
      >
        {status === Status.Healthy && (
          <animate
            attributeName="stroke-dashoffset"
            from="20"
            to="0"
            dur="1s"
            repeatCount="indefinite"
          />
        )}
        {status === Status.Error && (
          <animate
            attributeName="opacity"
            values="0.8;0.2;0.8"
            dur="0.5s"
            repeatCount="indefinite"
          />
        )}
      </path>

      {/* Moving "Pulse" for healthy traffic */}
      {status === Status.Healthy && (
        <circle r="2" fill="#fff">
          <animateMotion 
            path={pathData} 
            dur="2s" 
            repeatCount="indefinite" 
          />
        </circle>
      )}
    </g>
  );
};

export default ConnectionArrow;
