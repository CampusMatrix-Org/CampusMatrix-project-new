
import {genkit, GenerationCommonConfig} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {defineTool} from '@genkit-ai/ai';
import {fromZod} from 'genkit/zod';
import {z} from 'zod';

export const ai = genkit({
  plugins: [googleAI()],
});
