/**
 * @fileOverview Schemas and types for the text-to-speech flow.
 */
import { z } from 'genkit';

export const TextToSpeechInputSchema = z.object({
    text: z.string().describe('The text to convert to speech.'),
});
export type TextToSpeechInput = z.infer<typeof TextToSpeechInputSchema>;
  
export const TextToSpeechOutputSchema = z.object({
    audioDataUri: z.string().describe("The generated audio as a base64-encoded data URI in WAV format."),
});
export type TextToSpeechOutput = z.infer<typeof TextToSpeechOutputSchema>;
