'use client';

import React, { useState, useRef } from 'react';
import { Handle, Position } from 'reactflow';
import { Image as ImageIcon, Upload } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';

export interface UploadImageNodeData {
  label: string;
  imageUrl?: string;
  hasInput?: boolean;
  hasOutput?: boolean;
}

export const UploadImageNode: React.FC<{ id: string; data: UploadImageNodeData }> = ({ id, data }) => {
  const updateNode = useWorkflowStore((state) => state.updateNode);
  const nodeExecution = useWorkflowStore((state) => state.nodeExecutions.get(id));
  const status = nodeExecution?.status || 'idle';
  
  const [imageUrl, setImageUrl] = useState(data.imageUrl || '');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // For now, create a local URL preview
    // In production, this would upload to Transloadit
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    updateNode(id, { imageUrl: url });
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
        <ImageIcon className="h-5 w-5 text-weavy-accent" />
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
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {!imageUrl ? (
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full h-32 border-2 border-dashed border-weavy-primary/50 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-weavy-accent transition-colors cursor-pointer"
        >
          <Upload className="h-8 w-8 text-weavy-primary" />
          <span className="text-sm text-weavy-light">Upload Image</span>
          <span className="text-xs text-gray-400">JPG, PNG, WEBP</span>
        </button>
      ) : (
        <div className="relative">
          <img src={imageUrl} alt="Uploaded" className="w-full h-32 object-cover rounded-lg" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute top-2 right-2 p-1 bg-weavy-dark/80 rounded hover:bg-weavy-dark transition-colors"
          >
            <Upload className="h-4 w-4 text-weavy-light" />
          </button>
        </div>
      )}
      
      {data.hasOutput !== false && (
        <Handle type="source" position={Position.Right} className="!bg-weavy-secondary" />
      )}
    </div>
  );
};
