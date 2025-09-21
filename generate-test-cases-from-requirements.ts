'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating test cases from refined requirements.
 *
 * generateTestCasesFromRequirements - A function that generates test cases from refined requirements.
 * GenerateTestCasesFromRequirementsInput - The input type for the generateTestCasesFromRequirements function.
 * GenerateTestCasesFromRequirementsOutput - The return type for the generateTestCasesFromRequirements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTestCasesFromRequirementsInputSchema = z.object({
  refinedRequirements: z.string().describe('The refined requirements in JSON format.'),
  contextualData: z.string().describe('The contextual data in JSON format.'),
  complianceFocus: z.string().describe('A list of compliance standards to focus on.'),
});

export type GenerateTestCasesFromRequirementsInput = z.infer<typeof GenerateTestCasesFromRequirementsInputSchema>;

const GenerateTestCasesFromRequirementsOutputSchema = z.object({
  testCases: z.string().describe('A JSON array of generated test cases.'),
});

export type GenerateTestCasesFromRequirementsOutput = z.infer<typeof GenerateTestCasesFromRequirementsOutputSchema>;

export async function generateTestCasesFromRequirements(input: GenerateTestCasesFromRequirementsInput): Promise<GenerateTestCasesFromRequirementsOutput> {
  return generateTestCasesFromRequirementsFlow(input);
}

const generateTestCasesFromRequirementsPrompt = ai.definePrompt({
  name: 'generateTestCasesFromRequirementsPrompt',
  input: {schema: GenerateTestCasesFromRequirementsInputSchema},
  output: {schema: GenerateTestCasesFromRequirementsOutputSchema},
  prompt: `Generate comprehensive test cases for the following healthcare software requirements and contextual information.
Each test case MUST include: Case ID, Title, Description, Preconditions, Test Steps (detailed actions), Expected Results, and Priority (High, Medium, Low).
Consider positive, negative, and edge-case scenarios identified in the context. Ensure test steps are actionable.

Requirements: {{{refinedRequirements}}}
Context: {{{contextualData}}}
Compliance Focus: {{{complianceFocus}}}

Output as a JSON object with a 'testCases' key containing a STRINGIFIED JSON array of test cases.

Example Output Structure:
{
  "testCases": "[{\\"case_id\\":\\"TC-VP-001\\",\\"title\\":\\"Verify Real-time Vital Signs Display for Authenticated Clinician\\",\\"description\\":\\"Ensure an authenticated clinician can view patient vital signs dynamically on the dashboard.\\",\\"preconditions\\":[\\"Clinician is logged in.\\",\\"Patient has active vital sign monitoring.\\",\\"Network connection is stable.\\"],\\"test_steps\\":[\\"1. Navigate to 'Patient Dashboard' section.\\",\\"2. Select a patient with active monitoring.\\",\\"3. Observe the 'Vital Signs' panel.\\"],\\"expected_results\\":\\"The Vital Signs panel displays real-time updates for Heart Rate, Blood Pressure, and Oxygen Saturation, matching simulated data within 2 seconds.\\",\\"priority\\":\\"High\\",\\"status\\":\\"Draft\\",\\"traceability_links\\":[\\"REQ-001\\",\\"INFERRED-002\\"],\\"tags\\":[\\"functional\\",\\"real-time\\",\\"UI\\",\\"clinician\\"]}]"
}
`,
});

const generateTestCasesFromRequirementsFlow = ai.defineFlow(
  {
    name: 'generateTestCasesFromRequirementsFlow',
    inputSchema: GenerateTestCasesFromRequirementsInputSchema,
    outputSchema: GenerateTestCasesFromRequirementsOutputSchema,
  },
  async input => {
    const {output} = await generateTestCasesFromRequirementsPrompt(input);
    return output!;
  }
);
