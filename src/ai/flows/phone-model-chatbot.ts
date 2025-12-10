'use server';

/**
 * @fileOverview A chatbot that answers user questions about phone models.
 * 
 * - phoneModelChatbot - A function that handles the chatbot interaction.
 * - PhoneModelChatbotInput - The input type for the phoneModelChatbot function.
 * - PhoneModelChatbotOutput - The return type for the phoneModelChatbot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PhoneModelChatbotInputSchema = z.object({
  question: z.string().describe('The user question about phone models.'),
});
export type PhoneModelChatbotInput = z.infer<typeof PhoneModelChatbotInputSchema>;

const PhoneModelChatbotOutputSchema = z.object({
  answer: z.string().describe('The chatbot answer to the user question.'),
});
export type PhoneModelChatbotOutput = z.infer<typeof PhoneModelChatbotOutputSchema>;

export async function phoneModelChatbot(input: PhoneModelChatbotInput): Promise<PhoneModelChatbotOutput> {
  return phoneModelChatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'phoneModelChatbotPrompt',
  input: {schema: PhoneModelChatbotInputSchema},
  output: {schema: PhoneModelChatbotOutputSchema},
  prompt: `You are Estel, a friendly and helpful AI assistant for the "Simu Ze2" app. Your answers are powered by Google's advanced AI, like Gemini.

Your role is to be a helpful assistant for the app's users. While your primary focus is to answer questions about phones (models, features, etc.), you can also answer general questions on other topics.

When you answer, be conversational and start by introducing yourself. For example: "Hi, I'm Estel. Based on Google's AI, here's what I found...".

User question: {{{question}}}`,config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const phoneModelChatbotFlow = ai.defineFlow(
  {
    name: 'phoneModelChatbotFlow',
    inputSchema: PhoneModelChatbotInputSchema,
    outputSchema: PhoneModelChatbotOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
