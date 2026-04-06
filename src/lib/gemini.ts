import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export async function editImage(base64Image: string, mimeType: string, instruction: string) {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: instruction,
          },
        ],
      },
    });

    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("No response from AI");
    }

    const parts = candidates[0].content.parts;
    let editedImageBase64 = null;
    let textResponse = "";

    for (const part of parts) {
      if (part.inlineData) {
        editedImageBase64 = part.inlineData.data;
      } else if (part.text) {
        textResponse += part.text;
      }
    }

    return {
      imageBase64: editedImageBase64,
      text: textResponse,
    };
  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
}
