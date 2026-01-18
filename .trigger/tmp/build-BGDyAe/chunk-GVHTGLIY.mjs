import {
  logger
} from "./chunk-BMS2JGEG.mjs";
import {
  __name,
  init_esm
} from "./chunk-5A2LE32G.mjs";

// trigger/node-processors/video-processor.ts
init_esm();
var TRANSLOADIT_KEY = process.env.NEXT_PUBLIC_TRANSLOADIT_KEY;
var TRANSLOADIT_SECRET = process.env.TRANSLOADIT_SECRET;
async function processVideo(nodeData, inputs) {
  logger.info("Processing video node", { nodeData, inputs });
  const videoInput = Object.values(inputs).find(
    (input) => {
      if (typeof input === "string") return false;
      return input?.type?.startsWith("video/") || input?.url;
    }
  );
  const videoUrl = videoInput?.url || nodeData.videoUrl;
  if (!videoUrl) {
    throw new Error("No video input found for processing");
  }
  const isExtractFrame = nodeData.timestamp !== void 0;
  if (isExtractFrame) {
    const timestamp = nodeData.timestamp || "50%";
    logger.info("Extracting frame from video", { videoUrl, timestamp });
    const assembly2 = {
      auth: {
        key: TRANSLOADIT_KEY
      },
      steps: {
        imported: {
          robot: "/http/import",
          url: videoUrl
        },
        thumbnail: {
          use: "imported",
          robot: "/video/thumbs",
          count: 1,
          offset: timestamp,
          format: "png"
        }
      }
    };
    const response2 = await fetch("https://api2.transloadit.com/assemblies", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(assembly2)
    });
    const result2 = await response2.json();
    if (!response2.ok) {
      logger.error("Transloadit API error", { result: result2 });
      throw new Error(`Transloadit error: ${result2.message || "Unknown error"}`);
    }
    logger.info("Frame extracted successfully", { assemblyId: result2.assembly_id });
    const frameUrl = result2.results?.thumbnail?.[0]?.ssl_url;
    return {
      url: frameUrl || result2.assembly_ssl_url,
      assemblyId: result2.assembly_id,
      originalUrl: videoUrl,
      timestamp
    };
  }
  const {
    operation = "encode",
    format = "mp4",
    width,
    height,
    trimStart,
    trimEnd
  } = nodeData;
  logger.info("Processing video with Transloadit", {
    videoUrl,
    operation,
    format,
    width,
    height
  });
  const steps = {
    imported: {
      robot: "/http/import",
      url: videoUrl
    }
  };
  steps.encoded = {
    use: "imported",
    robot: "/video/encode",
    preset: format
  };
  if (width || height) {
    steps.encoded.width = width;
    steps.encoded.height = height;
  }
  if (trimStart !== void 0 || trimEnd !== void 0) {
    steps.encoded.ffmpeg = {
      ss: trimStart || 0,
      t: trimEnd ? trimEnd - (trimStart || 0) : void 0
    };
  }
  const assembly = {
    auth: {
      key: TRANSLOADIT_KEY
    },
    steps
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
  logger.info("Video processed successfully", { assemblyId: result.assembly_id });
  const assemblyUrl = result.assembly_ssl_url;
  const processedVideoUrl = result.results?.encoded?.[0]?.ssl_url;
  return {
    url: processedVideoUrl || assemblyUrl,
    assemblyId: result.assembly_id,
    originalUrl: videoUrl,
    format
  };
}
__name(processVideo, "processVideo");

export {
  processVideo
};
//# sourceMappingURL=chunk-GVHTGLIY.mjs.map
