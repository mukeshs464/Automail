import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { Email, EmailAnalysis, EmailCategory } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeEmail = async (email: Email): Promise<EmailAnalysis> => {
  try {
    const ai = getClient();
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Subject: ${email.subject}\n\nBody: ${email.body}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, enum: Object.values(EmailCategory) },
            summary: { type: Type.STRING },
            priorityScore: { type: Type.INTEGER },
            actionRequired: { type: Type.BOOLEAN },
            suggestedAction: { type: Type.STRING },
            deadline: { type: Type.STRING, nullable: true },
            isPrecisionCritical: { type: Type.BOOLEAN },
          },
          required: ["category", "summary", "priorityScore", "actionRequired", "isPrecisionCritical"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const data = JSON.parse(text);
    
    return {
      category: data.category as EmailCategory,
      summary: data.summary,
      priorityScore: data.priorityScore,
      actionRequired: data.actionRequired,
      suggestedAction: data.suggestedAction,
      deadline: data.deadline,
      isPrecisionCritical: data.isPrecisionCritical,
    };
  } catch (error) {
    console.error("Error analyzing email:", error);
    // Fallback if AI fails
    return {
      category: EmailCategory.UNPROCESSED,
      summary: "Could not analyze content.",
      priorityScore: 0,
      actionRequired: false,
      isPrecisionCritical: false,
    };
  }
};

export const batchAnalyzeEmails = async (emails: Email[]): Promise<Map<string, EmailAnalysis>> => {
  // Process in parallel but limit concurrency if needed in a real app. 
  // For this demo, we'll do all at once as the list is short.
  const results = new Map<string, EmailAnalysis>();
  
  const promises = emails.map(async (email) => {
    const analysis = await analyzeEmail(email);
    results.set(email.id, analysis);
  });

  await Promise.all(promises);
  return results;
};
