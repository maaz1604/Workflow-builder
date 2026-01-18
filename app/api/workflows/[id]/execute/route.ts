import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { generateText } from '@/lib/gemini';

// POST /api/workflows/[id]/execute - Execute a workflow
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Get workflow
    const workflow = await prisma.workflow.findFirst({
      where: {
        id: params.id,
        user: {
          clerkId: userId,
        },
      },
    });
    
    if (!workflow) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }
    
    // Create workflow run
    const run = await prisma.workflowRun.create({
      data: {
        workflowId: workflow.id,
        status: 'running',
      },
    });
    
    // Parse nodes and edges
    const nodes = workflow.nodes as any[];
    const edges = workflow.edges as any[];
    
    // Simple execution (will be replaced with Trigger.dev orchestration)
    // For now, just execute LLM nodes as a demo
    const results: any = {};
    
    for (const node of nodes) {
      if (node.type === 'llm') {
        try {
          const nodeExecution = await prisma.nodeExecution.create({
            data: {
              runId: run.id,
              nodeId: node.id,
              nodeType: node.type,
              status: 'running',
            },
          });
          
          // Get input from connected nodes
          const systemPrompt = node.data.systemPrompt || '';
          const userMessage = 'Generate content based on the workflow inputs.';
          
          const output = await generateText(systemPrompt, userMessage);
          results[node.id] = output;
          
          await prisma.nodeExecution.update({
            where: { id: nodeExecution.id },
            data: {
              status: 'completed',
              output: { text: output },
              completedAt: new Date(),
            },
          });
        } catch (error) {
          console.error(`Error executing node ${node.id}:`, error);
          await prisma.nodeExecution.create({
            data: {
              runId: run.id,
              nodeId: node.id,
              nodeType: node.type,
              status: 'failed',
              error: (error as Error).message,
              completedAt: new Date(),
            },
          });
        }
      }
    }
    
    // Update run status
    await prisma.workflowRun.update({
      where: { id: run.id },
      data: {
        status: 'completed',
        completedAt: new Date(),
      },
    });
    
    return NextResponse.json({
      runId: run.id,
      status: 'completed',
      results,
    });
  } catch (error) {
    console.error('Error executing workflow:', error);
    return NextResponse.json({ error: 'Failed to execute workflow' }, { status: 500 });
  }
}
