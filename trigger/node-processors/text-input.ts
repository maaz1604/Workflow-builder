import { logger } from "@trigger.dev/sdk/v3";

export async function processTextInput(
  nodeData: any,
  inputs: Record<string, any>
): Promise<string> {
  logger.info("Processing text input node", { nodeData });

  // Text input nodes provide their own data, no upstream inputs needed
  const text = nodeData.text || "";

  return text;
}
