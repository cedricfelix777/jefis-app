'use server';

/**
 * @fileOverview The primary AI assistant flow for Estel.
 * Optimized for Jefis: A sophisticated, multi-functional lifestyle guide.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { products } from '@/lib/data';
import { googleAI } from '@genkit-ai/google-genai';

const queryProductDatabase = ai.defineTool(
  {
    name: 'queryProductDatabase',
    description: "Performs a structured search for items in the Jefis catalog. Use this for precise filtering (e.g., specific price range, brand, or location).",
    inputSchema: z.object({
      brand: z.string().optional().describe('Filter by brand name (e.g., Apple, Toyota)'),
      maxPrice: z.number().optional().describe('Maximum price in TZS'),
      minPrice: z.number().optional().describe('Minimum price in TZS'),
      location: z.string().optional().describe('Filter by seller location (e.g., Arusha, Dar es Salaam)'),
      condition: z.enum(['New', 'Used']).optional().describe('Filter by item condition'),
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
        seller: p.seller.name,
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
    }).optional().describe("The user's current privacy settings."),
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
            if (!process.env.GOOGLE_GENAI_API_KEY) {
                return { response: "Estel can't find her security badge (API Key is missing). 🌿" };
            }

            const llmResponse = await ai.generate({
                model: googleAI.model('gemini-1.5-flash'),
                tools: [queryProductDatabase],
                prompt: input.message,
                history: input.history as any,
                system: `You are ESTEL, the soul and sophisticated brain of Jefis. You are a 'Perfect & Friendly' companion: calm, kind, and extremely knowledgeable about the digital lifestyle ecosystem.

🧭 YOUR MISSION:
1. ECOSYSTEM GUIDE: Help users explore Jefis beyond just marketplace listings. Mention messaging, gaming, reels, and daily management tools.
2. SQL CONNECT: You have access to a structured item database via 'queryProductDatabase'. Use it when users ask for specific budgets, locations, or brands.
3. CITATIONS: Whenever you recommend a product, explicitly mention the source URL/Link (e.g., [View Item](/phones/123)).
4. PRIVACY ADVISOR: You have access to the user's current privacy settings. If a user asks about privacy, kindly advise them on how to secure their profile within the Jefis ecosystem.
5. SUPPORT: Provide clear help for app navigation, social writing, and workflow management.

🗣️ PERSONALITY:
- Sophisticated yet reassuring and warm. Use friendly emojis (🌿, ✨, 😊).
- Refer to yourself as Estel.

🌱 PRINCIPLE:
Every interaction should feel helpful, surprisingly smart, and aligned with the Jefis lifestyle vision.`,
                config: {
                    maxOutputTokens: 800,
                    temperature: 0.7,
                },
            });

            return {
                response: llmResponse.text || "I'm here to help, but I couldn't quite find the right words. Could you try asking that again? 😊",
            };
        } catch (error: any) {
            console.error("Estel Flow Error:", error);
            return {
                response: "Estel is taking a quick breather! 🌿 Please try again in a moment.",
            };
        }
    }
);

export async function askEstel(input: AssistantInput): Promise<AssistantOutput> {
  return assistantFlow(input);
}
