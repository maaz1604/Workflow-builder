import { create } from 'zustand';
import { Node, Edge, NodeChange, EdgeChange, applyNodeChanges, applyEdgeChanges } from 'reactflow';

export type NodeExecutionStatus = 'idle' | 'pending' | 'running' | 'completed' | 'failed';

export interface NodeExecutionState {
  nodeId: string;
  status: NodeExecutionStatus;
  output?: any;
  error?: string;
}

interface WorkflowState {
  // React Flow state
  nodes: Node[];
  edges: Edge[];
  
  // Workflow metadata
  workflowId: string | null;
  workflowName: string;
  workflowDescription: string;
  
  // Execution state
  isExecuting: boolean;
  nodeExecutions: Map<string, NodeExecutionState>;
  
  // Actions
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  addNode: (node: Node) => void;
  updateNode: (nodeId: string, data: any) => void;
  deleteNode: (nodeId: string) => void;
  
  // Workflow actions
  setWorkflowMetadata: (id: string | null, name: string, description: string) => void;
  loadWorkflow: (id: string | null, name: string, description: string, nodes: Node[], edges: Edge[]) => void;
  clearWorkflow: () => void;
  
  // Execution actions
  setExecuting: (isExecuting: boolean) => void;
  setNodeExecutionStatus: (nodeId: string, status: NodeExecutionStatus, output?: any, error?: string) => void;
  clearExecutionState: () => void;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  // Initial state
  nodes: [],
  edges: [],
  workflowId: null,
  workflowName: 'Untitled Workflow',
  workflowDescription: '',
  isExecuting: false,
  nodeExecutions: new Map(),
  
  // Node/Edge actions
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  
  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },
  
  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },
  
  addNode: (node) => {
    set({ nodes: [...get().nodes, node] });
  },
  
  updateNode: (nodeId, data) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
      ),
    });
  },
  
  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((node) => node.id !== nodeId),
      edges: get().edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId),
    });
  },
  
  // Workflow actions
  setWorkflowMetadata: (id, name, description) => {
    set({
      workflowId: id,
      workflowName: name,
      workflowDescription: description,
    });
  },
  
  loadWorkflow: (id: string | null, name: string, description: string, nodes: Node[], edges: Edge[]) => {
    set({
      workflowId: id,
      workflowName: name,
      workflowDescription: description,
      nodes,
      edges,
      nodeExecutions: new Map(),
    });
  },
  
  clearWorkflow: () => {
    set({
      nodes: [],
      edges: [],
      workflowId: null,
      workflowName: 'Untitled Workflow',
      workflowDescription: '',
      nodeExecutions: new Map(),
    });
  },
  
  // Execution actions
  setExecuting: (isExecuting) => set({ isExecuting }),
  
  setNodeExecutionStatus: (nodeId, status, output, error) => {
    const nodeExecutions = new Map(get().nodeExecutions);
    nodeExecutions.set(nodeId, { nodeId, status, output, error });
    set({ nodeExecutions });
  },
  
  clearExecutionState: () => {
    set({
      isExecuting: false,
      nodeExecutions: new Map(),
    });
  },
}));
