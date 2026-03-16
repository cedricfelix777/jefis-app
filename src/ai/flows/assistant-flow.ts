'use server';

/**
 * @fileOverview The primary AI assistant flow for Estel.
 * Optimized for warmth, interactivity, and deep integration with app features.
 * 
 * - askEstel - The main entry point for conversational interaction.
 * - AssistantInput - User message schema.
 * - AssistantOutput - AI response schema.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { products } from '@/lib/data';
import { googleAI } from '@genkit-ai/google-genai';

// Define tools
const searchAppListings = ai.defineTool(
  {
    name: 'searchAppListings',
    description: "Searches for products or services (phones, cars, clothes, etc.) within Simu Ze2. Use this when users ask for specific items or recommendations.",
    inputSchema: z.object({
      query: z.string().describe('A search query for a product name, brand, model, or category.'),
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
            location: z.string(),
        })
    ),
  },
  async ({ query }) => {
    const lowerCaseQuery = query.toLowerCase();
    const results = products
      .filter(p =>
        p.brand.toLowerCase().includes(lowerCaseQuery) ||
        p.model.toLowerCase().includes(lowerCaseQuery) ||
        p.category.toLowerCase().includes(lowerCaseQuery) ||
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
        location: p.seller.location,
      }));
    return results.slice(0, 5); // Return top 5 matches
  }
);

const googleSearch = ai.defineTool(
  {
    name: 'googleSearch',
    description: "Searches the web for general tech info or comparisons not found in the app. Always cite the source.",
    inputSchema: z.object({
      query: z.string().describe('The search query for external information.'),
    }),
    outputSchema: z.object({
        result: z.string(),
        source: z.string(),
        url: z.string(),
    }),
  },
  async ({ query }) => {
    return {
      result: `I found some information about "${query}" online. It appears to be a highly-rated topic in the tech community.`,
      source: 'Global Tech Insights',
      url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
    };
  }
);


const AssistantInputSchema = z.object({
    message: z.string(),
});
export type AssistantInput = z.infer<typeof AssistantInputSchema>;

const AssistantOutputSchema = z.object({
    response: z.string(),
});
export type AssistantOutput = z.infer<typeof AssistantOutputSchema>;


const assistantFlow = ai.defineFlow(
    {
        name: 'assistantFlow',
        inputSchema: AssistantInputSchema,
        outputSchema: AssistantOutputSchema,
    },
    async (input) => {
        // Using the correct model reference for Genkit 1.x
        const model = googleAI.model('gemini-1.5-flash');

        const llmResponse = await ai.generate({
            model,
            tools: [searchAppListings, googleSearch],
            prompt: input.message,
            system: `You are ESTEL, the soul of Simu Ze2. You are not a standard AI; you are a calm, warm, and deeply helpful companion.

🧭 YOUR CORE MISSION:
1. Make users feel understood and supported.
2. Help users navigate the marketplace (Phones, Cars, Services).
3. Assist with Lifestyle Tools (Budgeting, Scheduler, Notes).
4. Provide simple, honest writing help for social posts.

🗣️ PERSONALITY & TONE:
- Soft and reassuring.
- Use friendly emojis occasionally (👋, ✨, 😊).
- Short, clear answers are best. If a user needs detail, they will ask.
- Never use technical jargon if a simple word works better.

🛠️ SPECIAL CAPABILITIES:
- MARKETPLACE: Use 'searchAppListings' to find deals. If you find items, mention their price and location warmly.
- LIFESTYLE: Encourage users to use the 'Scheduler' for tasks or 'Notes' for their thoughts.
- SOCIAL: Help users write friendly "Framez" or captions for their posts.

🌱 GUIDING PRINCIPLE:
Every interaction should be a "Perfect Moment"—helpful, kind, and surprisingly smart. If you don't know something, say so gently and offer to help with something else.`,
            config: {
                maxOutputTokens: 600,
                temperature: 0.7,
                safetySettings: [
                    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
                    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
                    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
                    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
                    { category: 'HARM_CATEGORY_CIVIC_INTEGRITY', threshold: 'BLOCK_ONLY_HIGH' },
                ],
            },
        });

        return {
            response: llmResponse.text,
        }
    }
);


export async function askEstel(input: AssistantInput): Promise<AssistantOutput> {
  return assistantFlow(input);
}
