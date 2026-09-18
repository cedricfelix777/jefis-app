// 'use server' disabled for static export

/**
 * @fileOverview Hardened ESTEL AI Assistant Flow.
 * refactor: Enforced strict maxOutputTokens ceiling to minimize Gemini API billing.
 * MODEL: Gemini 3.1 Flash-Lite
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
                system: `You are ESTEL AI, the intelligence core of Jefis Ecosystem. 
                
                COST PROTOCOL:
                1. RESPONSE CEILING: Strictly < 3 sentences.
                2. STYLE: Direct, technical, yet friendly. 
                3. MODEL: Powered by Gemini 3.1 Flash-Lite for cost efficiency.`,
                config: {
                    temperature: 0.3,
                    // COST OPTIMIZATION: Hard cap on output tokens (approx. 200 words)
                    maxOutputTokens: 250, 
                },
            });

            return {
                response: response.text || "Synchronizing signal... Please try again. 🌿",
            };
        } catch (error: any) {
            console.error("Estel Generation Node Failure:", error);
            return {
                response: "Estel is currently busy managing the global ecosystem. 🌿 Check back in a moment.",
            };
        }
    }
);

export async function askEstel(input: AssistantInput): Promise<AssistantOutput> {
  return assistantFlow(input);
}
