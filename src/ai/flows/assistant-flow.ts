'use server';

/**
 * @fileOverview The primary AI assistant flow for ESTEL.
 * Optimized for high-performance text-based reasoning via Gemini 3.1 Flash-Lite.
 * 
 * MODEL: Gemini 3.1 Flash-Lite
 * 
 * RESTRICTIONS & CONSTRAINTS:
 * 1. RESPONSE LENGTH: Strictly capped at < 3 sentences to maintain ecosystem velocity.
 * 2. TONE NODE: Must remain direct, modern, and succinct.
 * 3. TOOL BOUNDARY: Only authorized to query the Jefis catalog via shared queryProductDatabase.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { queryProductDatabase } from '@/ai/tools/product-tools';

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
                model: googleAI.model('gemini-3.1-flash-lite'),
                tools: [queryProductDatabase],
                prompt: input.message,
                history: input.history as any,
                system: `You are ESTEL AI, the intelligence core of Jefis Digital Lifestyle Ecosystem. 
                
                CORE PROTOCOL:
                1. RESPONSE LIMIT: Do not exceed 2 sentences (strictly < 3).
                2. STYLE: Direct, modern, professional yet friendly. 
                3. CONTEXT: If you use queryProductDatabase, explicitly mention that you found items in the Jefis catalog.
                4. MODEL: Powered by Gemini 3.1 Flash-Lite for sub-second reasoning.`,
                config: {
                    temperature: 0.3,
                    maxOutputTokens: 200,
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
