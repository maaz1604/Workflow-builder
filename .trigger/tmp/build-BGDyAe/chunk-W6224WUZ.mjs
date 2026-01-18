import {
  logger
} from "./chunk-AHKZZROL.mjs";
import {
  __name,
  init_esm
} from "./chunk-5A2LE32G.mjs";

// trigger/node-processors/crop-image.ts
init_esm();
var TRANSLOADIT_KEY = process.env.NEXT_PUBLIC_TRANSLOADIT_KEY;
var TRANSLOADIT_SECRET = process.env.TRANSLOADIT_SECRET;
async function processCropImage(nodeData, inputs) {
  logger.info("Processing crop image node", { nodeData, inputs });
  const imageInput = Object.values(inputs).find(
    (input) => {
      if (typeof input === "string") return false;
      return input?.type?.startsWith("image/") || input?.url;
    }
  );
  if (!imageInput) {
    throw new Error("No image input found for crop operation");
  }
  const imageUrl = typeof imageInput === "object" ? imageInput.url || imageInput : imageInput;
  const width = nodeData.width || 80;
  const height = nodeData.height || 80;
  const position = nodeData.position || "center";
  logger.info("Cropping image with Transloadit", {
    imageUrl,
    width: `${width}%`,
    height: `${height}%`,
    position
  });
  const resizeOptions = {
    width: `${width}%`,
    height: `${height}%`,
    resize_strategy: "crop",
    zoom: false
  };
  const gravityMap = {
    "center": "center",
    "top-left": "northwest",
    "top-right": "northeast",
    "bottom-left": "southwest",
    "bottom-right": "southeast"
  };
  resizeOptions.gravity = gravityMap[position] || "center";
  const assembly = {
    auth: {
      key: TRANSLOADIT_KEY
    },
    steps: {
      imported: {
        robot: "/http/import",
        url: imageUrl
      },
      cropped: {
        use: "imported",
        robot: "/image/resize",
        ...resizeOptions
      }
    }
  };
  const response = await fetch("https://api2.transloadit.com/assemblies", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(assembly)
  });
  const result = await response.json();
  if (!response.ok) {
    logger.error("Transloadit API error", { result });
    throw new Error(`Transloadit error: ${result.message || "Unknown error"}`);
  }
  logger.info("Image cropped successfully", { assemblyId: result.assembly_id });
  const assemblyUrl = result.assembly_ssl_url;
  const croppedImageUrl = result.results?.cropped?.[0]?.ssl_url;
  return {
    url: croppedImageUrl || assemblyUrl,
    assemblyId: result.assembly_id,
    originalUrl: imageUrl
  };
}
__name(processCropImage, "processCropImage");

export {
  processCropImage
};
//# sourceMappingURL=chunk-W6224WUZ.mjs.map
