import { logger } from "@trigger.dev/sdk/v3";

export async function processFileUpload(
  nodeData: any,
  inputs: Record<string, any>
): Promise<any> {
  logger.info("Processing file upload node", { nodeData });

  // File upload nodes provide their file URL/data
  const fileUrl = nodeData.fileUrl || nodeData.url || "";
  const fileName = nodeData.fileName || "uploaded_file";
  const fileType = nodeData.fileType || nodeData.mimeType || "";

  return {
    url: fileUrl,
    name: fileName,
    type: fileType,
    data: nodeData,
  };
}
