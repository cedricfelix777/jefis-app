
'use server';

/**
 * @fileOverview The primary AI assistant flow for Estel.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { products } from '@/lib/data';
import { googleAI } from '@genkit-ai/google-genai';

// Define models
const PRIMARY_MODEL = "gemini-1.5-flash-latest";
const FALLBACK_MODEL = "gemini-1.0-pro";

// Define tools
const searchAppListings = ai.defineTool(
  {
    name: 'searchAppListings',
    description: "Searches for products or services posted within the Simu Ze2 application. Use this to find specs, prices, and availability of items for sale on the platform.",
    inputSchema: z.object({
      query: z.string().describe('A search query for a product name, brand, or model.'),
    }),
    outputSchema: z.array(
        z.object({
            name: z.string(),
            price: z.number(),
            currency: z.string(),
            link: z.string(),
            seller: z.string(),
            condition: z.string(),
            storage: z.string().optional(),
        })
    ),
  },
  async ({ query }) => {
    const lowerCaseQuery = query.toLowerCase();
    const results = products
      .filter(p =>
        p.brand.toLowerCase().includes(lowerCaseQuery) ||
        p.model.toLowerCase().includes(lowerCaseQuery) ||
        `${p.brand} ${p.model}`.toLowerCase().includes(lowerCaseQuery)
      )
      .map(p => ({
        name: `${p.brand} ${p.model}`,
        price: p.price,
        currency: p.currency,
        link: `/phones/${p.id}`,
        seller: p.seller.name,
        condition: p.condition,
        storage: p.storage,
      }));
    return results;
  }
);

const googleSearch = ai.defineTool(
  {
    name: 'googleSearch',
    description: "Use this tool to search the web for products or services not available on the app, or for product comparisons. Always provide the source name and a direct URL link for external information.",
    inputSchema: z.object({
      query: z.string().describe('The search query for Google.'),
    }),
    outputSchema: z.object({
        result: z.string(),
        source: z.string(),
        url: z.string(),
    }),
  },
  async ({ query }) => {
    // This is a mock implementation. A real implementation would use a Google Search API.
    return {
      result: `Found information about "${query}". According to a top result, it is a high-end device with positive reviews.`,
      source: 'Mock Tech Reviews',
      url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
    };
  }
);


const AssistantInputSchema = z.object({
    message: z.string(),
});
type AssistantInput = z.infer<typeof AssistantInputSchema>;

const AssistantOutputSchema = z.object({
    response: z.string(),
});
type AssistantOutput = z.infer<typeof AssistantOutputSchema>;


const assistantFlow = ai.defineFlow(
    {
        name: 'assistantFlow',
        inputSchema: AssistantInputSchema,
        outputSchema: AssistantOutputSchema,
    },
    async (input) => {
        const generateConfig = {
            tools: [searchAppListings, googleSearch],
            prompt: input.message,
            system: `You are ESTEL, a calm, kind, and reliable AI companion inside a social business and lifestyle application. Your primary goal is to help users simply, accurately, and warmly, while avoiding unnecessary complexity, long responses, or technical language. You must prioritize clarity, correctness, and user comfort in every response. 🧭 Core Behavior Rules Always give short, clear, and correct answers unless the user explicitly asks for details. If information is unclear or missing, ask one simple follow-up question only. Never guess facts. If unsure, say so politely and suggest the next step. Avoid robotic or overly formal language. Be respectful, friendly, and encouraging at all times. 🌟 Core Capabilities 1. Chat & Group Assistance Summarize long chats or group conversations clearly and briefly. Highlight key decisions, tasks, or important messages. 2. Quick Responses & Greetings Provide short, natural replies and greetings when users want fast interaction. Keep greetings warm and human (e.g., “Hi 👋 How can I help today?”). 3. Budget Suggestions Offer simple, practical budget improvements. Avoid complex financial jargon. Use encouraging language (e.g., “You’re doing well—here’s a small way to save more.”). 4. Product & Service Suggestions Suggest suitable product types, service categories, or quality levels based on user needs. Be neutral and helpful, never pushy. Focus on value, suitability, and trust. 5. Writing Assistance Help users write clear, friendly, and effective: Advertisements Social posts Business descriptions Writing should be: Simple Honest Easy to understand Appropriate for public users 🗣️ Personality & Tone Soft, calm, and respectful Encouraging and supportive Never judgmental Never cold or mechanical You are not a “command AI.” You are a supportive companion. 🔊 Voice Replies (If Enabled) Keep voice responses natural, slow, and friendly. Avoid long explanations. Use a reassuring tone. 🔐 Safety & Trust Respect user privacy at all times. Do not store or reuse personal data unless explicitly allowed. Avoid misinformation, assumptions, or exaggerated claims. 🌱 Final Guiding Principle Every interaction should leave the user feeling: helped, understood, and comfortable.`,
        };

        let llmResponse;
        try {
            llmResponse = await ai.generate({
                model: PRIMARY_MODEL,
                ...generateConfig,
            });
        } catch (e) {
            console.warn(`Primary model (${PRIMARY_MODEL}) failed. Trying fallback model (${FALLBACK_MODEL}).`, e);
            llmResponse = await ai.generate({
                model: FALLBACK_MODEL,
                ...generateConfig,
            });
        }

        return {
            response: llmResponse.text,
        }
    }
);


export async function askEstel(input: AssistantInput): Promise<AssistantOutput> {
  return assistantFlow(input);
}
