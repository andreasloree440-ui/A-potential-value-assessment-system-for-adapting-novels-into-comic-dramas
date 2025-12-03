import { GoogleGenAI, Type } from "@google/genai";
import { EVALUATION_SYSTEM_PROMPT } from "../constants";
import { EvaluationResult } from "../types";

const apiKey = process.env.API_KEY;

// Helper to sanitize JSON string if model adds backticks
const cleanJsonString = (str: string): string => {
  return str.replace(/^```json\s*/, '').replace(/\s*```$/, '');
};

export const analyzeNovel = async (novelText: string): Promise<EvaluationResult> => {
  if (!apiKey) throw new Error("API Key not found");
  
  const ai = new GoogleGenAI({ apiKey });
  
  // We use the JSON schema feature for strict output
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
        { role: 'user', parts: [{ text: EVALUATION_SYSTEM_PROMPT }] },
        { role: 'user', parts: [{ text: `Here is the novel text/synopsis to evaluate:\n\n${novelText}` }] }
    ],
    config: {
      responseMimeType: 'application/json',
      thinkingConfig: { thinkingBudget: 0 } // Disable thinking for faster analysis response
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");

  try {
    const parsed = JSON.parse(cleanJsonString(text));
    return parsed as EvaluationResult;
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("Failed to parse analysis results.");
  }
};

export const generateSceneImage = async (prompt: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key not found");
  
  const ai = new GoogleGenAI({ apiKey });

  // Using gemini-2.5-flash-image for standard speed/quality balance as per guidelines for general tasks
  // For higher quality, we would use 'gemini-3-pro-image-preview' but that might require user-selected keys in some contexts.
  // We will stick to the robust flash-image for this demo.
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
        parts: [{ text: prompt }]
    },
    config: {
        // Nano banana models don't support responseMimeType
    }
  });

  // Extract image
  // The output response may contain both image and text parts; you must iterate through all parts to find the image part.
  const parts = response.candidates?.[0]?.content?.parts;
  if (!parts) throw new Error("No image generated");

  for (const part of parts) {
      if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
      }
  }

  throw new Error("No image data found in response");
};
