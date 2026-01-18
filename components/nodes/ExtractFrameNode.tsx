'use client';

import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { Frame } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';

export interface ExtractFrameNodeData {
  label: string;
  timestamp?: string;
  hasInput?: boolean;
  hasOutput?: boolean;
}

export const ExtractFrameNode: React.FC<{ id: string; data: ExtractFrameNodeData }> = ({ id, data }) => {
  const updateNode = useWorkflowStore((state) => state.updateNode);
  const nodeExecution = useWorkflowStore((state) => state.nodeExecutions.get(id));
  const status = nodeExecution?.status || 'idle';
  
  const [timestamp, setTimestamp] = useState(data.timestamp || '50%');
  
  const handleTimestampChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTimestamp = e.target.value;
    setTimestamp(newTimestamp);
    updateNode(id, { timestamp: newTimestamp });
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
        <Frame className="h-5 w-5 text-weavy-accent" />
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
      
      <div>
        <label className="text-xs text-gray-400 mb-1 block">Timestamp</label>
        <input
          type="text"
          value={timestamp}
          onChange={handleTimestampChange}
          placeholder="e.g., 50% or 5.5s"
          className="w-full p-2 rounded bg-weavy-darker text-weavy-light border border-weavy-primary/30 focus:border-weavy-accent focus:outline-none text-sm"
        />
        <div className="mt-1 text-xs text-gray-400">
          Use % for percentage or s for seconds (e.g., "50%" or "5.5s")
        </div>
      </div>
      
      {nodeExecution?.output && typeof nodeExecution.output === 'string' && (
        <div className="mt-3">
          <img
            src={nodeExecution.output}
            alt="Extracted Frame"
            className="w-full rounded border border-green-500/30"
          />
        </div>
      )}
      
      <Handle type="source" position={Position.Right} className="!bg-weavy-secondary" />
    </div>
  );
};
