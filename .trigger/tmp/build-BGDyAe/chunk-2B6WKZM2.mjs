import {
  logger
} from "./chunk-AHKZZROL.mjs";
import {
  __name,
  init_esm
} from "./chunk-5A2LE32G.mjs";

// trigger/node-processors/text-input.ts
init_esm();
async function processTextInput(nodeData, inputs) {
  logger.info("Processing text input node", { nodeData });
  const text = nodeData.text || "";
  return text;
}
__name(processTextInput, "processTextInput");

export {
  processTextInput
};
//# sourceMappingURL=chunk-2B6WKZM2.mjs.map
