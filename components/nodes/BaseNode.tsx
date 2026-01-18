'use client';

import React from 'react';
import { Handle, Position } from 'reactflow';
import { LucideIcon } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';

export interface BaseNodeProps {
  id: string;
  data: {
    label: string;
    icon: LucideIcon;
    [key: string]: any;
  };
}

export const BaseNode: React.FC<BaseNodeProps> = ({ id, data }) => {
  const nodeExecution = useWorkflowStore((state) => state.nodeExecutions.get(id));
  const status = nodeExecution?.status || 'idle';
  const Icon = data.icon;
  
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
      className={`min-w-[250px] rounded-lg border-2 p-4 shadow-lg transition-all ${getStatusColor(status)} ${
        status === 'running' ? 'node-executing' : ''
      }`}
    >
      {data.hasInput && (
        <Handle type="target" position={Position.Left} className="!bg-weavy-secondary" />
      )}
      
      <div className="flex items-center gap-2 mb-3">
        <Icon className="h-5 w-5 text-weavy-accent" />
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
      
      <div className="text-sm text-weavy-light">
        {data.content}
      </div>
      
      {data.hasOutput && (
        <Handle type="source" position={Position.Right} className="!bg-weavy-secondary" />
      )}
    </div>
  );
};
