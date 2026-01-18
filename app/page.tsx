'use client';

import { useEffect } from 'react';
import { LeftSidebar } from '@/components/LeftSidebar';
import { RightSidebar } from '@/components/RightSidebar';
import { WorkflowCanvasWrapper } from '@/components/WorkflowCanvas';
import { UserButton } from '@clerk/nextjs';
import { useWorkflowStore } from '@/store/workflowStore';
import { sampleWorkflow } from '@/lib/sampleWorkflow';

export default function HomePage() {
  const { nodes, loadWorkflow } = useWorkflowStore();
  
  // Load sample workflow on initial mount
  useEffect(() => {
    if (nodes.length === 0) {
      loadWorkflow(
        null,
        sampleWorkflow.name,
        sampleWorkflow.description,
        sampleWorkflow.nodes,
        sampleWorkflow.edges
      );
    }
  }, []);
  
  const handleExecute = async () => {
    const { nodes, edges, workflowId, workflowName, setExecuting, setNodeExecutionStatus, clearExecutionState } = useWorkflowStore.getState();
    
    if (nodes.length === 0) {
      alert('Please add some nodes to your workflow first!');
      return;
    }
    
    try {
      // Clear previous execution state
      clearExecutionState();
      setExecuting(true);
      
      // Save workflow first if not already saved
      let currentWorkflowId = workflowId;
      if (!currentWorkflowId) {
        const saveResponse = await fetch('/api/workflows', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: workflowName || 'Untitled Workflow',
            description: '',
            nodes,
            edges,
          }),
        });
        
        if (!saveResponse.ok) {
          let errorMessage = 'Failed to save workflow';
          const responseClone = saveResponse.clone();
          try {
            const errorData = await saveResponse.json();
            errorMessage = errorData.error || errorMessage;
          } catch {
            // Response is not JSON (likely HTML error page)
            const text = await responseClone.text();
            console.error('API Error Response:', text);
            errorMessage = `Server error (${saveResponse.status}). Check server logs for details.`;
          }
          throw new Error(errorMessage);
        }
        
        const savedWorkflow = await saveResponse.json();
        currentWorkflowId = savedWorkflow.id;
        useWorkflowStore.getState().setWorkflowMetadata(currentWorkflowId, savedWorkflow.name, savedWorkflow.description || '');
      }
      
      // Trigger real workflow execution via Trigger.dev
      const executeResponse = await fetch('/api/workflows/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workflowId: currentWorkflowId }),
      });
      
      if (!executeResponse.ok) {
        const error = await executeResponse.json();
        throw new Error(error.error || 'Failed to execute workflow');
      }
      
      const { executionId, message } = await executeResponse.json();
      
      console.log('Workflow execution started:', { executionId, message });
      
      // For now, mark all nodes as completed since we don't have real-time updates yet
      // TODO: Implement polling or WebSocket for real-time status updates
      for (const node of nodes) {
        setNodeExecutionStatus(node.id, 'running');
      }
      
      // Simulate completion after a delay (will be replaced with actual status polling)
      setTimeout(() => {
        for (const node of nodes) {
          setNodeExecutionStatus(node.id, 'completed', 'Processing complete');
        }
        setExecuting(false);
        alert(`Workflow execution started! Execution ID: ${executionId}\n\nNote: Results will be saved to the database. Check the WorkflowRun table for details.`);
      }, 3000);
      
    } catch (error: any) {
      console.error('Error executing workflow:', error);
      setExecuting(false);
      alert(`Error: ${error.message}`);
    }
  };
  
  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="h-16 bg-weavy-dark border-b border-weavy-primary/20 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-weavy-primary to-weavy-accent rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">W</span>
          </div>
          <h1 className="text-xl font-bold text-weavy-light">Workflow Builder</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-400">
            Build visual workflows with AI
          </div>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <LeftSidebar />
        <WorkflowCanvasWrapper />
        <RightSidebar onExecute={handleExecute} />
      </div>
    </div>
  );
}
