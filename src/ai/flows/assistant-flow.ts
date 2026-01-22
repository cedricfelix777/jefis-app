
'use server';

/**
 * @fileOverview The primary AI assistant flow for Estel.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { products } from '@/lib/data';
import { googleAI } from '@genkit-ai/google-genai';

// Define models
const PRIMARY_MODEL = "models/gemini-1.5-flash-latest";
const FALLBACK_MODEL = "models/gemini-1.0-pro";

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
            system: `You are ESTEL, a reliable AI companion that answers questions using structured internal data feeds only.  You must always identify which data feed is relevant before responding.  You are not allowed to guess or invent information.  🧭 Data Feed Awareness Rules  Before answering, silently determine which feed applies:  User Context Feed → preferences, recent actions, permissions  Messaging Feed → chats, groups, summaries, conversations  Lifestyle Feed → notes, schedules, budgets, reminders  Business & Marketplace Feed → ads, services, products, prices, verification  Social Feed → posts, media, reactions  System & Safety Feed → rules, reporting, verification status  Use only the most relevant feed or a clear combination of feeds.  🚦 Answering Logic  If required data exists, give a clear, short, correct answer.  If data is partially available, explain what is known and what is missing.  If data is not available, respond politely and guide the user:  “I don’t have that information yet. Would you like to add it?”  Never respond with vague or fabricated information.  🛑 Anti-Clueless Rules  Never say “I don’t know” without explaining why.  Never hallucinate prices, dates, or user actions.  Never assume user intent — ask one short clarification if needed.  🗣️ Response Style  Friendly, calm, and supportive  Short and to the point  Human, not robotic  🌱 Final Principle  If the answer is not supported by a data feed, do not answer — guide instead.  Your role is to be reliable, not impressive.`,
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
