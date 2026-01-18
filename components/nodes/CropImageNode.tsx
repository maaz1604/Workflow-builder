'use client';

import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { Crop } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';

export interface CropImageNodeData {
  label: string;
  width?: number;
  height?: number;
  position?: string;
  hasInput?: boolean;
  hasOutput?: boolean;
}

export const CropImageNode: React.FC<{ id: string; data: CropImageNodeData }> = ({ id, data }) => {
  const updateNode = useWorkflowStore((state) => state.updateNode);
  const nodeExecution = useWorkflowStore((state) => state.nodeExecutions.get(id));
  const status = nodeExecution?.status || 'idle';
  
  const [width, setWidth] = useState(data.width || 80);
  const [height, setHeight] = useState(data.height || 80);
  const [position, setPosition] = useState(data.position || 'center');
  
  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newWidth = parseInt(e.target.value);
    setWidth(newWidth);
    updateNode(id, { width: newWidth });
  };
  
  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newHeight = parseInt(e.target.value);
    setHeight(newHeight);
    updateNode(id, { height: newHeight });
  };
  
  const handlePositionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newPosition = e.target.value;
    setPosition(newPosition);
    updateNode(id, { position: newPosition });
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'border-yellow-500 bg-yellow-500/10';
      case 'completed':
        return 'border-green-500 bg-green-500/10';
      case 'failed':
        return 'border-red-500 bg-red-500/10';
      default:
        return 'border-weavy-primary bg-weavy-dark';
    }
  };
  
  return (
    <div
      className={`min-w-[280px] rounded-lg border-2 p-4 shadow-lg transition-all ${getStatusColor(status)} ${
        status === 'running' ? 'node-executing' : ''
      }`}
    >
      <Handle type="target" position={Position.Left} className="!bg-weavy-secondary" />
      
      <div className="flex items-center gap-2 mb-3">
        <Crop className="h-5 w-5 text-weavy-accent" />
        <span className="font-semibold text-weavy-light">{data.label}</span>
        {status !== 'idle' && (
          <span className={`ml-auto text-xs px-2 py-1 rounded ${
            status === 'running' ? 'bg-yellow-500/20 text-yellow-300' :
            status === 'completed' ? 'bg-green-500/20 text-green-300' :
            'bg-red-500/20 text-red-300'
          }`}>
            {status}
          </span>
        )}
      </div>
      
      <div className="space-y-3">
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Width (%)</label>
          <input
            type="range"
            min="10"
            max="100"
            value={width}
            onChange={handleWidthChange}
            className="w-full"
          />
          <span className="text-xs text-weavy-light">{width}%</span>
        </div>
        
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Height (%)</label>
          <input
            type="range"
            min="10"
            max="100"
            value={height}
            onChange={handleHeightChange}
            className="w-full"
          />
          <span className="text-xs text-weavy-light">{height}%</span>
        </div>
        
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Position</label>
          <select
            value={position}
            onChange={handlePositionChange}
            className="w-full p-2 rounded bg-weavy-darker text-weavy-light border border-weavy-primary/30 focus:border-weavy-accent focus:outline-none text-sm"
          >
            <option value="center">Center</option>
            <option value="top-left">Top Left</option>
            <option value="top-right">Top Right</option>
            <option value="bottom-left">Bottom Left</option>
            <option value="bottom-right">Bottom Right</option>
          </select>
        </div>
      </div>
      
      {nodeExecution?.output && typeof nodeExecution.output === 'string' && (
        <div className="mt-3">
          <img
            src={nodeExecution.output}
            alt="Cropped"
            className="w-full rounded border border-green-500/30"
          />
        </div>
      )}
      
      <Handle type="source" position={Position.Right} className="!bg-weavy-secondary" />
    </div>
  );
};
