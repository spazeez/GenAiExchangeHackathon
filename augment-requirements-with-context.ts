'use server';
/**
 * @fileOverview Augments extracted requirements with domain knowledge and potential edge cases.
 *
 * - augmentRequirementsWithContext - A function that handles the requirement augmentation process.
 * - AugmentRequirementsWithContextInput - The input type for the augmentRequirementsWithContext function.
 * - AugmentRequirementsWithContextOutput - The return type for the augmentRequirementsWithContext function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AugmentRequirementsWithContextInputSchema = z.object({
  structuredRequirements: z.string().describe('The structured requirements extracted from the document.'),
});
export type AugmentRequirementsWithContextInput = z.infer<typeof AugmentRequirementsWithContextInputSchema>;

const AugmentRequirementsWithContextOutputSchema = z.object({
  clarificationQuestions: z.array(z.string()).describe('Questions for the user to clarify ambiguities.'),
  inferredRequirements: z.array(
    z.object({
      type: z.string().describe('The type of inferred requirement.'),
      description: z.string().describe('The description of the inferred requirement.'),
    })
  ).describe('Inferred non-functional requirements based on healthcare best practices.'),
  suggestedEdgeCases: z.array(z.string()).describe('Potential edge cases or failure scenarios given the medical context.'),
});
export type AugmentRequirementsWithContextOutput = z.infer<typeof AugmentRequirementsWithContextOutputSchema>;

export async function augmentRequirementsWithContext(input: AugmentRequirementsWithContextInput): Promise<AugmentRequirementsWithContextOutput> {
  return augmentRequirementsWithContextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'augmentRequirementsWithContextPrompt',
  input: {schema: AugmentRequirementsWithContextInputSchema},
  output: {schema: AugmentRequirementsWithContextOutputSchema},
  prompt: `Analyze the following extracted healthcare software requirements.
1. Identify any potential ambiguities or underspecified details.
2. Infer implicit non-functional requirements (e.g., performance, security, reliability) based on healthcare best practices.
3. Propose potential edge cases or failure scenarios given the medical context.
4. Cross-reference with known medical device regulations (e.g., 62304 for software lifecycle).
5. If there are ambiguities, formulate specific, natural language questions for the user to clarify.

Requirements: {{{structuredRequirements}}}

Output a JSON object with:
{
    "clarification_questions": ["Is 'real-time' defined with specific latency requirements?", "What happens if vital sign data connection is lost?"],
    "inferred_requirements": [
        {"type": "non-functional", "description": "The system SHALL ensure data integrity and confidentiality for all patient vital sign data."}
    ],
    "suggested_edge_cases": ["System fails to display critical alerts due to network latency.", "Unauthorized access attempt on patient data."]
}
`,
});

const augmentRequirementsWithContextFlow = ai.defineFlow(
  {
    name: 'augmentRequirementsWithContextFlow',
    inputSchema: AugmentRequirementsWithContextInputSchema,
    outputSchema: AugmentRequirementsWithContextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
