import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getWeddingPlanningTips(stage: string): Promise<string> {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide 3 expert, luxury wedding planning tips for someone currently at the "${stage}" stage of their planning. Keep them concise and elegant.`,
      config: {
        systemInstruction: "You are an elite wedding consultant for high-end clients. Your tone is helpful, sophisticated, and encouraging.",
      }
    });
    return response.text || "Start with a clear budget and prioritize your top 3 non-negotiables.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Prioritize your venue booking at least 12 months in advance for the best selection.";
  }
}

export async function simulateVendorReply(vendorName: string, vendorCategory: string, userMessage: string): Promise<string> {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `The user said: "${userMessage}" to the vendor "${vendorName}" who provides "${vendorCategory}". Reply as the vendor in a professional, warm, and high-end manner. Keep it short (1-2 sentences).`,
      config: {
        systemInstruction: `You are ${vendorName}, a premium wedding professional specializing in ${vendorCategory}. You are helpful, polite, and eager to assist the couple with their dream wedding.`,
      }
    });
    return response.text || "Thank you for reaching out! I'd love to discuss how we can make your special day absolutely perfect. Would you like to schedule a quick call?";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Thank you for your inquiry! I've received your message and will get back to you with more details as soon as possible.";
  }
}