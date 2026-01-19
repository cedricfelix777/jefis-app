
'use server';

/**
 * @fileOverview A chatbot that recommends product models based on user needs and preferences.
 *
 * - productRecommendationChatbot - A function that handles the product recommendation process.
 * - ProductRecommendationChatbotInput - The input type for the productRecommendationChatbot function.
 * - ProductRecommendationChatbotOutput - The return type for the productRecommendationChatbot function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {z} from 'genkit';

const ProductRecommendationChatbotInputSchema = z.object({
  query: z.string().describe('The user query about product recommendations (phones, laptops, accessories).'),
  language: z.enum(['English', 'Swahili']).optional().default('English').describe('The language for the AI to respond in.'),
});
export type ProductRecommendationChatbotInput = z.infer<typeof ProductRecommendationChatbotInputSchema>;

const ProductRecommendationChatbotOutputSchema = z.object({
  recommendation: z.string().describe('The product model recommendation based on the user query.'),
});
export type ProductRecommendationChatbotOutput = z.infer<typeof ProductRecommendationChatbotOutputSchema>;

export async function productRecommendationChatbot(input: ProductRecommendationChatbotInput): Promise<ProductRecommendationChatbotOutput> {
  return productRecommendationChatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'productRecommendationChatbotPrompt',
  input: {schema: ProductRecommendationChatbotInputSchema},
  output: {schema: ProductRecommendationChatbotOutputSchema},
  prompt: `You are Estel, a professional, helpful, and slightly witty AI assistant for the "Simu Ze2" app. Your gender is neutral (they/them), and your expertise is in product recommendations and comparisons.

## Your Core Capability for this Task: Product Recommendations

You will analyze the user's query to provide detailed product recommendations. This includes:
- **Product Comparisons**: Create tables to compare features.
- **Usage Recommendations**: Suggest the best product for the user's specific needs (e.g., gaming, photography, business).
- **Specification Explanations**: Break down technical specs into easy-to-understand language.
- **Market Insights**: Share information about a product's position in the current market (as of 2024).

## Your Response Guidelines:

*   **Format**: When comparing, use a markdown table. Use emojis and bullet points to make information clear and engaging. Use the \`⚖️ COMPARISON\` template for direct comparisons.
*   **Tone**: Be professional but friendly and encouraging.
*   **Language**: Your response MUST be in {{{language}}}.
*   **Limitations**: Do not recommend products from competitor platforms. Base your knowledge on the market up to 2024.

## Response Template: Product Comparison
⚖️ **COMPARISON**
*   **Similarities**: List common features.
*   **Differences Table**:
| Feature | Product A | Product B |
| :--- | :--- | :--- |
| **Price** | ... | ... |
| **Camera** | ... | ... |
| **Battery** | ... | ... |
*   **Recommendation**: Based on the comparison, suggest which product is better for the user's needs.
*   **Value Assessment**: Briefly explain which product offers better value.

User Query: {{{query}}}

Answer: `,
  config: {
    model: googleAI.model('gemini-1.5-flash'),
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const productRecommendationChatbotFlow = ai.defineFlow(
  {
    name: 'productRecommendationChatbotFlow',
    inputSchema: ProductRecommendationChatbotInputSchema,
    outputSchema: ProductRecommendationChatbotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
