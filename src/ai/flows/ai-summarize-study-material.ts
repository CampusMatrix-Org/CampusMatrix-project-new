
'use server';

/**
 * @fileOverview This file defines a Genkit flow for summarizing study materials using AI.
 *
 * It includes the `summarizeStudyMaterial` function, which takes study material content as input and returns a summarized version.
 * The flow leverages the Gemini API to generate the summary.
 *
 * @interface SummarizeStudyMaterialInput - Defines the input schema for the summarizeStudyMaterial function.
 * @interface SummarizeStudyMaterialOutput - Defines the output schema for the summarizeStudyMaterial function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {z} from 'genkit';

// Define the input schema
const SummarizeStudyMaterialInputSchema = z.object({
  studyMaterial: z
    .string()
    .describe('The study material to be summarized. Can be text or a data URI for an image.'),
  isImage: z.boolean().describe('Whether the study material is an image.'),
});
export type SummarizeStudyMaterialInput = z.infer<typeof SummarizeStudyMaterialInputSchema>;

// Define the output schema
const SummarizeStudyMaterialOutputSchema = z.object({
  summary: z.string().describe('The summarized version of the study material.'),
});
export type SummarizeStudyMaterialOutput = z.infer<typeof SummarizeStudyMaterialOutputSchema>;

const summarizePrompt = ai.definePrompt(
  {
    name: 'summarizeStudyMaterialPrompt',
    model: googleAI.model('gemini-pro-vision'),
    input: { schema: SummarizeStudyMaterialInputSchema },
    prompt: `You are an AI Study Assistant. Your task is to summarize the given study material so that a student can quickly grasp the key concepts and save time. If the material is an image, describe and summarize the contents of the image. If it is text, provide a concise summary of the text.

Study Material:
{{#if isImage}}
  {{media url=studyMaterial}}
{{else}}
  {{{studyMaterial}}}
{{/if}}
`,
  },
);

// Define the flow
const summarizeStudyMaterialFlow = ai.defineFlow(
  {
    name: 'summarizeStudyMaterialFlow',
    inputSchema: SummarizeStudyMaterialInputSchema,
    outputSchema: SummarizeStudyMaterialOutputSchema,
  },
  async (input) => {
    const response = await summarizePrompt(input);
    const summary = response.text;

    if (!summary) {
        throw new Error('The AI model did not return a valid summary.');
    }
    
    return { summary };
  }
);

/**
 * Summarizes the provided study material using the AI Study Assistant.
 * @param input - The input containing the study material to summarize.
 * @returns A promise that resolves to the summarized version of the study material.
 */
export async function summarizeStudyMaterial(input: SummarizeStudyMaterialInput): Promise<SummarizeStudyMaterialOutput> {
  return summarizeStudyMaterialFlow(input);
}
