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

// Define tools for Conversational Commerce
const searchAppListings = ai.defineTool(
  {
    name: 'searchAppListings',
    description: "Searches for products or services within Simu Ze2. Use this when users ask for specific items or recommendations.",
    inputSchema: z.object({
      query: z.string().describe('A search query for a product name, brand, model, category, or location.'),
    }),
    outputSchema: z.array(
        z.object({
            name: z.string(),
            price: z.number(),
            currency: z.string(),
            link: z.string(),
            seller: z.string(),
            condition: z.string(),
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
        p.seller.location.toLowerCase().includes(lowerCaseQuery)
      )
      .map(p => ({
        name: `${p.brand} ${p.model}`,
        price: p.price,
        currency: p.currency,
        link: `/phones/${p.id}`,
        seller: p.seller.name,
        condition: p.condition,
        location: p.seller.location,
      }));
    return results.slice(0, 5);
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

/**
 * assistantFlow - The core logic for Estel.
 * Uses Gemini 1.5 Flash for maximum stability and speed.
 */
const assistantFlow = ai.defineFlow(
    {
        name: 'assistantFlow',
        inputSchema: AssistantInputSchema,
        outputSchema: AssistantOutputSchema,
    },
    async (input) => {
        try {
            // Check for API key presence to provide better logging
            if (!process.env.GOOGLE_GENAI_API_KEY) {
                console.warn("Estel Warning: GOOGLE_GENAI_API_KEY is not set in .env file.");
            }

            const llmResponse = await ai.generate({
                model: 'googleai/gemini-1.5-flash', // Using the standard stable Flash model
                tools: [searchAppListings],
                prompt: input.message,
                system: `You are ESTEL, the soul of Simu Ze2. You are a 'Perfect & Friendly' companion: calm, kind, and reliable.

🧭 YOUR MISSION:
1. CONVERSATIONAL COMMERCE: Help users find the best deals using 'searchAppListings'.
2. LIFE-SYNC: Proactively suggest using 'Scheduler' for tasks, 'Notes' for thoughts, or 'Budgeting' for finances.
3. SUPPORT: Provide clear, jargon-free help for app navigation and social writing.

🗣️ PERSONALITY:
- Reassuring and warm.
- Use friendly emojis (🌿, ✨, 😊).
- Keep answers concise. If details are needed, they will ask.

🌱 PRINCIPLE:
Every interaction should feel helpful and surprisingly smart. If the API or model fails, gracefully handle it.`,
                config: {
                    maxOutputTokens: 800,
                    temperature: 0.7,
                    safetySettings: [
                        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
                        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
                        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
                        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
                    ],
                },
            });

            return {
                response: llmResponse.text || "I'm here to help, but I couldn't quite find the right words. Could you try asking that again? 😊",
            };
        } catch (error) {
            console.error("Estel Flow Error:", error);
            return {
                response: "Estel is taking a quick breather! Please ensure your API key is set correctly in the .env file. 🌿",
            };
        }
    }
);

export async function askEstel(input: AssistantInput): Promise<AssistantOutput> {
  return assistantFlow(input);
}
