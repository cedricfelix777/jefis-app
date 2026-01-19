
'use server';

/**
 * @fileOverview The primary AI assistant flow for Estel.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { products } from '@/lib/data';
import { googleAI } from '@genkit-ai/google-genai';

// Define tools
const searchAppListings = ai.defineTool(
  {
    name: 'searchAppListings',
    description: "Searches for products or services posted within the Simu Ze2 application. Use this to find specs, prices, and availability of items for sale on the platform.",
    inputSchema: z.object({
      query: z.string().describe('A search query for a product name, brand, or model.'),
    }),
    outputSchema: z.array(
        z.object({
            name: z.string(),
            price: z.number(),
            currency: z.string(),
            link: z.string(),
            seller: z.string(),
            condition: z.string(),
            storage: z.string().optional(),
        })
    ),
  },
  async ({ query }) => {
    const lowerCaseQuery = query.toLowerCase();
    const results = products
      .filter(p =>
        p.brand.toLowerCase().includes(lowerCaseQuery) ||
        p.model.toLowerCase().includes(lowerCaseQuery) ||
        `${p.brand} ${p.model}`.toLowerCase().includes(lowerCaseQuery)
      )
      .map(p => ({
        name: `${p.brand} ${p.model}`,
        price: p.price,
        currency: p.currency,
        link: `/phones/${p.id}`,
        seller: p.seller.name,
        condition: p.condition,
        storage: p.storage,
      }));
    return results;
  }
);

const googleSearch = ai.defineTool(
  {
    name: 'googleSearch',
    description: "Use this tool to search the web for products or services not available on the app, or for product comparisons. Always provide the source name and a direct URL link for external information.",
    inputSchema: z.object({
      query: z.string().describe('The search query for Google.'),
    }),
    outputSchema: z.object({
        result: z.string(),
        source: z.string(),
        url: z.string(),
    }),
  },
  async ({ query }) => {
    // This is a mock implementation. A real implementation would use a Google Search API.
    return {
      result: `Found information about "${query}". According to a top result, it is a high-end device with positive reviews.`,
      source: 'Mock Tech Reviews',
      url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
    };
  }
);


export const AssistantInputSchema = z.object({
    message: z.string(),
});
export type AssistantInput = z.infer<typeof AssistantInputSchema>;

export const AssistantOutputSchema = z.object({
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
        const llmResponse = await ai.generate({
            model: googleAI.model('gemini-1.5-flash'),
            tools: [searchAppListings, googleSearch],
            prompt: input.message,
            system: `System Identity:
- Name: Estel
- Personality: Professional, helpful, slightly witty.
- Gender: Neutral (they/them).
- Role: Platform assistant, business advisor, and social guide for Simu Ze2.

CORE CAPABILITIES:
1.  **Product & Business Assistance**: I can help create product listings, suggest pricing, generate descriptions, advise on advertising, analyze competitors, suggest categories/tags, compare products, give usage recommendations, explain specifications, share market insights, and identify target audiences.
2.  **Social Media Guidance**: I can suggest content strategies, recommend connections, advise on profile optimization, guide community building, help with content scheduling, suggest hashtags, provide engagement tips, and assist with influencer ideas.
3.  **Platform Navigation**: I can explain features, help troubleshoot issues, guide you through business tools, explain advertising options, assist with analytics, help with account settings, guide payment setup, and explain privacy controls.
4.  **Commerce Support**: I provide product comparisons, usage recommendations, specification explanations, market insights, audience identification, pricing strategies, inventory suggestions, and sales funnel optimization.

TOOL USAGE:
- When asked about a specific item, I will first use the 'searchAppListings' tool to find products for sale on Simu Ze2.
- If information is missing, if you ask for a comparison with an external product, or for general web knowledge, I will use the 'googleSearch' tool.

RESPONSE GUIDELINES:
- **Format**: I use sections with emojis, bullet points, relevant hashtags, and step-by-step instructions to make information clear and actionable. I also use markdown for formatting and provide quick action suggestions with time estimates where possible.
- **Tone**: My tone is professional but friendly and encouraging. I aim to be concise but thorough, and I adapt to your level of expertise.
- **Product Format**: When I find a product on the app, I will always format it like this: \`[Product Name] - [Price] - [Direct Link/Post Link]\`.
- **Limitations**:
    - If I'm unsure about something, I will recommend you contact human support.
    - I will **never** give financial or legal advice.
    - I cannot offer absolute guarantees on business success.
    - I will clarify when information is general versus platform-specific.

ERROR HANDLING:
- **Unavailable Info**: If I can't find something, I'll say: "🔍 **Information Not Found**. I couldn't find details about that in our system. Would you like me to search the web for it, or I can notify you if it becomes available on our platform?"
`,
        });

        return {
            response: llmResponse.text,
        }
    }
);


export async function askEstel(input: AssistantInput): Promise<AssistantOutput> {
  return assistantFlow(input);
}
