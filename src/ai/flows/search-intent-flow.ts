// disabled for static export

/**
 * @fileOverview AI Search Intent Detection.
 * Determines if a user's search query should redirect to a specific tool
 * or continue as a marketplace search.
 */

import { ai, embeddingModel } from '@/ai/genkit';
import { z } from 'genkit';

const IntentSchema = z.object({
  intent: z.enum(['marketplace', 'lifestyle_budget', 'lifestyle_plans', 'lifestyle_appraisal', 'gaming', 'help', 'messages']),
  explanation: z.string(),
  redirectPath: z.string().optional(),
  refinedQuery: z.string().optional(),
});

export type SearchIntentOutput = z.infer<typeof IntentSchema>;

export async function detectSearchIntent(query: string): Promise<SearchIntentOutput> {
  const response = await ai.generate({
    model: 'googleai/gemini-3.1-flash-lite',
    system: `Analyze the user's search query for the Jefis Ecosystem. 
    Map the query to one of these intents:
    - marketplace: searching for items (phones, cars, etc)
    - lifestyle_budget: budgeting, money, spending, expenses
    - lifestyle_plans: goals, strategy, vision, plans
    - lifestyle_appraisal: npv, irr, calculate investment, payback
    - gaming: games, play, checkers, logo crush, fun
    - help: how to use, instructions, support
    - messages: chat, contact, talking to people
    
    Return the redirectPath for specific tool intents.`,
    prompt: query,
    output: { schema: IntentSchema }
  });

  const output = response.output!;
  
  // Mapping logic
  if (output.intent === 'lifestyle_budget') output.redirectPath = '/lifestyle/budgeting';
  if (output.intent === 'lifestyle_plans') output.redirectPath = '/lifestyle/plans';
  if (output.intent === 'lifestyle_appraisal') output.redirectPath = '/lifestyle/investment-appraisal';
  if (output.intent === 'gaming') output.redirectPath = '/gaming';
  if (output.intent === 'help') output.redirectPath = '/how-to-use';
  if (output.intent === 'messages') output.redirectPath = '/messages';

  return output;
}

/**
 * Generates a vector embedding for a string.
 */
export async function generateQueryEmbedding(text: string): Promise<number[]> {
  const embedding = await ai.embed({
    embedder: embeddingModel,
    content: text,
  });
  return Array.isArray(embedding) ? embedding.map((e: any) => typeof e === "object" ? e.embedding : e) : embedding;
}
