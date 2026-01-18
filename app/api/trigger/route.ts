import { NextResponse } from "next/server";
import { executeWorkflow } from "@/trigger/workflow-execution";

export async function POST() {
  // Trigger.dev will handle this endpoint
  return NextResponse.json({ message: "Trigger.dev webhook endpoint" });
}
