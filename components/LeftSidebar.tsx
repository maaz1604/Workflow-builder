'use client';

import React from 'react';
import { FileText, Image, Video, Brain, Crop, Frame } from 'lucide-react';

const nodeTypes = [
  { id: 'text', label: 'Text', icon: FileText, color: 'bg-blue-500' },
  { id: 'uploadImage', label: 'Upload Image', icon: Image, color: 'bg-purple-500' },
  { id: 'uploadVideo', label: 'Upload Video', icon: Video, color: 'bg-pink-500' },
  { id: 'llm', label: 'LLM', icon: Brain, color: 'bg-indigo-500' },
  { id: 'cropImage', label: 'Crop Image', icon: Crop, color: 'bg-violet-500' },
  { id: 'extractFrame', label: 'Extract Frame', icon: Frame, color: 'bg-fuchsia-500' },
];

export const LeftSidebar: React.FC = () => {
  const onDragStart = (event: React.DragEvent, nodeType: string, label: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('nodeLabel', label);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-64 bg-weavy-darker border-r border-weavy-primary/20 p-4 flex flex-col gap-3">
      <h2 className="text-lg font-bold text-weavy-light mb-2">Node Types</h2>
      
      {nodeTypes.map((node) => {
        const Icon = node.icon;
        return (
          <button
            key={node.id}
            draggable
            onDragStart={(e) => onDragStart(e, node.id, node.label)}
            className={`flex items-center gap-3 p-3 rounded-lg ${node.color} hover:opacity-90 transition-opacity cursor-grab active:cursor-grabbing shadow-md`}
          >
            <Icon className="h-5 w-5 text-white" />
            <span className="text-white font-medium text-sm">{node.label}</span>
          </button>
        );
      })}
      
      <div className="mt-auto pt-4 border-t border-weavy-primary/20">
        <p className="text-xs text-gray-400 text-center">
          Drag nodes onto canvas to build your workflow
        </p>
      </div>
    </div>
  );
};
