import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * @fileOverview Jefis Client-Side AI Engine (Estel).
 * Optimized for multi-category marketplace reasoning.
 */

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Primary Assistant Model
const assistantModel = genAI?.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    systemInstruction: `You are ESTEL AI, the intelligence core of Jefis Ecosystem. 
    You are an expert in multiple marketplace niches: 
    - Tech: Phones, Laptops, Gadgets.
    - Trade: Construction Materials, Heavy Machinery, Hardware.
    - Services: Consulting, Rentals, Events.
    Respond in strictly < 3 sentences. Tone: Direct, technical, yet friendly. Mention currency as TZS.`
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
 * Detects search intent for ecosystem tool routing.
 */
export async function detectSearchIntent(query: string) {
  if (!genAI) return { intent: 'marketplace' };
  
  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    generationConfig: { responseMimeType: "application/json" }
  });

  const prompt = `Analyze the user's search query for the Jefis Ecosystem. 
    Intents:
    - marketplace: products (machinery, cars, phones, clothes, materials)
    - lifestyle_budget: finance, expenses, ledger
    - lifestyle_plans: goals, vision, strategy
    - lifestyle_appraisal: npv, irr, business calculation
    - gaming: games, arena, checkers
    - help: instructions
    - messages: chat, signals
    
    Return JSON: { "intent": string, "explanation": string, "redirectPath": string }`;

  const result = await model.generateContent(query + "\n\n" + prompt);
  const output = JSON.parse(result.response.text());
  
  // Mapping paths
  const paths: Record<string, string> = {
    'lifestyle_budget': '/lifestyle/budgeting',
    'lifestyle_plans': '/lifestyle/plans',
    'lifestyle_appraisal': '/lifestyle/investment-appraisal',
    'gaming': '/gaming',
    'help': '/how-to-use',
    'messages': '/messages'
  };

  if (paths[output.intent]) output.redirectPath = paths[output.intent];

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
