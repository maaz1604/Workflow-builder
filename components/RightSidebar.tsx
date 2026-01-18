'use client';

import React, { useState } from 'react';
import { Save, FolderOpen, Download, Upload, Plus, Play } from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';

export const RightSidebar: React.FC<{ onExecute?: () => void }> = ({ onExecute }) => {
  const { workflowName, workflowDescription, setWorkflowMetadata, nodes, edges } = useWorkflowStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(workflowName);
  
  const handleSave = async () => {
    // Will implement API call to save workflow
    console.log('Saving workflow...', { nodes, edges });
    alert('Save functionality will be connected to API');
  };
  
  const handleLoad = () => {
    alert('Load functionality will be connected to API');
  };
  
  const handleExport = () => {
    const data = { name: workflowName, description: workflowDescription, nodes, edges };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflowName.replace(/\s+/g, '_')}.json`;
    a.click();
  };
  
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target?.result as string);
            // Will implement loading workflow from imported data
            console.log('Imported:', data);
            alert('Import functionality will load workflow data');
          } catch (err) {
            alert('Invalid JSON file');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };
  
  const handleNameUpdate = () => {
    setWorkflowMetadata(null, editName, workflowDescription);
    setIsEditing(false);
  };
  
  return (
    <div className="w-80 bg-weavy-darker border-l border-weavy-primary/20 p-4 flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-bold text-weavy-light mb-3">Workflow Controls</h2>
        
        {isEditing ? (
          <div className="mb-3">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleNameUpdate}
              onKeyDown={(e) => e.key === 'Enter' && handleNameUpdate()}
              className="w-full p-2 rounded bg-weavy-dark text-weavy-light border border-weavy-primary/30 focus:border-weavy-accent focus:outline-none text-sm"
              autoFocus
            />
          </div>
        ) : (
          <div
            className="mb-3 p-2 rounded hover:bg-weavy-dark/50 cursor-pointer transition-colors"
            onClick={() => setIsEditing(true)}
          >
            <h3 className="font-semibold text-weavy-light">{workflowName}</h3>
          </div>
        )}
        
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={handleSave}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-weavy-primary hover:bg-weavy-secondary rounded transition-colors text-white text-sm"
          >
            <Save className="h-4 w-4" />
            Save
          </button>
          
          <button
            onClick={handleLoad}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-weavy-dark hover:bg-weavy-primary/20 rounded transition-colors text-weavy-light text-sm border border-weavy-primary/30"
          >
            <FolderOpen className="h-4 w-4" />
            Load
          </button>
          
          <button
            onClick={handleExport}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-weavy-dark hover:bg-weavy-primary/20 rounded transition-colors text-weavy-light text-sm border border-weavy-primary/30"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          
          <button
            onClick={handleImport}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-weavy-dark hover:bg-weavy-primary/20 rounded transition-colors text-weavy-light text-sm border border-weavy-primary/30"
          >
            <Upload className="h-4 w-4" />
            Import
          </button>
        </div>
        
        {onExecute && (
          <button
            onClick={onExecute}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-weavy-accent to-weavy-secondary hover:from-weavy-secondary hover:to-weavy-accent rounded-lg transition-all text-white font-semibold shadow-lg"
          >
            <Play className="h-5 w-5" />
            Execute Workflow
          </button>
        )}
      </div>
      
      <div className="flex-1 border-t border-weavy-primary/20 pt-4">
        <h3 className="text-sm font-semibold text-weavy-light mb-2">Workflow History</h3>
        <div className="text-xs text-gray-400">
          No execution history yet. Run your workflow to see results here.
        </div>
      </div>
      
      <div className="text-xs text-gray-500 text-center border-t border-weavy-primary/20 pt-3">
        <p>{nodes.length} nodes • {edges.length} connections</p>
      </div>
    </div>
  );
};
