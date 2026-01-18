import {
  processVideo
} from "./chunk-XIK5YR62.mjs";
import {
  processCropImage
} from "./chunk-W6224WUZ.mjs";
import {
  processFileUpload
} from "./chunk-5B5IQ6EJ.mjs";
import {
  processLLM
} from "./chunk-457RMNA5.mjs";
import {
  processTextInput
} from "./chunk-2B6WKZM2.mjs";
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
//# sourceMappingURL=chunk-KV44LL6A.mjs.map
