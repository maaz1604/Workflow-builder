import { logger } from "@trigger.dev/sdk/v3";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);

export async function processLLM(
  nodeData: any,
  inputs: Record<string, any>
): Promise<string> {
  logger.info("Processing LLM node", { nodeData, inputs });

  // Get the system prompt from node data (frontend uses "systemPrompt")
  const systemPrompt = nodeData.systemPrompt || nodeData.prompt || "";
  
  // Get model selection from node data
  const modelName = nodeData.model || "gemini-pro";
  
  // Collect text inputs from upstream nodes
  const textInputs: string[] = [];
  const imageInputs: any[] = [];
  
  for (const [key, value] of Object.entries(inputs)) {
    if (typeof value === "string") {
      textInputs.push(value);
    } else if (value && typeof value === "object") {
      // Check if it's an image URL or image data
      if (value.url || value.type?.startsWith("image/")) {
        imageInputs.push(value);
      }
    }
  }

  // Build the full prompt
  let fullPrompt = systemPrompt;
  if (textInputs.length > 0) {
    fullPrompt = `${systemPrompt}\n\nInput: ${textInputs.join("\n")}`;
  }

  logger.info("Sending prompt to Gemini", { 
    fullPrompt, 
    model: modelName,
    hasImages: imageInputs.length > 0 
  });

  // Select appropriate model based on whether we have images
  const useVision = imageInputs.length > 0 || nodeData.visionEnabled;
  const finalModel = useVision ? "gemini-1.5-flash" : modelName;
  
  const model = genAI.getGenerativeModel({ model: finalModel });
  
  // Generate content
  const result = await model.generateContent(fullPrompt);
  const response = await result.response;
  const text = response.text();

  logger.info("Received response from Gemini", { responseLength: text.length });

  return text;
}
