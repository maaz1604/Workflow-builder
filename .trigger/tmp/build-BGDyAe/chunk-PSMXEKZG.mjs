import {
  logger
} from "./chunk-BMS2JGEG.mjs";
import {
  __name,
  init_esm
} from "./chunk-5A2LE32G.mjs";

// trigger/node-processors/file-upload.ts
init_esm();
async function processFileUpload(nodeData, inputs) {
  logger.info("Processing file upload node", { nodeData });
  const fileUrl = nodeData.fileUrl || nodeData.url || "";
  const fileName = nodeData.fileName || "uploaded_file";
  const fileType = nodeData.fileType || nodeData.mimeType || "";
  return {
    url: fileUrl,
    name: fileName,
    type: fileType,
    data: nodeData
  };
}
__name(processFileUpload, "processFileUpload");

export {
  processFileUpload
};
//# sourceMappingURL=chunk-PSMXEKZG.mjs.map
