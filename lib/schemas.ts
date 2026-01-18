import { z } from 'zod';

export const WorkflowSchema = z.object({
  name: z.string().min(1, 'Workflow name is required'),
  description: z.string().optional(),
  nodes: z.array(z.any()),
  edges: z.array(z.any()),
});

export const CreateWorkflowSchema = WorkflowSchema;

export const UpdateWorkflowSchema = WorkflowSchema.partial();

export type WorkflowInput = z.infer<typeof WorkflowSchema>;
