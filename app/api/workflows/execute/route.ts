import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { executeWorkflow } from "@/trigger/workflow-execution";

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get workflow ID from request
    const { workflowId } = await request.json();

    if (!workflowId) {
      return NextResponse.json(
        { error: "Workflow ID is required" },
        { status: 400 }
      );
    }

    // Trigger workflow execution
    const handle = await executeWorkflow.trigger({
      workflowId,
      userId,
    });

    return NextResponse.json({
      success: true,
      executionId: handle.id,
      message: "Workflow execution started",
    });
  } catch (error: any) {
    console.error("Error triggering workflow execution:", error);
    return NextResponse.json(
      { error: error.message || "Failed to execute workflow" },
      { status: 500 }
    );
  }
}
