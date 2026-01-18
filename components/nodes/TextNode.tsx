'use client';

import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { FileText } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';

export interface TextNodeData {
  label: string;
  text: string;
  hasInput?: boolean;
  hasOutput?: boolean;
}

export const TextNode: React.FC<{ id: string; data: TextNodeData }> = ({ id, data }) => {
  const updateNode = useWorkflowStore((state) => state.updateNode);
  const nodeExecution = useWorkflowStore((state) => state.nodeExecutions.get(id));
  const status = nodeExecution?.status || 'idle';
  
  const [text, setText] = useState(data.text || '');
  
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setText(newText);
    updateNode(id, { text: newText });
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
      {data.hasInput && (
        <Handle type="target" position={Position.Left} className="!bg-weavy-secondary" />
      )}
      
      <div className="flex items-center gap-2 mb-3">
        <FileText className="h-5 w-5 text-weavy-accent" />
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
      
      <textarea
        value={text}
        onChange={handleTextChange}
        placeholder="Enter text..."
        className="w-full h-24 p-2 rounded bg-weavy-darker text-weavy-light border border-weavy-primary/30 focus:border-weavy-accent focus:outline-none resize-none text-sm"
      />
      
      <div className="mt-2 text-xs text-gray-400">
        {text.length} characters
      </div>
      
      {data.hasOutput !== false && (
        <Handle type="source" position={Position.Right} className="!bg-weavy-secondary" />
      )}
    </div>
  );
};
