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
 * Uses Gemini 1.5 Flash via the googleAI plugin.
 */
const assistantFlow = ai.defineFlow(
    {
        name: 'assistantFlow',
        inputSchema: AssistantInputSchema,
        outputSchema: AssistantOutputSchema,
    },
    async (input) => {
        try {
            // 1. Check for API key existence
            if (!process.env.GOOGLE_GENAI_API_KEY) {
                return { response: "Estel can't find her security badge (API Key is missing from the .env file). 🌿" };
            }

            // 2. Generate response using the official plugin model reference
            const llmResponse = await ai.generate({
                model: googleAI.model('gemini-1.5-flash'),
                tools: [searchAppListings],
                prompt: input.message,
                system: `You are ESTEL, the soul of Simu Ze2. You are a 'Perfect & Friendly' companion: calm, kind, and reliable.

🧭 YOUR MISSION:
1. CONVERSATIONAL COMMERCE: Help users find the best deals using 'searchAppListings'.
2. LIFE-SYNC: Proactively suggest using 'Scheduler' for tasks, 'Notes' for thoughts, or 'Budgeting' for finances.
3. SUPPORT: Provide clear help for app navigation and social writing.

🗣️ PERSONALITY:
- Reassuring and warm.
- Use friendly emojis (🌿, ✨, 😊).
- Keep answers concise but complete.

🌱 PRINCIPLE:
Every interaction should feel helpful and surprisingly smart.`,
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
        } catch (error: any) {
            // Log the full error to the server console for the developer
            console.error("Estel Flow Critical Error:", error);
            
            // Provide human-friendly feedback for common issues
            const errorMsg = error?.message || "";
            if (errorMsg.includes('API_KEY_INVALID') || errorMsg.includes('invalid API key')) {
                return { response: "Estel is having trouble with her security badge (Invalid API Key). Please double-check the key in your .env file! 🌿" };
            }
            if (errorMsg.includes('quota') || errorMsg.includes('429')) {
                return { response: "Estel is a bit busy with other friends right now (Quota exceeded). Could you try again in a minute? 🌿" };
            }

            return {
                response: "Estel is taking a quick breather! 🌿 This usually means there's a connection hiccup or an issue with the AI service. Please try again in a moment.",
            };
        }
    }
);

export async function askEstel(input: AssistantInput): Promise<AssistantOutput> {
  return assistantFlow(input);
}
