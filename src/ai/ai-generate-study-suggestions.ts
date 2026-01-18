'use server';

/**
 * @fileOverview An AI agent to suggest relevant study materials and resources based on current courses and assignments.
 *
 * - generateStudySuggestions - A function that handles the generation of study suggestions.
 * - GenerateStudySuggestionsInput - The input type for the generateStudySuggestions function.
 * - GenerateStudySuggestionsOutput - The return type for the generateStudySuggestions function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {z} from 'genkit';

const GenerateStudySuggestionsInputSchema = z.object({
  courses: z.array(z.string()).describe('List of courses the student is currently taking.'),
  assignments: z.array(z.string()).describe('List of current assignments for the student.'),
});
export type GenerateStudySuggestionsInput = z.infer<typeof GenerateStudySuggestionsInputSchema>;

const GenerateStudySuggestionsOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('List of suggested study materials and resources.'),
});
export type GenerateStudySuggestionsOutput = z.infer<typeof GenerateStudySuggestionsOutputSchema>;

export async function generateStudySuggestions(input: GenerateStudySuggestionsInput): Promise<GenerateStudySuggestionsOutput> {
  return generateStudySuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStudySuggestionsPrompt',
  model: googleAI.model('gemini-pro'),
  input: {schema: GenerateStudySuggestionsInputSchema},
  output: {schema: GenerateStudySuggestionsOutputSchema},
  prompt: `You are an AI study assistant. Your goal is to provide relevant study materials and resources based on the student's current courses and assignments.

  Courses: {{courses}}
  Assignments: {{assignments}}

  Please suggest study materials and resources that would be helpful for the student. Provide specific links where possible.
  Format the output as a list of suggestions.
  `,
});

const generateStudySuggestionsFlow = ai.defineFlow(
  {
    name: 'generateStudySuggestionsFlow',
    inputSchema: GenerateStudySuggestionsInputSchema,
    outputSchema: GenerateStudySuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
