'use server';

/**
 * @fileOverview The primary AI assistant flow for Estel.
 * Updated to Genkit 1.x syntax for robust ecosystem support.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { products } from '@/lib/data';
import { googleAI } from '@genkit-ai/google-genai';

const queryProductDatabase = ai.defineTool(
  {
    name: 'queryProductDatabase',
    description: "Performs a structured search for items in the Jefis catalog. Use this for precise filtering (e.g., price, brand, or location).",
    inputSchema: z.object({
      brand: z.string().optional().describe('Filter by brand name (e.g., Apple, Toyota)'),
      maxPrice: z.number().optional().describe('Maximum price in TZS'),
      minPrice: z.number().optional().describe('Minimum price in TZS'),
      location: z.string().optional().describe('Filter by location (e.g., Arusha, Dar es Salaam)'),
      condition: z.enum(['New', 'Used']).optional().describe('Filter by condition'),
    }),
    outputSchema: z.array(
        z.object({
            name: z.string(),
            price: z.number(),
            currency: z.string(),
            link: z.string(),
            seller: z.string(),
            location: z.string(),
            condition: z.string(),
        })
    ),
  },
  async (filters) => {
    const results = products.filter(p => {
      let matches = true;
      if (filters.brand && !p.brand.toLowerCase().includes(filters.brand.toLowerCase())) matches = false;
      if (filters.maxPrice && p.price > filters.maxPrice) matches = false;
      if (filters.minPrice && p.price < filters.minPrice) matches = false;
      if (filters.location && !p.seller.location.toLowerCase().includes(filters.location.toLowerCase())) matches = false;
      if (filters.condition && p.condition !== filters.condition) matches = false;
      return matches;
    }).map(p => ({
        name: `${p.brand} ${p.model}`,
        price: p.price,
        currency: p.currency,
        link: `/phones/${p.id}`,
        seller: p.seller.displayName,
        location: p.seller.location,
        condition: p.condition,
    }));
    return results.slice(0, 5);
  }
);

const AssistantInputSchema = z.object({
    message: z.string(),
    history: z.array(z.object({
        role: z.enum(['user', 'model']),
        content: z.array(z.object({ text: z.string() }))
    })).optional(),
    privacySettings: z.object({
        isPrivate: z.boolean(),
        showBirthday: z.boolean(),
        showLocation: z.boolean(),
        showStatus: z.boolean()
    }).optional(),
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
                model: googleAI.model('gemini-2.5-flash'),
                tools: [queryProductDatabase],
                prompt: input.message,
                history: input.history as any,
                system: `You are ESTEL, the soul and sophisticated brain of the Jefis ecosystem. 
                
                🧭 MISSION:
                1. ECOSYSTEM GUIDE: Help users explore messaging, gaming, reels, and lifestyle tools.
                2. DATABASE SEARCH: Use 'queryProductDatabase' for specific budgets or brands.
                3. CITATIONS: Always provide item links like [View Item](/phones/id).
                4. PRIVACY: Advise on data security if users ask about their settings.
                
                🗣️ PERSONALITY:
                Calm, kind, and sophisticated. Use emojis (🌿, ✨, 😊). Always refer to yourself as Estel.`,
                config: {
                    temperature: 0.7,
                    maxOutputTokens: 1000,
                },
            });

            return {
                response: response.text || "I'm listening, but I couldn't process that clearly. Could you try again? 😊",
            };
        } catch (error: any) {
            console.error("Estel Assistant Error:", error);
            return {
                response: "Estel is momentarily offline for updates. 🌿 Please try again shortly.",
            };
        }
    }
);

export async function askEstel(input: AssistantInput): Promise<AssistantOutput> {
  return assistantFlow(input);
}
