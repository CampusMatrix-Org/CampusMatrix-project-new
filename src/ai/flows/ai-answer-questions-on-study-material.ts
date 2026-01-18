'use server';
/**
 * @fileOverview This file defines a Genkit flow for answering questions based on uploaded study material.
 *
 * - answerQuestionsOnStudyMaterial - A function that processes user questions against provided study material.
 * - AnswerQuestionsOnStudyMaterialInput - The input type for the answerQuestionsOnStudyMaterial function.
 * - AnswerQuestionsOnStudyMaterialOutput - The return type for the answerQuestionsOnStudyMaterial function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {z} from 'genkit';

const AnswerQuestionsOnStudyMaterialInputSchema = z.object({
  studyMaterial: z
    .string()
    .describe('The study material to be used for answering questions. Can be text or a data URI for an image.'),
  question: z.string().describe('The question to be answered.'),
  isImage: z.boolean().describe('Whether the study material is an image.'),
});
export type AnswerQuestionsOnStudyMaterialInput = z.infer<
  typeof AnswerQuestionsOnStudyMaterialInputSchema
>;

const AnswerQuestionsOnStudyMaterialOutputSchema = z.object({
  answer: z.string().describe('The answer to the question.'),
});
export type AnswerQuestionsOnStudyMaterialOutput = z.infer<
  typeof AnswerQuestionsOnStudyMaterialOutputSchema
>;

const answerQuestionPrompt = ai.definePrompt(
  {
    name: 'answerQuestionPrompt',
    model: googleAI.model('gemini-pro-vision'),
    input: { schema: AnswerQuestionsOnStudyMaterialInputSchema },
    prompt: `You are a helpful AI Study Assistant. A student will provide you with study material and a question about it.
If the provided study material is relevant, use it to answer the question. If the study material is not relevant or says that no material is provided, answer the question as a general study assistant to the best of your ability.

Study Material:
{{#if isImage}}
  {{media url=studyMaterial}}
{{else}}
  {{{studyMaterial}}}
{{/if}}

Question:
{{{question}}}
`,
  },
);

const answerQuestionsOnStudyMaterialFlow = ai.defineFlow(
  {
    name: 'answerQuestionsOnStudyMaterialFlow',
    inputSchema: AnswerQuestionsOnStudyMaterialInputSchema,
    outputSchema: AnswerQuestionsOnStudyMaterialOutputSchema,
  },
  async (input) => {
    const response = await answerQuestionPrompt(input);
    const answer = response.text;

    if (!answer) {
      throw new Error('The AI model did not return a valid answer.');
    }

    return { answer };
  }
);


export async function answerQuestionsOnStudyMaterial(
  input: AnswerQuestionsOnStudyMaterialInput
): Promise<AnswerQuestionsOnStudyMaterialOutput> {
  return answerQuestionsOnStudyMaterialFlow(input);
}
