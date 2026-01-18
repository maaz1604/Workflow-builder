import { processTextInput } from "./text-input.js";
import { processLLM } from "./llm-processor.js";
import { processFileUpload } from "./file-upload.js";
import { processCropImage } from "./crop-image.js";
import { processVideo } from "./video-processor.js";

export interface NodeProcessor {
  (nodeData: any, inputs: Record<string, any>): Promise<any>;
}

export const nodeProcessors: Record<string, NodeProcessor> = {
  // Map frontend node types to processors
  text: processTextInput,
  uploadImage: processFileUpload,
  uploadVideo: processFileUpload,
  llm: processLLM,
  cropImage: processCropImage,
  extractFrame: processVideo,
};

export function getProcessor(nodeType: string): NodeProcessor | null {
  return nodeProcessors[nodeType] || null;
}
