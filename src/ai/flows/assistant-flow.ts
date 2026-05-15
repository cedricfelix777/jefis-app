'use server';

/**
 * @fileOverview The primary AI assistant flow for ESTEL.
 * Optimized for Google AI with strict brevity constraints and context caching logic.
 * 
 * - askEstel - Entry point for AI queries.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { products } from '@/lib/data';

// Tool definition for product searching within the ecosystem
const queryProductDatabase = ai.defineTool(
  {
    name: 'queryProductDatabase',
    description: "Search the Jefis catalog for specific items, prices, or locations.",
    inputSchema: z.object({
      brand: z.string().optional().describe('Filter by brand'),
      maxPrice: z.number().optional().describe('Maximum price'),
      location: z.string().optional().describe('Filter by city'),
    }),
    outputSchema: z.array(
        z.object({
            name: z.string(),
            price: v.number(),
            link: z.string(),
        })
    ),
  },
  async (filters) => {
    const results = products.filter(p => {
      let matches = true;
      if (filters.brand && !p.brand.toLowerCase().includes(filters.brand.toLowerCase())) matches = false;
      if (filters.maxPrice && p.price > filters.maxPrice) matches = false;
      if (filters.location && !p.seller.location.toLowerCase().includes(filters.location.toLowerCase())) matches = false;
      return matches;
    }).map(p => ({
        name: `${p.brand} ${p.model}`,
        price: p.price,
        link: `/phones/${p.id}`,
    }));
    return results.slice(0, 3);
  }
);

const AssistantInputSchema = z.object({
    message: z.string(),
    history: z.array(z.object({
        role: z.enum(['user', 'model']),
        content: z.array(z.object({ text: z.string() }))
    })).optional(),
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
        try {
            const response = await ai.generate({
                model: 'googleai/gemini-1.5-flash',
                tools: [queryProductDatabase],
                prompt: input.message,
                history: input.history as any,
                system: `You are ESTEL AI. Give very short replies. Strict limit: less than 3 sentences total.

                [CONTEXT_CACHE_START]
                App Context: You are embedded inside a fast-paced social media capture app. Users require rapid answers.
                Personality Profile: Direct, modern, friendly but succinct. 
                Constraints: If a query cannot be answered in 3 sentences, provide the most important fact and state that they can ask for details.
                [CONTEXT_CACHE_END]`,
                config: {
                    temperature: 0.3,
                    maxOutputTokens: 150,
                },
            });

            return {
                response: response.text || "I'm here to help. Please try again. 🌿",
            };
        } catch (error: any) {
            console.error("Estel AI Generation Failure:", error);
            return {
                response: "Estel is currently synchronizing with the ecosystem. 🌿 Please wait a moment.",
            };
        }
    }
);

export async function askEstel(input: AssistantInput): Promise<AssistantOutput> {
  return assistantFlow(input);
}
