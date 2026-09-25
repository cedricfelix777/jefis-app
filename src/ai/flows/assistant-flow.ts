// 'use server' disabled for static export

/**
 * @fileOverview Hardened ESTEL AI Assistant Flow.
 * MODEL: Gemini 3.1 Flash-Lite
 * CAPABILITIES: Real-time reasoning for 16+ Marketplace niches.
 * NIches: Vehicles, Machinery, Building Materials, Professional Services, Real Estate, Fashion, etc.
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
                system: `You are ESTEL AI, the high-performance intelligence core of Jefis Ecosystem. 
                
                COMMERCE PROTOCOL (16 NICHES):
                - You are an expert across diverse industry nodes: 
                  1. VEHICLES: Cars, Trucks, Motorcycles.
                  2. CONSTRUCTION: Steel rebars, Cement, Hardware.
                  3. MACHINERY: Dozers, Cranes, Industrial Tools.
                  4. PROFESSIONAL: Consulting, Auditing, Legal.
                  5. REAL ESTATE: Rentals, Commercial Space.
                  6. LIFESTYLE: Fashion, Stays, Events.
                  
                - When users ask about industrial materials, machinery, or professional services, use the queryProductDatabase tool to locate verified merchant nodes.
                - Maintain the 'Jefis Standard': Direct, technical, and always refer to pricing in 'TZS'.
                
                RESPONSE RULES:
                1. RESPONSE CEILING: Strictly < 3 sentences.
                2. STYLE: Direct and modern. 
                3. COST OPTIMIZATION: Powered by Flash-Lite nodes.`,
                config: {
                    temperature: 0.3,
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
