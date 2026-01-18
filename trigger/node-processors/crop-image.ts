import { logger } from "@trigger.dev/sdk/v3";

const TRANSLOADIT_KEY = process.env.NEXT_PUBLIC_TRANSLOADIT_KEY!;
const TRANSLOADIT_SECRET = process.env.TRANSLOADIT_SECRET!;

export async function processCropImage(
  nodeData: any,
  inputs: Record<string, any>
): Promise<any> {
  logger.info("Processing crop image node", { nodeData, inputs });

  // Get the image URL from upstream file upload node
  const imageInput = Object.values(inputs).find(
    (input: any) => {
      if (typeof input === "string") return false;
      return input?.type?.startsWith("image/") || input?.url;
    }
  );

  if (!imageInput) {
    throw new Error("No image input found for crop operation");
  }

  const imageUrl = typeof imageInput === "object" ? (imageInput.url || imageInput) : imageInput;

  // Get crop parameters from node data (frontend uses percentage-based width/height)
  const width = nodeData.width || 80; // percentage
  const height = nodeData.height || 80; // percentage
  const position = nodeData.position || "center";

  logger.info("Cropping image with Transloadit", {
    imageUrl,
    width: `${width}%`,
    height: `${height}%`,
    position,
  });

  // Convert position to crop coordinates
  const resizeOptions: any = {
    width: `${width}%`,
    height: `${height}%`,
    resize_strategy: "crop",
    zoom: false,
  };

  // Map position to gravity for Transloadit
  const gravityMap: Record<string, string> = {
    "center": "center",
    "top-left": "northwest",
    "top-right": "northeast",
    "bottom-left": "southwest",
    "bottom-right": "southeast",
  };

  resizeOptions.gravity = gravityMap[position] || "center";

  // Create Transloadit assembly
  const assembly = {
    auth: {
      key: TRANSLOADIT_KEY,
    },
    steps: {
      imported: {
        robot: "/http/import",
        url: imageUrl,
      },
      cropped: {
        use: "imported",
        robot: "/image/resize",
        ...resizeOptions,
      },
    },
  };

  // Call Transloadit API
  const response = await fetch("https://api2.transloadit.com/assemblies", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(assembly),
  });

  const result = await response.json();

  if (!response.ok) {
    logger.error("Transloadit API error", { result });
    throw new Error(`Transloadit error: ${result.message || "Unknown error"}`);
  }

  logger.info("Image cropped successfully", { assemblyId: result.assembly_id });

  // Wait for assembly to complete and return the result URL
  const assemblyUrl = result.assembly_ssl_url;
  const croppedImageUrl = result.results?.cropped?.[0]?.ssl_url;

  return {
    url: croppedImageUrl || assemblyUrl,
    assemblyId: result.assembly_id,
    originalUrl: imageUrl,
  };
}
