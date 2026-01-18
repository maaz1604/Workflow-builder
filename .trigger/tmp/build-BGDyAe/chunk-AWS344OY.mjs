import {
  processVideo
} from "./chunk-GVHTGLIY.mjs";
import {
  processCropImage
} from "./chunk-NCB6L576.mjs";
import {
  processFileUpload
} from "./chunk-PSMXEKZG.mjs";
import {
  processLLM
} from "./chunk-ZWKEYZEA.mjs";
import {
  processTextInput
} from "./chunk-2ZC2MXQX.mjs";
import {
  __name,
  init_esm
} from "./chunk-5A2LE32G.mjs";

// trigger/node-processors/index.ts
init_esm();
var nodeProcessors = {
  // Map frontend node types to processors
  text: processTextInput,
  uploadImage: processFileUpload,
  uploadVideo: processFileUpload,
  llm: processLLM,
  cropImage: processCropImage,
  extractFrame: processVideo
};
function getProcessor(nodeType) {
  return nodeProcessors[nodeType] || null;
}
__name(getProcessor, "getProcessor");

export {
  nodeProcessors,
  getProcessor
};
//# sourceMappingURL=chunk-AWS344OY.mjs.map
