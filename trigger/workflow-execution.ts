import { task, logger } from "@trigger.dev/sdk/v3";
import { PrismaClient } from "@prisma/client";
import { getProcessor } from "./node-processors/index.js";

interface WorkflowExecutionPayload {
  workflowId: string;
  userId: string;
}

interface WorkflowNode {
  id: string;
  type: string;
  data: any;
  position: { x: number; y: number };
}

interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export const executeWorkflow = task({
  id: "execute-workflow",
  run: async (payload: WorkflowExecutionPayload) => {
    const { workflowId, userId } = payload;

    logger.info("Starting workflow execution", { workflowId, userId });

    // Create Prisma client inside the task to avoid initialization issues
    const prisma = new PrismaClient();

    try {
      // Fetch workflow from database
      const workflow = await prisma.workflow.findUnique({
        where: { id: workflowId },
      });

      if (!workflow) {
        throw new Error(`Workflow ${workflowId} not found`);
      }

      // Parse workflow definition
      const nodes: WorkflowNode[] = workflow.nodes as any;
      const edges: WorkflowEdge[] = workflow.edges as any;

      logger.info("Workflow loaded", {
        nodeCount: nodes.length,
        edgeCount: edges.length,
      });

      // Build dependency graph
      const nodeMap = new Map(nodes.map((node) => [node.id, node]));
      const edgesByTarget = new Map<string, WorkflowEdge[]>();
      edges.forEach((edge) => {
        if (!edgesByTarget.has(edge.target)) {
          edgesByTarget.set(edge.target, []);
        }
        edgesByTarget.get(edge.target)!.push(edge);
      });

      // Topological sort to determine execution order
      const executionOrder = topologicalSort(nodes, edges);
      logger.info("Execution order determined", { order: executionOrder });

      // Execute nodes in order
      const results = new Map<string, any>();
      const executionLog: any[] = [];

      for (const nodeId of executionOrder) {
        const node = nodeMap.get(nodeId)!;
        const processor = getProcessor(node.type);

        if (!processor) {
          logger.warn(`No processor found for node type: ${node.type}`, { nodeId });
          continue;
        }

        try {
          logger.info(`Executing node: ${nodeId}`, { type: node.type });

          // Gather inputs from upstream nodes
          const inputs: Record<string, any> = {};
          const incomingEdges = edgesByTarget.get(nodeId) || [];
          for (const edge of incomingEdges) {
            const sourceResult = results.get(edge.source);
            if (sourceResult !== undefined) {
              inputs[edge.source] = sourceResult;
            }
          }

          // Execute the node
          const startTime = Date.now();
          const result = await processor(node.data, inputs);
          const duration = Date.now() - startTime;

          // Store result
          results.set(nodeId, result);

          executionLog.push({
            nodeId,
            type: node.type,
            status: "success",
            duration,
            timestamp: new Date(),
          });

          logger.info(`Node executed successfully: ${nodeId}`, {
            duration,
            resultType: typeof result,
          });
        } catch (error: any) {
          logger.error(`Node execution failed: ${nodeId}`, {
            error: error.message,
            stack: error.stack,
          });

          executionLog.push({
            nodeId,
            type: node.type,
            status: "error",
            error: error.message,
            timestamp: new Date(),
          });

          // Continue execution or halt based on error handling strategy
          // For now, we'll continue to allow other branches to execute
        }
      }

      // Create workflow run record
      const workflowRun = await prisma.workflowRun.create({
        data: {
          workflowId,
          status: "completed",
          startedAt: new Date(),
          completedAt: new Date(),
        },
      });

      // Create node execution records
      for (const log of executionLog) {
        await prisma.nodeExecution.create({
          data: {
            runId: workflowRun.id,
            nodeId: log.nodeId,
            nodeType: log.type,
            status: log.status === "success" ? "completed" : "failed",
            input: {},
            output: results.has(log.nodeId) 
              ? { result: results.get(log.nodeId) } 
              : undefined,
            error: log.error,
            startedAt: log.timestamp,
            completedAt: log.timestamp,
          },
        });
      }

      logger.info("Workflow execution completed", {
        runId: workflowRun.id,
        nodesExecuted: results.size,
      });

      return {
        runId: workflowRun.id,
        status: "completed",
        results: Object.fromEntries(results),
        executionLog,
      };
    } finally {
      // Always disconnect Prisma client
      await prisma.$disconnect();
    }
  },
});

// Topological sort helper function
function topologicalSort(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): string[] {
  const inDegree = new Map<string, number>();
  const adjacencyList = new Map<string, string[]>();

  // Initialize
  nodes.forEach((node) => {
    inDegree.set(node.id, 0);
    adjacencyList.set(node.id, []);
  });

  // Build graph
  edges.forEach((edge) => {
    adjacencyList.get(edge.source)!.push(edge.target);
    inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
  });

  // Find nodes with no incoming edges
  const queue: string[] = [];
  inDegree.forEach((degree, nodeId) => {
    if (degree === 0) {
      queue.push(nodeId);
    }
  });

  const result: string[] = [];

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    result.push(nodeId);

    const neighbors = adjacencyList.get(nodeId) || [];
    neighbors.forEach((neighbor) => {
      const newDegree = (inDegree.get(neighbor) || 0) - 1;
      inDegree.set(neighbor, newDegree);
      if (newDegree === 0) {
        queue.push(neighbor);
      }
    });
  }

  // Check for cycles
  if (result.length !== nodes.length) {
    throw new Error("Workflow contains cycles");
  }

  return result;
}
