
'use server';

/**
 * @fileOverview Translates text between English and Swahili.
 * 
 * - translateText - A function that translates text.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import { TranslateTextInputSchema, TranslateTextOutputSchema, type TranslateTextInput, type TranslateTextOutput } from '@/ai/schemas/translate-text-schemas';


export async function translateText(input: TranslateTextInput): Promise<TranslateTextOutput> {
  return translateTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateTextPrompt',
  input: {schema: TranslateTextInputSchema},
  output: {schema: TranslateTextOutputSchema},
  prompt: `Translate the following text to {{{targetLanguage}}}. Only return the translated text, with no preamble or additional formatting. If the input is a single word or a short phrase representing a UI element (like 'Home' or 'Publish'), translate it concisely. If the input is already in the target language, just return it as is.
  
Text: {{{text}}}`,
  config: {
    model: googleAI.model('gemini-1.5-flash'),
  },
});

const translateTextFlow = ai.defineFlow(
  {
    name: 'translateTextFlow',
    inputSchema: TranslateTextInputSchema,
    outputSchema: TranslateTextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    // The prompt is configured to return a specific Zod schema, so the output
    // will be a valid TranslateTextOutput object.
    return output!;
  }
);
