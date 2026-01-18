'use client';

import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { Brain, Check } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';

export interface LLMNodeData {
  label: string;
  systemPrompt?: string;
  userMessage?: string;
  model?: string;
  visionEnabled?: boolean;
  hasInput?: boolean;
  hasOutput?: boolean;
}

export const LLMNode: React.FC<{ id: string; data: LLMNodeData }> = ({ id, data }) => {
  const updateNode = useWorkflowStore((state) => state.updateNode);
  const nodeExecution = useWorkflowStore((state) => state.nodeExecutions.get(id));
  const status = nodeExecution?.status || 'idle';
  
  const [systemPrompt, setSystemPrompt] = useState(data.systemPrompt || '');
  const [model, setModel] = useState(data.model || 'gemini-pro');
  const [visionEnabled, setVisionEnabled] = useState(data.visionEnabled || false);
  
  const handleSystemPromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newPrompt = e.target.value;
    setSystemPrompt(newPrompt);
    updateNode(id, { systemPrompt: newPrompt });
  };
  
  const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newModel = e.target.value;
    setModel(newModel);
    updateNode(id, { model: newModel });
  };
  
  const handleVisionToggle = () => {
    const newValue = !visionEnabled;
    setVisionEnabled(newValue);
    updateNode(id, { visionEnabled: newValue });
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
      className={`min-w-[300px] rounded-lg border-2 p-4 shadow-lg transition-all ${getStatusColor(status)} ${
        status === 'running' ? 'node-executing' : ''
      }`}
    >
      <Handle type="target" position={Position.Left} className="!bg-weavy-secondary" />
      
      <div className="flex items-center gap-2 mb-3">
        <Brain className="h-5 w-5 text-weavy-accent" />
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
          <label className="text-xs text-gray-400 mb-1 block">Model</label>
          <select
            value={model}
            onChange={handleModelChange}
            className="w-full p-2 rounded bg-weavy-darker text-weavy-light border border-weavy-primary/30 focus:border-weavy-accent focus:outline-none text-sm"
          >
            <option value="gemini-pro">Gemini Pro</option>
            <option value="gemini-pro-vision">Gemini Pro Vision</option>
          </select>
        </div>
        
        <div>
          <label className="text-xs text-gray-400 mb-1 block">System Prompt</label>
          <textarea
            value={systemPrompt}
            onChange={handleSystemPromptChange}
            placeholder="Enter system prompt..."
            className="w-full h-20 p-2 rounded bg-weavy-darker text-weavy-light border border-weavy-primary/30 focus:border-weavy-accent focus:outline-none resize-none text-sm"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleVisionToggle}
            className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs transition-colors ${
              visionEnabled
                ? 'bg-weavy-accent text-white'
                : 'bg-weavy-darker text-weavy-light border border-weavy-primary/30'
            }`}
          >
            {visionEnabled && <Check className="h-3 w-3" />}
            Vision Support
          </button>
        </div>
      </div>
      
      {nodeExecution?.output && (
        <div className="mt-3 p-2 bg-weavy-darker/50 rounded text-xs text-weavy-light border border-green-500/30">
          <div className="font-semibold text-green-400 mb-1">Output:</div>
          <div className="max-h-20 overflow-y-auto">
            {typeof nodeExecution.output === 'string' 
              ? nodeExecution.output 
              : JSON.stringify(nodeExecution.output, null, 2)}
          </div>
        </div>
      )}
      
      <Handle type="source" position={Position.Right} className="!bg-weavy-secondary" />
    </div>
  );
};
