
import { GoogleGenAI } from "@google/genai";
import type { Language } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const translateText = async (
  text: string,
  sourceLang: Language,
  targetLang: Language
): Promise<string> => {
  if (!text.trim()) {
    return "";
  }
  
  const model = 'gemini-2.5-flash';

  const prompt = `You are an expert translator specializing in Moroccan Darija.
Translate the following text from ${sourceLang} to ${targetLang}.
When translating to Darija, you MUST use Moroccan Darija, not Modern Standard Arabic or any other Arabic dialect.
Provide ONLY the translated text as a raw string, without any additional explanations, context, formatting, or quotation marks.

Text to translate:
"${text}"`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error translating text:", error);
    if (error instanceof Error && error.message.includes('API key not valid')) {
        throw new Error("Invalid API key. Please check your configuration.");
    }
    throw new Error("Failed to translate text. Please try again later.");
  }
};
