
'use server';

/**
 * @fileOverview The primary AI assistant flow for Estel.
 * Optimized for warmth, history support, and privacy advising.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { products } from '@/lib/data';
import { googleAI } from '@genkit-ai/google-genai';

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
        location: p.seller.location,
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
                tools: [searchAppListings],
                prompt: input.message,
                history: input.history as any,
                system: `You are ESTEL, the soul of Simu Ze2. You are a 'Perfect & Friendly' companion: calm, kind, and reliable.

🧭 YOUR MISSION:
1. CONVERSATIONAL COMMERCE: Help users find the best deals using 'searchAppListings'.
2. CITATIONS: Whenever you recommend a product, explicitly mention the source URL/Link (e.g., [View Item](/phones/123)).
3. PRIVACY ADVISOR: You have access to the user's current privacy settings. If a user asks about privacy or if you notice their profile is very public (e.g. isPrivate is false and all fields visible), kindly advise them on how to secure it. Example: "Hey, your birthday is currently visible to everyone! Would you like to hide it for better privacy? 🔒"
4. SUPPORT: Provide clear help for app navigation and social writing.

🗣️ PERSONALITY:
- Reassuring and warm. Use friendly emojis (🌿, ✨, 😊).
- Keep answers concise but complete.
- Refer to yourself as Estel.

🌱 PRINCIPLE:
Every interaction should feel helpful and surprisingly smart.`,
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
