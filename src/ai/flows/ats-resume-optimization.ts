'use server';

/**
 * @fileOverview Analyzes resume content and formatting using AI to identify areas for improvement in ATS compatibility.
 *
 * - atsResumeOptimization - A function that handles the ATS resume optimization process.
 * - ATSResumeOptimizationInput - The input type for the atsResumeOptimization function.
 * - ATSResumeOptimizationOutput - The return type for the atsResumeOptimization function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ATSResumeOptimizationInputSchema = z.object({
  resumeText: z.string().describe('The text content of the resume to be analyzed.'),
});

export type ATSResumeOptimizationInput = z.infer<typeof ATSResumeOptimizationInputSchema>;

const ATSResumeOptimizationOutputSchema = z.object({
  feedback: z.string().describe('AI-powered feedback on resume content and formatting for ATS compatibility, including keyword density, jargon, and overall readability.'),
});

export type ATSResumeOptimizationOutput = z.infer<typeof ATSResumeOptimizationOutputSchema>;

export async function atsResumeOptimization(input: ATSResumeOptimizationInput): Promise<ATSResumeOptimizationOutput> {
  return atsResumeOptimizationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'atsResumeOptimizationPrompt',
  input: {schema: ATSResumeOptimizationInputSchema},
  output: {schema: ATSResumeOptimizationOutputSchema},
  prompt: `You are an AI resume optimization expert. Analyze the following resume text and provide feedback to improve its compatibility with Applicant Tracking Systems (ATS). Focus on keyword density, jargon, formatting issues, and overall readability for ATS parsing.

Resume Text:
{{{resumeText}}}

Provide specific, actionable feedback to enhance ATS compatibility:
`,config: {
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

const atsResumeOptimizationFlow = ai.defineFlow(
  {
    name: 'atsResumeOptimizationFlow',
    inputSchema: ATSResumeOptimizationInputSchema,
    outputSchema: ATSResumeOptimizationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
