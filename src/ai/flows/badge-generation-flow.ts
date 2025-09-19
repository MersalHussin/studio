'use server';

/**
 * @fileOverview Flow for generating badges based on quiz completion and AI evaluation.
 * This flow is kept for potential future use with more complex, open-ended questions,
 * but is currently not used for the multiple-choice quiz scoring.
 *
 * - generateBadge - A function that triggers the badge generation process.
 * - BadgeGenerationInput - The input type for the generateBadge function.
 * - BadgeGenerationOutput - The return type for the generateBadge function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BadgeGenerationInputSchema = z.object({
  lectureName: z.string().describe('The name of the lecture.'),
  studentAnswers: z.string().describe('The student\u0027s answers to the quiz questions.'),
  expectedAnswers: z.string().describe('The expected answers to the quiz questions.'),
});
export type BadgeGenerationInput = z.infer<typeof BadgeGenerationInputSchema>;

const BadgeGenerationOutputSchema = z.object({
  badgeAwarded: z.boolean().describe('Whether the badge should be awarded or not.'),
  reason: z.string().describe('The reason for awarding or not awarding the badge.'),
});
export type BadgeGenerationOutput = z.infer<typeof BadgeGenerationOutputSchema>;

export async function generateBadge(input: BadgeGenerationInput): Promise<BadgeGenerationOutput> {
  return badgeGenerationFlow(input);
}

const badgeGenerationPrompt = ai.definePrompt({
  name: 'badgeGenerationPrompt',
  input: {schema: BadgeGenerationInputSchema},
  output: {schema: BadgeGenerationOutputSchema},
  prompt: `You are an expert educational assistant. Your task is to evaluate if a student should be awarded a badge based on their quiz answers.

  Lecture Name: {{{lectureName}}}
  Student Answers: {{{studentAnswers}}}
  Expected Answers: {{{expectedAnswers}}}

  Determine if the student has demonstrated sufficient understanding of the lecture material based on their answers compared to the expected answers.

  If the student has shown sufficient understanding, award the badge and provide a positive reason. If not, explain why the badge was not awarded.

  {{#if studentAnswers}}
  Evaluate the student's answers and determine if a badge should be awarded.
  {{else}}
  The student did not provide any answers. Do not award the badge.
  {{/if}}
  `,
});

const badgeGenerationFlow = ai.defineFlow(
  {
    name: 'badgeGenerationFlow',
    inputSchema: BadgeGenerationInputSchema,
    outputSchema: BadgeGenerationOutputSchema,
  },
  async input => {
    const {output} = await badgeGenerationPrompt(input);
    return output!;
  }
);

    