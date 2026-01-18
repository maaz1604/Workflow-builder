import { logger } from "@trigger.dev/sdk/v3";

const TRANSLOADIT_KEY = process.env.NEXT_PUBLIC_TRANSLOADIT_KEY!;
const TRANSLOADIT_SECRET = process.env.TRANSLOADIT_SECRET!;

export async function processVideo(
  nodeData: any,
  inputs: Record<string, any>
): Promise<any> {
  logger.info("Processing video node", { nodeData, inputs });

  // Get the video URL from upstream file upload node or node data
  const videoInput = Object.values(inputs).find(
    (input: any) => {
      if (typeof input === "string") return false;
      return input?.type?.startsWith("video/") || input?.url;
    }
  );

  const videoUrl = videoInput?.url || nodeData.videoUrl;

  if (!videoUrl) {
    throw new Error("No video input found for processing");
  }

  // Check if this is an extract frame operation (frontend uses "timestamp" field)
  const isExtractFrame = nodeData.timestamp !== undefined;
  
  if (isExtractFrame) {
    // Extract frame at specified timestamp
    const timestamp = nodeData.timestamp || "50%";
    
    logger.info("Extracting frame from video", { videoUrl, timestamp });
    
    const assembly = {
      auth: {
        key: TRANSLOADIT_KEY,
      },
      steps: {
        imported: {
          robot: "/http/import",
          url: videoUrl,
        },
        thumbnail: {
          use: "imported",
          robot: "/video/thumbs",
          count: 1,
          offset: timestamp,
          format: "png",
        },
      },
    };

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

    logger.info("Frame extracted successfully", { assemblyId: result.assembly_id });

    const frameUrl = result.results?.thumbnail?.[0]?.ssl_url;

    return {
      url: frameUrl || result.assembly_ssl_url,
      assemblyId: result.assembly_id,
      originalUrl: videoUrl,
      timestamp,
    };
  }

  // Otherwise, handle as video encoding/processing
  const {
    operation = "encode",
    format = "mp4",
    width,
    height,
    trimStart,
    trimEnd,
  } = nodeData;

  logger.info("Processing video with Transloadit", {
    videoUrl,
    operation,
    format,
    width,
    height,
  });

  // Build Transloadit assembly steps
  const steps: any = {
    imported: {
      robot: "/http/import",
      url: videoUrl,
    },
  };

  // Add encoding step
  steps.encoded = {
    use: "imported",
    robot: "/video/encode",
    preset: format,
  };

  // Add resize if dimensions specified
  if (width || height) {
    steps.encoded.width = width;
    steps.encoded.height = height;
  }

  // Add trim if specified
  if (trimStart !== undefined || trimEnd !== undefined) {
    steps.encoded.ffmpeg = {
      ss: trimStart || 0,
      t: trimEnd ? trimEnd - (trimStart || 0) : undefined,
    };
  }

  const assembly = {
    auth: {
      key: TRANSLOADIT_KEY,
    },
    steps,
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

  logger.info("Video processed successfully", { assemblyId: result.assembly_id });

  // Return the result
  const assemblyUrl = result.assembly_ssl_url;
  const processedVideoUrl = result.results?.encoded?.[0]?.ssl_url;

  return {
    url: processedVideoUrl || assemblyUrl,
    assemblyId: result.assembly_id,
    originalUrl: videoUrl,
    format,
  };
}
