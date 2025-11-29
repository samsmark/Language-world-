import { GoogleGenAI } from "@google/genai";
import { Language } from "../types";

export const generateIcebreaker = async (
  targetLanguage: Language, 
  userInterests: string[], 
  partnerInterests: string[]
): Promise<string> => {
  try {
    // @ts-ignore
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      Generate a single, fun, and engaging conversation starter (icebreaker) 
      in ${targetLanguage} (with English translation in parentheses).
      The user likes: ${userInterests.join(', ')}.
      The partner likes: ${partnerInterests.join(', ')}.
      Make it relevant to their shared interests if any, or just a general fun question.
      Keep it short.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "How are you today? (Default fallback)";
  } catch (error) {
    console.error("Error generating icebreaker:", error);
    return "What is your favorite hobby? (Que es tu pasatiempo favorito?)";
  }
};
