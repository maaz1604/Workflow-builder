import {
  processVideo
} from "./chunk-OPQ26SS7.mjs";
import {
  processCropImage
} from "./chunk-2XCRHBYG.mjs";
import {
  processFileUpload
} from "./chunk-F5GWLLAZ.mjs";
import {
  processLLM
} from "./chunk-ISVHQ7TY.mjs";
import {
  processTextInput
} from "./chunk-EUSDTBCO.mjs";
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
//# sourceMappingURL=chunk-GHIC6LGJ.mjs.map
