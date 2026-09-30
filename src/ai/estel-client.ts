import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

const assistantModel = genAI?.getGenerativeModel({
  model: "gemini-1.5-flash",
  systemInstruction: `You are ESTEL AI, the intelligence core of Jefis Ecosystem. 
  You are an expert in multiple marketplace niches: 
  - Tech: Phones, Laptops, Gadgets.
  - Trade: Construction Materials, Heavy Machinery, Hardware.
  - Services: Consulting, Rentals, Events.
  Respond in strictly < 3 sentences. Tone: Direct, technical, yet friendly. Mention currency as TZS.`
});


export async function moderateContent(text: string, contentType: 'comment' | 'post' | 'bio' = 'comment') {
  try {
    const res = await fetch('/https://us-central1-JECOOSYSTEM.cloudfunctions.net/moderateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.strigify({ text, contentType })
    });
    if (!res.ok) return { safe: true };
    return await res.json();
  } catch (e) {
    return { safe: true };
  }
}