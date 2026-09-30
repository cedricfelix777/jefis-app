
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * @fileOverview High-Fidelity ESTEL AI Client Node.
 * Hardened for Static Export: Executes reasoning pulses directly from the browser node.
 * MODEL: Gemini 1.5 Flash (Client-side sync)
 */

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

/**
 * Establishment of the primary reasoning pulse.
 * Capped at < 3 sentences. Direct and technical tone.
 */
export async function askEstel(prompt: string, history: any[] = []) {
  if (!genAI) {
    return "Ecosystem Intelligence Node is currently offline. Please establish API Key coordinates. 🌿";
  }

  try {
    const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        systemInstruction: "You are ESTEL AI, the intelligence core of Jefis Ecosystem. Be direct. Response ceiling: Strictly < 3 sentences. Refer to currency as TZS. You are an expert across 16 niches: Vehicles, Machinery, Building Materials, Professional Services, Real Estate, Fashion, etc."
    });

    const chat = model.startChat({
      history: (history || []).map(m => ({
          role: m.role === 'bot' ? 'model' : 'user',
          parts: [{ text: m.text }]
      })),
    });

    const result = await chat.sendMessage(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Estel Pulse Error:", error);
    return "Transmission interrupted. Please check your signal strength. 🌿";
  }
}

/**
 * Analyzes search queries to detect intent and provide strategic redirects.
 */
export async function detectSearchIntent(query: string) {
  if (!genAI) return { intent: 'marketplace', redirectPath: null };

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Analyze this search query for the Jefis Ecosystem: "${query}". 
    Identify if the user wants: marketplace, budget, scheduler, plans, appraisal, or help.
    Return JSON format: { "intent": "string", "redirectPath": "string | null", "explanation": "string" }`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{.*\}/s);
    if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.intent === 'budget') parsed.redirectPath = '/lifestyle/budgeting/';
        if (parsed.intent === 'plans') parsed.redirectPath = '/lifestyle/plans/';
        if (parsed.intent === 'appraisal') parsed.redirectPath = '/lifestyle/investment-appraisal/';
        return parsed;
    }
    return { intent: 'marketplace', redirectPath: null };
  } catch (e) {
    return { intent: 'marketplace', redirectPath: null };
  }
}

/**
 * Generates semantic embeddings for marketplace vector search.
 */
export async function generateQueryEmbedding(text: string) {
  if (!genAI) return [];
  try {
    const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
    const result = await model.embedContent(text);
    return result.embedding.values;
  } catch (e) {
    return [];
  }
}

/**
 * Automated safety audit node for community content.
 */
export async function moderateContent(text: string, contentType: 'comment' | 'post' | 'bio' = 'comment') {
  if (!genAI) return { isSafe: true };
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Audit this ${contentType} for toxicity or scams: "${text}". 
    Return JSON: { "isSafe": boolean, "reason": "string | null", "refinedText": "string | null" }`;

    const result = await model.generateContent(prompt);
    const resText = result.response.text();
    const jsonMatch = resText.match(/\{.*\}/s);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { isSafe: true };
  } catch (e) {
    return { isSafe: true };
  }
}
