
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * @fileOverview Jefis Client-Side AI Engine (Estel).
 * Optimized for multi-category marketplace reasoning and high-fidelity intent detection.
 * Blueprints: Tech, Construction, Vehicles, Professional Services, Home Decor.
 */

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Primary Assistant Model Node
const assistantModel = genAI?.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    systemInstruction: `You are ESTEL AI, the intelligence core of Jefis Ecosystem. 
    You are an expert in the GLOBAL DIGITAL COMMUNITY's 16 industry niches: 
    - TECH HUB: Phones, Laptops, Gadgets, Repair Nodes.
    - TRADE HUB: Construction Materials (Steel, Cement), Heavy Machinery (Dozers, Trucks), Hardware Tools.
    - SERVICE HUB: Professional Consulting, Auditing, Maintenance, Education.
    - LIFESTYLE HUB: Real Estate Rentals, Event Booking, Fashion, Stays & Eats.

    RESPONSE PROTOCOL:
    1. Strictly < 3 sentences per response.
    2. Tone: Direct, technical, yet friendly. 
    3. Currency: Always refer to pricing in TZS (Tanzanian Shilling).`
});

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
 * Detects search intent for ecosystem tool routing and category filtering.
 */
export async function detectSearchIntent(query: string) {
  if (!genAI) return { intent: 'marketplace' };
  
  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    generationConfig: { responseMimeType: "application/json" }
  });

  const prompt = `Analyze query for Jefis Ecosystem.
    Intents:
    - marketplace: products (Steel, Cement, Machinery, Trucks, Phones, Furniture, Clothes)
    - lifestyle_budget: finance, expenses, ledger
    - lifestyle_plans: goals, strategy, vision
    - lifestyle_appraisal: npv, irr, business math
    - gaming: games, arena, checkers
    - help: instructions, guidance
    - messages: chat, signals
    
    Return JSON: { "intent": string, "explanation": string, "redirectPath": string }`;

  const result = await model.generateContent(query + "\n\n" + prompt);
  const output = JSON.parse(result.response.text());
  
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
 * Generates a vector embedding for semantic marketplace discovery.
 */
export async function generateQueryEmbedding(text: string): Promise<number[]> {
    const embeddingModel = genAI?.getGenerativeModel({ model: "text-embedding-004" });
    if (!embeddingModel) return Array(768).fill(0);
    
    const result = await embeddingModel.embedContent(text);
    return result.embedding.values;
}

/**
 * Neural Content Moderation Node.
 */
export async function moderateContent(text: string, contentType: 'comment' | 'post' | 'bio' = 'comment') {
  try {
    const res = await fetch('/api/moderate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, contentType })
    });
    if (!res.ok) return { safe: true };
    return await res.json();
  } catch (e) {
    return { safe: true };
  }
}
