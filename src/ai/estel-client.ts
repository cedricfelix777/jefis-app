import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * @fileOverview Jefis Client-Side AI Engine (Estel).
 * Provides a browser-safe neural link for the Jefis Ecosystem.
 * Eliminates dependencies on server-only Genkit flows for static export compatibility.
 */

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Primary Assistant Model
const assistantModel = genAI?.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    systemInstruction: "You are ESTEL AI, the intelligence core of Jefis Ecosystem. Respond in strictly < 3 sentences. Tone: Direct, technical, yet friendly."
});

// Specialized Embedding Model for Vector Search
const embeddingModel = genAI?.getGenerativeModel({ model: "text-embedding-004" });

/**
 * Establishment of multi-turn assistant session.
 */
export async function askEstel(prompt: string, history: any[] = []) {
  if (!assistantModel) throw new Error("AI Node Offline: Missing API Key");
  
  const chat = assistantModel.startChat({
    history: history.map(h => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }]
    }))
  });

  const result = await chat.sendMessage(prompt);
  return result.response.text();
}

/**
 * Generates a friendly social bio suggestion.
 */
export async function suggestBio(userActivity: string) {
  if (!genAI) return "Exploring the Jefis ecosystem! 🌿";
  
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `Write a short (max 150 chars) professional yet friendly social bio based on this activity: "${userActivity}". Use 1 emoji. Strictly 1-2 sentences.`;
  
  const result = await model.generateContent(prompt);
  return result.response.text();
}

/**
 * Detects search intent for ecosystem tool routing.
 */
export async function detectSearchIntent(query: string) {
  if (!genAI) return { intent: 'marketplace' };
  
  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    generationConfig: { responseMimeType: "application/json" }
  });

  const prompt = `Analyze the user's search query for the Jefis Ecosystem. 
    Map the query to one of these intents:
    - marketplace: searching for items (phones, cars, etc)
    - lifestyle_budget: budgeting, money, spending, expenses
    - lifestyle_plans: goals, strategy, vision, plans
    - lifestyle_appraisal: npv, irr, calculate investment, payback
    - gaming: games, play, checkers, fun
    - help: how to use, instructions, support
    - messages: chat, contact, talking to people
    
    Return JSON: { "intent": string, "explanation": string, "redirectPath": string }`;

  const result = await model.generateContent(query + "\n\n" + prompt);
  const output = JSON.parse(result.response.text());
  
  // Mapping paths
  if (output.intent === 'lifestyle_budget') output.redirectPath = '/lifestyle/budgeting';
  if (output.intent === 'lifestyle_plans') output.redirectPath = '/lifestyle/plans';
  if (output.intent === 'lifestyle_appraisal') output.redirectPath = '/lifestyle/investment-appraisal';
  if (output.intent === 'gaming') output.redirectPath = '/gaming';
  if (output.intent === 'help') output.redirectPath = '/how-to-use';
  if (output.intent === 'messages') output.redirectPath = '/messages';

  return output;
}

/**
 * Generates a vector embedding for semantic marketplace search.
 */
export async function generateQueryEmbedding(text: string): Promise<number[]> {
  if (!embeddingModel) return Array(768).fill(0);
  
  const result = await embeddingModel.embedContent(text);
  return result.embedding.values;
}

/**
 * Analyzes content for safety.
 */
export async function moderateContent(text: string, contentType: 'comment' | 'post' | 'bio' = 'comment') {
  if (!genAI) return { isSafe: true };
  
  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    generationConfig: { responseMimeType: "application/json" }
  });

  const prompt = `Analyze this ${contentType} for safety in the Jefis Ecosystem. 
    Check for: Toxicity, Scams, Illegal activities, or Explicit content.
    Return JSON: { "isSafe": boolean, "reason": string (optional), "refinedText": string (optional) }`;

  const result = await model.generateContent(text + "\n\n" + prompt);
  return JSON.parse(result.response.text());
}
