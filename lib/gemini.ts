import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || '');

export async function generateText(
  systemPrompt: string,
  userMessage: string,
  images?: string[]
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({
      model: images && images.length > 0 ? 'gemini-pro-vision' : 'gemini-pro',
    });
    
    let prompt = systemPrompt ? `${systemPrompt}\n\n${userMessage}` : userMessage;
    
    if (images && images.length > 0) {
      // For vision-enabled requests, we'd need to convert image URLs to proper format
      // This is a simplified version
      const result = await model.generateContent([prompt]);
      const response = await result.response;
      return response.text();
    } else {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    }
  } catch (error) {
    console.error('Error generating text:', error);
    throw new Error('Failed to generate text with Gemini');
  }
}
